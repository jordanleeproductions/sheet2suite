import { NextRequest, NextResponse } from 'next/server';
import { generateMasterXlsxBuffer } from '@/lib/core/templates/xlsxGenerator';
import { checkRateLimit } from '@/lib/core/rateLimiter';
import { CellGuard } from '@/lib/core/CellGuard';
import { getVerifiedCookieEmail } from '@/lib/auth/userSession';
import { verifyAdminAuth } from '@/lib/auth/adminAuth';

/**
 * GET /api/template/xlsx
 * Serves/downloads the pre-formatted Microsoft Excel (.xlsx) Master Template for authenticated users.
 */
export async function GET(req: NextRequest) {
  try {
    const rate = checkRateLimit(req, 'template-xlsx', 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many download requests. Please wait ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const isAdmin = verifyAdminAuth(req).authorized;
    const verifiedEmail = getVerifiedCookieEmail(req);
    const hasAccessToken = Boolean(
      req.headers.get('authorization')?.startsWith('Bearer ') ||
      req.cookies.get('s2s_access_token')?.value ||
      req.cookies.get('s2s_refresh_token')?.value
    );

    if (!isAdmin && !verifiedEmail && !hasAccessToken) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to download the Master Excel template.' },
        { status: 401 }
      );
    }

    const url = req.nextUrl;
    const rawCoupleName = (url.searchParams.get('coupleName') || 'Alex & Sam').trim().slice(0, 120);
    const coupleName = String(CellGuard.sanitizeCellValue(rawCoupleName) || 'Alex & Sam');

    const xlsxBuffer = await generateMasterXlsxBuffer(coupleName);

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="Sheet2Vow_${rawCoupleName.replace(/[^a-zA-Z0-9]/g, '_')}_Master_Template.xlsx"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error: any) {
    console.error('Error generating XLSX template download:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate Excel template file.' },
      { status: 500 }
    );
  }
}
