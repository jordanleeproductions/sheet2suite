import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { Readable } from 'stream';
import { getGoogleAuthAsync } from '@/lib/sheets/client';
import { checkRateLimit } from '@/lib/core/rateLimiter';
import { verifyWorkspaceAuthorization, isMockSpreadsheet } from '@/lib/auth/workspaceAuth';
import { getVerifiedCookieEmail } from '@/lib/auth/userSession';

async function getOrCreateFolder(drive: any, folderName: string, parentId?: string): Promise<string> {
  const queryParts = [
    `name = '${folderName.replace(/'/g, "\\'")}'`,
    "mimeType = 'application/vnd.google-apps.folder'",
    'trashed = false',
  ];

  if (parentId) {
    queryParts.push(`'${parentId}' in parents`);
  }

  const searchRes = await drive.files.list({
    q: queryParts.join(' and '),
    fields: 'files(id, name)',
    spaces: 'drive',
  });

  if (searchRes.data.files && searchRes.data.files.length > 0) {
    return searchRes.data.files[0].id;
  }

  const folderMetadata: any = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
  };

  if (parentId) {
    folderMetadata.parents = [parentId];
  }

  const createRes = await drive.files.create({
    requestBody: folderMetadata,
    fields: 'id, name',
  });

  return createRes.data.id;
}

/**
 * POST /api/upload/contract
 * Uploads a vendor contract file (PDF, image, doc) directly to a dedicated "Contracts" folder inside Google Drive.
 */
export async function POST(req: NextRequest) {
  try {
    const rate = checkRateLimit(req, 'contract-upload', 20, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many upload attempts. Please wait ${rate.retryAfterSeconds}s and try again.` },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const vendorName = (formData.get('vendorName') as string) || 'Vendor';
    const driveFolderName = (formData.get('driveFolder') as string) || 'Sheet2Vow';
    const spreadsheetId = (formData.get('spreadsheetId') as string | null)?.trim() || undefined;
    const accessToken = formData.get('accessToken') as string | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No contract file uploaded.' }, { status: 400 });
    }

    // Security & DoS Safeguards: Enforce max 25MB file size limit [SEC-VOW-3]
    const MAX_FILE_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'Contract file exceeds the 25MB maximum size limit.' },
        { status: 400 }
      );
    }

    // Security: Restrict allowed document & image extensions and block executable/HTML/SVG MIME types [SEC-VOW-3]
    const ALLOWED_EXTS = ['.pdf', '.jpg', '.jpeg', '.png', '.docx'];
    const ALLOWED_MIMES = new Set([
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/octet-stream',
      '',
    ]);
    const originalExt = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')).toLowerCase() : '.pdf';
    const normalizedMime = (file.type || '').toLowerCase().trim();
    if (!ALLOWED_EXTS.includes(originalExt) || !ALLOWED_MIMES.has(normalizedMime)) {
      return NextResponse.json(
        { success: false, error: `Unsupported file type (${originalExt}). Only PDF, JPG, PNG, and DOCX contracts are allowed.` },
        { status: 400 }
      );
    }

    // Determine caller Google credentials (never fall back to server env tokens or service account)
    const authHeader = req.headers.get('authorization');
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
    const cookieToken = req.cookies.get('s2s_access_token')?.value;
    const cookieRefreshToken = req.cookies.get('s2s_refresh_token')?.value;
    const verifiedCookieEmail = getVerifiedCookieEmail(req);
    const token = (accessToken && accessToken !== 'mock-token' ? accessToken : undefined) || bearerToken || cookieToken;

    if (!token && !cookieRefreshToken) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Google connection required to upload contract files to Drive.' },
        { status: 401 }
      );
    }

    let targetUserEmail = verifiedCookieEmail;
    if (spreadsheetId && !isMockSpreadsheet(spreadsheetId)) {
      const wsAuth = await verifyWorkspaceAuthorization(req, spreadsheetId);
      if (!wsAuth.authorized) {
        return NextResponse.json(
          { success: false, error: wsAuth.error || 'Access denied to this workspace.' },
          { status: wsAuth.isUnauthenticated ? 401 : 403 }
        );
      }
      targetUserEmail = wsAuth.targetUserEmail || wsAuth.userEmail || targetUserEmail;
    }

    const auth = await getGoogleAuthAsync(token, undefined, targetUserEmail, cookieRefreshToken);
    const drive = google.drive({ version: 'v3', auth });

    // Step 1: Ensure Root "Sheet2Suite" folder exists
    const rootFolderId = await getOrCreateFolder(drive, 'Sheet2Suite');

    // Step 2: Ensure Product folder exists (e.g. "Sheet2Vow")
    const cleanFolderName = driveFolderName.includes('/') ? driveFolderName.split('/').pop()?.trim() || 'Sheet2Vow' : driveFolderName;
    const productFolderId = await getOrCreateFolder(drive, cleanFolderName, rootFolderId);

    // Step 3: Ensure dedicated "Contracts" subfolder exists
    const contractsFolderId = await getOrCreateFolder(drive, 'Contracts', productFolderId);

    // Step 4: Upload File to Contracts subfolder
    const buffer = Buffer.from(await file.arrayBuffer());
    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);

    const sanitizedVendorSlug = vendorName.replace(/[^a-zA-Z0-9\s-_]/g, '').trim().replace(/\s+/g, '_');
    const fileName = `${sanitizedVendorSlug}_Contract_${Date.now()}${originalExt}`;

    const uploadRes = await drive.files.create({
      requestBody: {
        name: fileName,
        parents: [contractsFolderId],
      },
      media: {
        mimeType: file.type || 'application/pdf',
        body: stream,
      },
      fields: 'id, name, webViewLink, webContentLink',
    });

    const fileId = uploadRes.data.id;
    const webViewLink = uploadRes.data.webViewLink || (fileId ? `https://drive.google.com/file/d/${fileId}/view` : undefined);

    // Security [SEC-VOW-1]: Vendor contracts are strictly preserved as PRIVATE.
    // They inherit the private Google Drive permissions of the couple's folder.
    // Public 'anyoneWithLink' access is deliberately NOT granted to prevent leaking PII or payment terms.

    return NextResponse.json({
      success: true,
      message: 'Vendor contract successfully uploaded to Google Drive Contracts folder.',
      fileId,
      fileName,
      webViewLink,
      contractLink: webViewLink,
    });
  } catch (err: any) {
    console.error('[Contract Upload API Error]:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to upload contract file to Google Drive.' },
      { status: 500 }
    );
  }
}
