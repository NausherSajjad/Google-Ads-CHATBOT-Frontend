import { NextRequest, NextResponse } from 'next/server';

// Cookie name used to indicate authenticated sessions
const AUTH_COOKIE_NAME = 'auth';

// Public paths that should be accessible without authentication
const PUBLIC_PATHS = new Set<string>([
  '/login',
  '/signup',
  '/callback',
]);

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  // Allow Next.js internals and static assets
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/public/') ||
    pathname.match(/\.(png|jpg|jpeg|gif|svg|ico|css|js|webp|avif)$/i)
  ) {
    return true;
  }
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // If route is public, allow through
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const authCookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isAuthenticated = Boolean(authCookie);

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    // Optional: include redirect back param
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If authenticated and visiting the root, optionally normalize to dashboard
  if (pathname === '/') {
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

// Limit the middleware to run on all paths except specific assets handled above.
export const config = {
  matcher: ['/((?!_next).*)'],
};


