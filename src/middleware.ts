import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { BASE_URL, routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);
const CANONICAL_HOST_PARSED = new URL(BASE_URL);
const CANONICAL_HOST = CANONICAL_HOST_PARSED.host;
const CANONICAL_HOSTNAME = CANONICAL_HOST_PARSED.hostname;
const DEBUG_HEADER = 'x-presernov-canonical';
const BAD_PATH_TOKENS = [
  ':path*',
  ':path',
  ':*',
  encodeURIComponent(':path*'),
  encodeURIComponent(':path'),
  encodeURIComponent(':*'),
];

function canonicalUrl(request: NextRequest) {
  const target = new URL(request.nextUrl.toString());
  target.protocol = CANONICAL_HOST_PARSED.protocol;
  target.hostname = CANONICAL_HOSTNAME;
  target.port = CANONICAL_HOST_PARSED.port;
  return target;
}

function getCanonicalRedirectUrl(request: NextRequest) {
  const host = request.headers.get('x-forwarded-host') ||
    request.headers.get('host') || request.nextUrl.host;
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim().toLowerCase()
    || request.nextUrl.protocol.replace(/:$/, '');

  if (host.toLowerCase() === CANONICAL_HOST && protocol === 'https') return null;
  return canonicalUrl(request);
}

function getBadPathRedirectUrl(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const hasBadToken = BAD_PATH_TOKENS.some((token) => pathname.includes(token));
  if (!hasBadToken) return null;

  const cleanPathname =
    pathname
      .split('/')
      .filter((seg) => seg && !BAD_PATH_TOKENS.some((t) => seg.includes(t)))
      .map((seg) => {
        let s = seg;
        for (const t of BAD_PATH_TOKENS) {
          if (s.includes(t)) s = s.split(t).join('');
        }
        return s;
      })
      .filter(Boolean)
      .join('/');

  const target = canonicalUrl(request);
  target.pathname = cleanPathname ? `/${cleanPathname}` : '/';
  target.hash = request.nextUrl.hash;
  return target;
}

export default function middleware(request: NextRequest) {
  const badPathRedirect = getBadPathRedirectUrl(request);
  if (badPathRedirect) {
    const location = badPathRedirect.toString();
    const res = NextResponse.redirect(location, {
      status: 307,
    });
    res.headers.set(DEBUG_HEADER, 'middleware-v2-bad-path');
    res.headers.set('x-presernov-location', location);
    res.headers.set(
      'x-presernov-request-path',
      request.nextUrl.pathname || ''
    );
    return res;
  }

  const canonicalRedirect = getCanonicalRedirectUrl(request);
  if (canonicalRedirect) {
    const location = canonicalRedirect.toString();
    const res = NextResponse.redirect(location, {
      status: 308,
    });
    res.headers.set(DEBUG_HEADER, 'middleware-v2');
    res.headers.set('x-presernov-location', location);
    res.headers.set(
      'x-presernov-host',
      request.headers.get('x-forwarded-host') ||
        request.headers.get('host') ||
        request.nextUrl.host ||
        ''
    );
    return res;
  }
  // Metadata files share the canonical origin but have no locale prefix.
  if (request.nextUrl.pathname === '/sitemap.xml' || request.nextUrl.pathname === '/robots.txt') {
    return NextResponse.next();
  }
  const res = intlMiddleware(request) as NextResponse;
  try {
    if (res && 'headers' in res) {
      res.headers.set(DEBUG_HEADER, 'middleware-v2-pass');
    }
  } catch {
    /* ignore */
  }
  return res;
}

export const config = {
  matcher: ['/sitemap.xml', '/robots.txt', '/((?!api|_next|_vercel|.*\\..*).*)'],
};
