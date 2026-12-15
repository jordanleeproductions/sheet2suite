import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { generateOAuthStatePayload, OAUTH_NONCE_COOKIE, OAUTH_NONCE_MAX_AGE_SECONDS } from '@/lib/auth/oauthCsrf';
import { getVerifiedCookieEmail, setSignedUserEmailCookies } from '@/lib/auth/userSession';
import { isValidAppOrigin } from '@/lib/auth/allowedOrigins';

const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/spreadsheets',
];

function getOAuth2Client(redirectUri?: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID || 'MOCK_CLIENT_ID';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || 'MOCK_CLIENT_SECRET';
  const redirect = redirectUri || process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google/callback';
  return new google.auth.OAuth2(clientId, clientSecret, redirect);
}

/**
 * GET /api/auth/google
 * Generates and returns the Google OAuth 2.0 authorization URL for client consent.
 */
export async function GET(req: NextRequest) {
  try {
    const forwardedHost = req.headers.get('x-forwarded-host');
    const host = forwardedHost || req.headers.get('host') || 'localhost:3000';
    const protocol = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
    
    // Use configured environment redirect URI if available, or compute dynamically with correct forwarded headers
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${protocol}://${host}/api/auth/google/callback`;

    const url = req.nextUrl;
    const promptParam = url.searchParams.get('prompt');
    const forceConsent =
      url.searchParams.get('forceConsent') === '1' ||
      url.searchParams.get('forceConsent') === 'true' ||
      (promptParam ? promptParam.includes('consent') : false);
    const spreadsheetIdParam = url.searchParams.get('spreadsheetId') || undefined;
    const purposeParam = url.searchParams.get('purpose') || undefined;
    const inviteTokenParam = url.searchParams.get('inviteToken') || undefined;
    const isForAdmin = purposeParam === 'admin';

    // Only force Google's full permissions consent screen when we don't already hold a refresh token
    // (or when explicitly requested via forceConsent / prompt=consent).
    let hasStoredRefreshToken = Boolean(req.cookies.get('s2s_refresh_token')?.value);
    if (!hasStoredRefreshToken && !isForAdmin && !forceConsent) {
      const verifiedEmail = getVerifiedCookieEmail(req);
      if (verifiedEmail) {
        try {
          const { LocalFirestore } = await import('@/lib/db/firestoreDb');
          const existingTokenDoc = await LocalFirestore.getDocAsync<any>('auth_tokens', verifiedEmail);
          if (existingTokenDoc?.refreshToken) {
            hasStoredRefreshToken = true;
          }
        } catch {
          // Non-fatal fallback: request consent if lookup is unavailable
        }
      }
    }

    let effectivePrompt: string | undefined;
    if (isForAdmin) {
      effectivePrompt = promptParam && promptParam !== 'consent' ? promptParam : 'select_account';
    } else if (forceConsent || !hasStoredRefreshToken) {
      effectivePrompt = promptParam
        ? (promptParam.includes('consent') ? promptParam : `${promptParam} consent`)
        : 'consent';
    } else {
      effectivePrompt = promptParam || 'select_account';
    }

    const clientOrigin = req.headers.get('origin') || req.headers.get('referer');
    let callerOrigin: string | undefined;
    if (clientOrigin) {
      try {
        const parsed = new URL(clientOrigin);
        callerOrigin = `${parsed.protocol}//${parsed.host}`;
      } catch (_) {}
    }
    if (!callerOrigin) {
      callerOrigin = `${protocol}://${host}`;
    }

    const { state, nonce } = generateOAuthStatePayload({
      spreadsheetId: spreadsheetIdParam,
      origin: callerOrigin,
      purpose: purposeParam,
      inviteToken: inviteTokenParam,
    });

    const oauth2Client = getOAuth2Client(redirectUri);

    const effectiveScopes = purposeParam === 'admin'
      ? [
          'https://www.googleapis.com/auth/userinfo.email',
          'https://www.googleapis.com/auth/userinfo.profile',
          'openid',
        ]
      : SCOPES;

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      include_granted_scopes: true,
      scope: effectiveScopes,
      ...(effectivePrompt ? { prompt: effectivePrompt } : {}),
      state,
    });

    const response = NextResponse.json({
      success: true,
      authUrl,
      scopes: SCOPES,
    });

    response.cookies.set(OAUTH_NONCE_COOKIE, nonce, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: OAUTH_NONCE_MAX_AGE_SECONDS,
      path: '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate OAuth URL' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/auth/google
 * Exchanges authorization code or access token from Google Identity Services popup for session credentials.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, accessToken, redirectUri, spreadsheetId } = body;

    // Validate client-supplied redirectUri against authorized Sheet2Suite origins
    let safeRedirectUri: string | undefined;
    if (redirectUri && typeof redirectUri === 'string') {
      try {
        const parsed = new URL(redirectUri);
        if (isValidAppOrigin(parsed.origin)) {
          safeRedirectUri = redirectUri;
        }
      } catch {
        // Ignore invalid redirectUri
      }
    }

    const oauth2Client = getOAuth2Client(safeRedirectUri);

    let tokenData: any = {};

    if (code) {
      // Exchange authorization code for tokens
      const { tokens } = await oauth2Client.getToken(code);
      oauth2Client.setCredentials(tokens);
      tokenData = tokens;
    } else if (accessToken) {
      // Verify token audience (aud) against GOOGLE_CLIENT_ID to prevent confused-deputy attacks
      const configuredClientId = process.env.GOOGLE_CLIENT_ID || '';
      if (configuredClientId && configuredClientId !== 'MOCK_CLIENT_ID') {
        try {
          const tokenInfo = await oauth2Client.getTokenInfo(accessToken);
          if (tokenInfo.aud && tokenInfo.aud !== configuredClientId) {
            return NextResponse.json(
              { success: false, error: 'Forbidden: OAuth token was not issued for this application.' },
              { status: 403 }
            );
          }
        } catch {
          return NextResponse.json(
            { success: false, error: 'Invalid or expired Google access token.' },
            { status: 401 }
          );
        }
      }
      oauth2Client.setCredentials({ access_token: accessToken });
      tokenData = { access_token: accessToken };
    } else {
      return NextResponse.json(
        { success: false, error: 'Authorization code or accessToken is required.' },
        { status: 400 }
      );
    }

    // Fetch user profile info to store email
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    const userEmail = userInfo.data.email;

    // Persist refresh token to Firestore / Local storage
    let effectiveRefreshToken = tokenData.refresh_token;
    if (userEmail) {
      try {
        const { LocalFirestore } = await import('@/lib/db/firestoreDb');
        const existingDoc = await LocalFirestore.getDocAsync<any>('auth_tokens', userEmail);
        effectiveRefreshToken = effectiveRefreshToken || existingDoc?.refreshToken;

        const recordData: any = {
          userEmail,
          spreadsheetId,
          accessToken: tokenData.access_token,
          expiryDate: tokenData.expiry_date,
          updatedAt: new Date().toISOString(),
        };
        if (effectiveRefreshToken) {
          recordData.refreshToken = effectiveRefreshToken;
        }

        await LocalFirestore.setDocAsync('auth_tokens', userEmail, recordData);
        if (spreadsheetId) {
          const { LocalLicensingDb } = await import('@/lib/db/licensingDb');
          const existingWs = await LocalLicensingDb.getWorkspaceBySpreadsheetIdAsync(spreadsheetId);
          const cleanUser = userEmail.trim().toLowerCase();
          const isAuthorizedOnWs =
            !existingWs ||
            existingWs.userEmail?.toLowerCase().trim() === cleanUser ||
            existingWs.partnerEmail?.toLowerCase().trim() === cleanUser ||
            (Array.isArray(existingWs.coPlanners) &&
              existingWs.coPlanners.some((cp) => cp.trim().toLowerCase() === cleanUser));
          const existingSheetToken = await LocalFirestore.getDocAsync<any>('auth_tokens', spreadsheetId);
          const existingTokenOwner = (existingSheetToken?.userEmail || '').trim().toLowerCase();
          const isTokenOwnerOrEmpty = !existingTokenOwner || existingTokenOwner === cleanUser;
          if (isAuthorizedOnWs && isTokenOwnerOrEmpty) {
            await LocalFirestore.setDocAsync('auth_tokens', spreadsheetId, recordData);
          }
        }
      } catch (err) {
        console.warn('[OAuth] Could not save token document:', err);
      }
    }

    const response = NextResponse.json({
      success: true,
      user: {
        email: userInfo.data.email,
        name: userInfo.data.name,
        picture: userInfo.data.picture,
      },
      accessToken: tokenData.access_token,
      expiresIn: tokenData.expiry_date,
    });

    // Set secure HTTP-only cookies for access token & user email
    if (tokenData.access_token) {
      response.cookies.set('s2s_access_token', tokenData.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });
    }

    if (effectiveRefreshToken) {
      response.cookies.set('s2s_refresh_token', effectiveRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 90, // 90 days
        path: '/',
      });
    }

    if (userInfo.data.email) {
      setSignedUserEmailCookies(response, userInfo.data.email);
    }

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'OAuth token exchange failed' },
      { status: 500 }
    );
  }
}
