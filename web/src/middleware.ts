import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Always default root '/' to Hindi unless user explicitly chose 'en' via switcher cookie
  if (pathname === '/') {
    const cookieLocale = req.cookies.get('NEXT_LOCALE')?.value;
    const target = cookieLocale === 'en' ? 'en' : 'hi';
    const url = req.nextUrl.clone();
    url.pathname = `/${target}`;
    return NextResponse.redirect(url);
  }
  return intlMiddleware(req);
}

export const config = {
  matcher: ['/', '/(hi|en)/:path*', '/((?!_next|_vercel|admin|api|assets|favicon.svg|.*\\..*).*)']
};
