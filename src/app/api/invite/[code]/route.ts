import { NextRequest, NextResponse } from 'next/server';
import { LocalLicensingDb } from '@/lib/db/licensingDb';
import { checkRateLimit } from '@/lib/core/rateLimiter';

/**
 * GET /api/invite/[code]
 * Public, rate-limited invite metadata lookup for exclusive VIP / Friends & Family invite links.
 * SECURITY: Never leaks purchaserEmail, usedBy, internal notes, or workspace IDs.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const rate = checkRateLimit(req, 'invite-lookup', 20, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          valid: false,
          status: 'rate_limited',
          error: `Too many invite checks. Please wait ${rate.retryAfterSeconds}s and try again.`,
        },
        { status: 429 }
      );
    }

    const { code } = await context.params;
    const cleanCode = decodeURIComponent(code || '').trim().toUpperCase();

    if (!cleanCode || cleanCode.length < 5 || cleanCode.length > 64) {
      return NextResponse.json({
        success: true,
        valid: false,
        status: 'not_found',
      });
    }

    const licenseDoc = await LocalLicensingDb.getLicenseByKeyAsync(cleanCode);
    if (!licenseDoc) {
      return NextResponse.json({
        success: true,
        valid: false,
        status: 'not_found',
      });
    }

    const entitled = Array.isArray(licenseDoc.entitledProducts) && licenseDoc.entitledProducts.length > 0
      ? licenseDoc.entitledProducts.map((p) => String(p).toUpperCase())
      : ['SHEET2VOW'];

    if (!entitled.includes('SHEET2VOW')) {
      return NextResponse.json({
        success: true,
        valid: false,
        status: 'not_found',
      });
    }

    // Check if single-use key was already consumed by an existing workspace
    let effectiveStatus: 'active' | 'used' | 'revoked' | 'expired' = (licenseDoc.status || 'active') as any;
    if (effectiveStatus === 'active' && licenseDoc.singleUse) {
      if (licenseDoc.usedAt) {
        effectiveStatus = 'used';
      } else {
        const allWorkspaces = await LocalLicensingDb.getAllWorkspacesAsync();
        const alreadyClaimed = allWorkspaces.some(
          (w) => (w.orderId || '').trim().toUpperCase() === cleanCode
        );
        if (alreadyClaimed) {
          effectiveStatus = 'used';
        }
      }
    }

    const rawTier = String(licenseDoc.licenseTier || 'pro').toLowerCase();
    const normalizedTier =
      rawTier === 'standard' ? 'standard' : rawTier === 'unlimited' ? 'unlimited' : 'pro';

    return NextResponse.json({
      success: true,
      valid: effectiveStatus === 'active',
      status: effectiveStatus,
      code: licenseDoc.licenseKey || cleanCode,
      productCode: 'SHEET2VOW',
      licenseTier: normalizedTier,
      recipientName: licenseDoc.recipientName || undefined,
      inviteMessage: licenseDoc.inviteMessage || undefined,
      invitedBy: licenseDoc.invitedBy || undefined,
      singleUse: Boolean(licenseDoc.singleUse),
      requiresBoundEmail: Boolean((licenseDoc.purchaserEmail || '').trim()),
    });
  } catch (error: any) {
    console.error('[API /invite/[code]] Error looking up invite:', error);
    return NextResponse.json(
      {
        success: false,
        valid: false,
        status: 'error',
        error: 'Unable to validate invite right now. Please try again.',
      },
      { status: 500 }
    );
  }
}
