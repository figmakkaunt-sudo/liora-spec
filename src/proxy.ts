import { NextResponse, type NextRequest } from 'next/server';

import { LOGIN_PATH, SESSION_COOKIE_NAME } from '@/shared/constants/auth';
import {
  DEFAULT_SESSION_TTL_DAYS,
  REQUEST_PATH_HEADER,
  sessionCookieOptions,
} from '@/shared/utils/session-cookie';

const PROTECTED_PREFIXES = ['/account', '/admin'];
const ttlDays = Number(process.env.SESSION_TTL_DAYS) || DEFAULT_SESSION_TTL_DAYS;

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Лёгкая проверка без БД (TECH.md §5.3.6): нет cookie сессии — /account и /admin ведут на вход.
 * Настоящая проверка — на сервере (requireUser/requireAdmin и каждый server action).
 * Ещё proxy продлевает срок cookie при каждом визите: срок сессии в БД продлевает
 * SessionService, а cookie не должна истечь раньше неё.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token && isProtected(pathname)) {
    const login = new URL(LOGIN_PATH, request.url);
    login.searchParams.set('returnTo', `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  const headers = new Headers(request.headers);
  headers.set(REQUEST_PATH_HEADER, `${pathname}${search}`);
  const response = NextResponse.next({ request: { headers } });
  if (token) {
    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      sessionCookieOptions(ttlDays * 24 * 60 * 60, process.env.NODE_ENV === 'production'),
    );
  }
  return response;
}

export const config = {
  // страницы и server actions; статика, оптимизатор картинок и загрузки — мимо
  matcher: [
    '/((?!_next/static|_next/image|uploads/|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)',
  ],
};
