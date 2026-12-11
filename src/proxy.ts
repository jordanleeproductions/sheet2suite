import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Sheet2Suite Dynamic Subdomain & Multi-Product Proxy Engine [LIFE-5]
 * Handles zero-cost DNS wildcard & subdomain routing for the entire Sheet2Suite ecosystem:
 * - vow.sheet2suite.com -> /vow (Sheet2Vow)
 * - vault.sheet2suite.com -> /vault (Sheet2Vault)
 * - activate.sheet2suite.com -> /activate (Universal Activation Engine)
 * - sheet2suite.com -> / (Parent Suite Showcase & Product Hub)
 */
export function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || '';

  // Skip static assets, Next.js internal bundles, shared API routes, and universal VIP invite links
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/invite') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Alias rewrite: /help -> /support
  if (url.pathname === '/help') {
    return NextResponse.rewrite(new URL('/support', req.url));
  }

  // Extract primary subdomain from hostname
  const hostWithoutPort = hostname.split(':')[0].toLowerCase();
  
  // If running on standard cloud provider / serverless internal domains:
  if (
    hostWithoutPort.includes('.hosted.app') ||
    hostWithoutPort.includes('.run.app') ||
    hostWithoutPort.includes('.web.app') ||
    hostWithoutPort.includes('.firebaseapp.com') ||
    hostWithoutPort.includes('.vercel.app') ||
    hostWithoutPort === 'localhost' ||
    hostWithoutPort === '127.0.0.1' ||
    hostWithoutPort === 'sheet2suite.com' ||
    hostWithoutPort === 'www.sheet2suite.com'
  ) {
    return NextResponse.next();
  }

  const hostParts = hostWithoutPort.split('.');
  
  // Check for custom multi-level product subdomain (e.g., 'vow.sheet2suite.com' or 'finance.sheet2suite.com')
  if (hostParts.length >= 3) {
    const subdomain = hostParts[0].toLowerCase();

    // Ignore 'www' or root hostnames
    if (subdomain !== 'www' && subdomain !== 'sheet2suite') {
      // If the current path doesn't already start with the subdomain segment, rewrite to it
      if (!url.pathname.startsWith(`/${subdomain}`)) {
        return NextResponse.rewrite(new URL(`/${subdomain}${url.pathname}`, req.url));
      }
    }
  }

  return NextResponse.next();
}

// Backwards compatibility alias
export const middleware = proxy;

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
