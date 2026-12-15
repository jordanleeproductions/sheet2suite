import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { Readable } from 'stream';
import { DEFAULT_MASTER_SHEET_ID, getGoogleAuth, getGoogleAuthAsync } from '@/lib/sheets/client';
import { CellGuard } from '@/lib/core/CellGuard';
import { checkRateLimit } from '@/lib/core/rateLimiter';
import { LocalLicensingDb } from '@/lib/db/licensingDb';
import { getVerifiedCookieEmail, resolveGoogleTokenEmail } from '@/lib/auth/userSession';
import { verifyAdminAuth } from '@/lib/auth/adminAuth';
import { generateMasterXlsxBuffer } from '@/lib/core/templates/xlsxGenerator';
import { getMasterSpreadsheetXlsxBuffer } from '@/lib/sheets/masterTemplateExporter';
import { applyDropdownValidations } from '@/lib/sheets/dropdownValidator';

/**
 * Helper to find or create a folder in Google Drive using drive.file scope.
 */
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

  // Create folder if it doesn't exist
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
 * POST /api/provision
 * Provisions a personal Google Drive folder structure ("My Drive/Sheet2Suite/Sheet2Vow")
 * and duplicates the Master Spreadsheet template into the user's Drive.
 */
export async function POST(req: NextRequest) {
  try {
    // SECURITY [VULN-11]: Rate limit provisioning to prevent Google Service Account Drive export quota exhaustion
    const rate = checkRateLimit(req, 'provision', 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many workspace provisioning requests. Please wait ${rate.retryAfterSeconds}s and try again.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      accessToken,
      coupleName,
      productName = 'Sheet2Vow',
      budget,
      weddingDate,
      location,
      currency = 'USD',
      partner1,
      partner2,
      orderId,
      purchaserEmail,
    } = body;
    const initialBudget = Number(budget) || 0;
    // SECURITY [VULN-11]: Sanitize all user-supplied fields through CellGuard before USER_ENTERED sheet updates
    const sanitizedWeddingDate = weddingDate ? CellGuard.sanitizeCellValue(String(weddingDate).trim()) : '';
    const sanitizedLocation = location ? CellGuard.sanitizeCellValue(String(location).trim()) : '';
    const sanitizedCurrency = currency ? CellGuard.sanitizeCellValue(String(currency).trim()) : 'CAD';

    // Use passed token or cookie fallback (never fall back to global server tokens or service account)
    const authHeader = req.headers.get('authorization');
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
    const cookieToken = req.cookies.get('s2s_access_token')?.value || req.cookies.get('google_access_token')?.value;
    const refreshToken = req.cookies.get('s2s_refresh_token')?.value;
    const verifiedCookieEmail = getVerifiedCookieEmail(req);
    const token = accessToken || bearerToken || cookieToken;
    const userEmail = verifiedCookieEmail || (token ? (await resolveGoogleTokenEmail(token)) || undefined : undefined);

    if (!token && !refreshToken) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Google access token is required to provision Google Drive files.',
        },
        { status: 401 }
      );
    }

    const productCode = (body.productCode || '').toUpperCase();
    const isVault = productCode === 'SHEET2VAULT' || (productName || '').toLowerCase().includes('vault');
    const requiredProductCode = isVault ? 'SHEET2VAULT' : 'SHEET2VOW';

    const licenseEntitlesProduct = (lic: any): boolean => {
      const entitled = Array.isArray(lic?.entitledProducts) ? lic.entitledProducts.map((p: any) => String(p).toUpperCase()) : [];
      if (entitled.length === 0) {
        return requiredProductCode === 'SHEET2VOW';
      }
      return entitled.includes(requiredProductCode);
    };

    // SECURITY [VULN-11]: Verify active license or existing verified workspace before cloning Master Template
    const isAdmin = verifyAdminAuth(req).authorized;
    if (!isAdmin) {
      const verifiedEmailNorm = (userEmail || '').trim().toLowerCase();
      const purchaserEmailNorm = purchaserEmail ? String(purchaserEmail).trim().toLowerCase() : '';
      const cleanOrderId = orderId ? String(orderId).trim().toUpperCase() : '';

      let hasEntitlement = false;
      if (cleanOrderId) {
        const lic = await LocalLicensingDb.getLicenseByKeyAsync(cleanOrderId);
        if (lic && licenseEntitlesProduct(lic)) {
          const bound = (lic.purchaserEmail || '').trim().toLowerCase();
          const emailMatchesOrder =
            !bound ||
            (verifiedEmailNorm && bound === verifiedEmailNorm) ||
            (purchaserEmailNorm && bound === purchaserEmailNorm);

          if (emailMatchesOrder) {
            if (lic.status === 'active') {
              hasEntitlement = true;
            } else if (lic.status === 'used' && !lic.singleUse && verifiedEmailNorm) {
              const existingWs = await LocalLicensingDb.getWorkspacesByEmailAsync(verifiedEmailNorm);
              hasEntitlement = existingWs.some((w) => (w.orderId || '').trim().toUpperCase() === cleanOrderId);
            }
          }
        }
      }

      // Email-only fallback strictly uses the caller's verified Google email (never an unverified body.purchaserEmail)
      if (!hasEntitlement && verifiedEmailNorm) {
        const allLicenses = await LocalLicensingDb.getAllLicensesAsync();
        hasEntitlement = allLicenses.some(
          (l) =>
            (l.status === 'active' || (l.status === 'used' && !l.singleUse)) &&
            licenseEntitlesProduct(l) &&
            (l.purchaserEmail || '').trim().toLowerCase() === verifiedEmailNorm
        );

        if (!hasEntitlement && !isVault) {
          const existingWs = await LocalLicensingDb.getWorkspacesByEmailAsync(verifiedEmailNorm);
          hasEntitlement = existingWs.some((w) => w.orderVerified !== false);
        }
      }

      if (!hasEntitlement) {
        return NextResponse.json(
          {
            success: false,
            error: isVault
              ? 'Sheet2Vault requires a pre-authorized Sheet2Vault license key.'
              : 'License verification required: Please verify your Etsy Order ID or license key before provisioning a workspace.',
          },
          { status: 403 }
        );
      }
    }

    const auth = (await getGoogleAuthAsync(token, undefined, userEmail, refreshToken)) || getGoogleAuth(token);
    const drive = google.drive({ version: 'v3', auth });

    // Step 0: Modular Dispatcher for Sheet2Vault (Isolated from Sheet2Vow)
    if (isVault) {
      const { provisionVaultWorkspace } = await import('@/lib/sheets/provisioning/vaultProvisioner');
      const vaultResult = await provisionVaultWorkspace({
        drive,
        auth,
        token: token || undefined,
        userEmail,
        vaultConfig: body.vaultConfig || {},
        driveFolder: body.driveFolder,
      });

      return NextResponse.json({
        success: true,
        message: 'Sheet2Vault personal inventory workspace provisioned successfully.',
        provisioned: {
          spreadsheetId: vaultResult.spreadsheetId,
          title: vaultResult.title,
          webViewLink: vaultResult.webViewLink,
        },
      });
    }

    // Step 1: Create or locate root folder "Sheet2Suite"
    const rootFolderId = await getOrCreateFolder(drive, 'Sheet2Suite');

    // Step 2: Create product subfolder e.g. "Sheet2Suite / Sheet2Vow"
    const productFolderId = await getOrCreateFolder(drive, productName, rootFolderId);

    // Step 3: Copy Master Template Spreadsheet or Create Fresh Template
    const masterSheetId = process.env.GOOGLE_MASTER_SHEET_ID || DEFAULT_MASTER_SHEET_ID;
    const sanitizedCoupleName = CellGuard.sanitizeCellValue(coupleName || 'Alex & Sam');
    const documentTitle = coupleName
      ? (coupleName.toLowerCase().includes('wedding') ? `${coupleName} Database` : `${coupleName} Wedding Database`)
      : 'Sheet2Vow Wedding Planner Database';

    let newSpreadsheetId: string | undefined;
    let webViewLink: string | undefined;

    try {
      const copyRes = await drive.files.copy({
        fileId: masterSheetId,
        requestBody: {
          name: documentTitle,
          parents: [productFolderId],
        },
        fields: 'id, name, webViewLink, webContentLink',
      });

      newSpreadsheetId = copyRes.data.id || undefined;
      webViewLink = copyRes.data.webViewLink || undefined;
    } catch (copyErr: any) {
      console.warn('Direct master template copy blocked (drive.file scope / 404/403). Executing Tier 2 Master Template Export & Conversion:', copyErr?.message);

      try {
        // Tier 2: Fetch live Master Google Sheet binary export buffer & convert to native Google Sheet in User's Drive
        const { buffer: xlsxBuffer, source } = await getMasterSpreadsheetXlsxBuffer(sanitizedCoupleName, masterSheetId);
        console.log(`[Provisioning] Cloned master template via source: ${source}, bufferSize: ${xlsxBuffer.byteLength} bytes`);
        const stream = Readable.from(xlsxBuffer);

        const uploadRes = await drive.files.create({
          requestBody: {
            name: documentTitle,
            parents: [productFolderId],
            mimeType: 'application/vnd.google-apps.spreadsheet', // Auto-convert .xlsx to Google Sheet
          },
          media: {
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            body: stream,
          },
          fields: 'id, name, webViewLink',
        });

        newSpreadsheetId = uploadRes.data.id || undefined;
        webViewLink = uploadRes.data.webViewLink || undefined;
      } catch (xlsxErr: any) {
        console.warn('Tier 2 Master Export upload failed. Executing Tier 3 fresh Sheets API fallback:', xlsxErr?.message);

        // Tier 3: Create fresh spreadsheet via Sheets API
        const sheets = google.sheets({ version: 'v4', auth });
        const createRes = await sheets.spreadsheets.create({
          requestBody: {
            properties: { title: documentTitle },
            sheets: [
              { properties: { title: 'Dashboard' } },
              { properties: { title: 'Guest List' } },
              { properties: { title: 'Budget Ledger' } },
              { properties: { title: 'Day-Of-Schedule' } },
              { properties: { title: 'Vendors' } },
              { properties: { title: 'To-Do List' } },
              { properties: { title: 'MUSIC' } },
              { properties: { title: 'PHOTOS' } },
              { properties: { title: 'GIFT REGISTRY' } },
              { properties: { title: 'Settings' } },
            ],
          },
        });

        newSpreadsheetId = createRes.data.spreadsheetId || undefined;
        webViewLink = createRes.data.spreadsheetUrl || (newSpreadsheetId ? `https://docs.google.com/spreadsheets/d/${newSpreadsheetId}/edit` : undefined);
      }
    }

    if (newSpreadsheetId) {
      try {
        const file = await drive.files.get({ fileId: newSpreadsheetId, fields: 'parents' });
        const parents = file.data.parents || [];
        if (!parents.includes(productFolderId)) {
          await drive.files.update({
            fileId: newSpreadsheetId,
            addParents: productFolderId,
            removeParents: parents.join(','),
            fields: 'id, parents',
          });
        }
      } catch (mErr) {
        console.warn('Could not update parent folder for provisioned file:', mErr);
      }
    }

    // Step 4: Inject couple title and configuration into Dashboard & Settings, and apply dropdown validations
    if (newSpreadsheetId && token) {
      try {
        const sheets = google.sheets({ version: 'v4', auth });
        const metaRes = await sheets.spreadsheets.get({ spreadsheetId: newSpreadsheetId });
        const availableTitles = (metaRes.data.sheets || []).map(s => s.properties?.title || '').filter(Boolean);
        const hasDash = availableTitles.some(t => t.toLowerCase() === 'dashboard');

        const settingsTitle = availableTitles.find(t => t.toLowerCase() === 'settings') || 'SETTINGS';
        const updateRanges: any[] = [
          {
            range: `'${settingsTitle}'!A1:B6`,
            values: [
              ['Name', 'Value'],
              ['Wedding Name', sanitizedCoupleName],
              ['Wedding Budget', initialBudget],
              ['Wedding Date', sanitizedWeddingDate],
              ['Location Details', sanitizedLocation],
              ['Currency', sanitizedCurrency]
            ],
          }
        ];
        if (hasDash) {
          updateRanges.unshift({
            range: 'DASHBOARD!B2',
            values: [[sanitizedCoupleName]],
          });
        }

        await sheets.spreadsheets.values.batchUpdate({
          spreadsheetId: newSpreadsheetId,
          requestBody: {
            valueInputOption: 'USER_ENTERED',
            data: updateRanges,
          }
        });

        // Inject Bride & Groom partner profiles into Guest List [ONBOARD-7]
        if (partner1 || partner2) {
          const guestTitle = availableTitles.find(t => t.toLowerCase() === 'guests' || t.toLowerCase() === 'guest list') || 'GUESTS';
          const partnerRows: any[][] = [];
          if (partner1?.firstName || partner1?.lastName) {
            partnerRows.push([
              'G1',                                    // Guest ID
              CellGuard.sanitizeCellValue(partner1.firstName || 'Partner'),         // First Name
              CellGuard.sanitizeCellValue(partner1.lastName || '1'),                // Last Name
              'Wedding Party',                         // Party Group
              'Adult',                                 // Age Category
              'Attending',                             // RSVP Status
              '',                                      // Dietary Restrictions
              '',                                      // Meal Choice
              'Sweetheart Table',                      // Reception Table
              'Row 1 - Center',                        // Ceremony Seating
              CellGuard.sanitizeCellValue(partner1.email || ''),                    // Email Address
              CellGuard.sanitizeCellValue(partner1.phone || ''),                    // Phone Number
              '',                                      // Mailing Address
              'Not Started'                            // Thanked
            ]);
          }
          if (partner2?.firstName || partner2?.lastName) {
            partnerRows.push([
              `G${partnerRows.length + 1}`,            // Guest ID
              CellGuard.sanitizeCellValue(partner2.firstName || 'Partner'),         // First Name
              CellGuard.sanitizeCellValue(partner2.lastName || '2'),                // Last Name
              'Wedding Party',                         // Party Group
              'Adult',                                 // Age Category
              'Attending',                             // RSVP Status
              '',                                      // Dietary Restrictions
              '',                                      // Meal Choice
              'Sweetheart Table',                      // Reception Table
              'Row 1 - Center',                        // Ceremony Seating
              CellGuard.sanitizeCellValue(partner2.email || ''),                    // Email Address
              CellGuard.sanitizeCellValue(partner2.phone || ''),                    // Phone Number
              '',                                      // Mailing Address
              'Not Started'                            // Thanked
            ]);
          }

          if (partnerRows.length > 0) {
            await sheets.spreadsheets.values.update({
              spreadsheetId: newSpreadsheetId,
              range: `'${guestTitle}'!A2:N${1 + partnerRows.length}`,
              valueInputOption: 'USER_ENTERED',
              requestBody: { values: partnerRows },
            });
            console.log(`[Provisioning] Injected ${partnerRows.length} Bride & Groom profile entries into ${guestTitle} tab.`);
          }
        }

        // Reconnect and preserve interactive in-cell dropdowns linked to 'Settings' tab
        const dropdownRes = await applyDropdownValidations(sheets, newSpreadsheetId);
        console.log(`[Provisioning] Applied ${dropdownRes.appliedCount} dropdown validation rules from Settings tab.`);
      } catch (sheetsErr) {
        console.warn('Could not inject couple name, partner profiles, or apply dropdowns into sheets:', sheetsErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Successfully provisioned Google Drive folder and duplicated Master Spreadsheet.',
      provisioned: {
        spreadsheetId: newSpreadsheetId,
        title: documentTitle,
        folderId: productFolderId,
        folderPath: `My Drive / Sheet2Suite / ${productName}`,
        webViewLink: webViewLink || `https://docs.google.com/spreadsheets/d/${newSpreadsheetId}/edit`,
      },
    });
  } catch (error: any) {
    console.error('Provisioning failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to provision Google Drive folder and duplicate spreadsheet.',
      },
      { status: 500 }
    );
  }
}
