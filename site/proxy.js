import { NextResponse } from 'next/server';
import { OLD_HOST, SITE_URL } from '@/lib/seo';

async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function isHealthPath(pathname) {
  return /^\/(?:api\/)?(?:health(?:z|check)?|readyz|livez)(?:\/|$)/i.test(pathname);
}

function getRequestHost(req) {
  const raw = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  const first = String(raw).split(',')[0].trim();
  return first.replace(/:\d+$/, '').toLowerCase();
}

export async function proxy(req) {
  const { pathname, search } = req.nextUrl;

  if (getRequestHost(req) === OLD_HOST && !isHealthPath(pathname)) {
    const safePath = pathname.startsWith('/') ? pathname.replace(/^\/+/, '/') : '/' + pathname;
    return NextResponse.redirect(`${SITE_URL}${safePath}${search}`, 301);
  }

  const isAdminRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/content' ||
    pathname.startsWith('/api/content/');

  if (!isAdminRoute) return NextResponse.next();

  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pathname === '/admin/login') return NextResponse.next();

  const cookie = req.cookies.get('wd_admin')?.value;
  const ok = cookie && cookie === (await sha256(pw));

  if (pathname.startsWith('/api/')) {
    if (req.method === 'PUT' && !ok) {
      return NextResponse.json({ error: 'Unauthorized — sign in at /admin' }, { status: 401 });
    }
    return NextResponse.next();
  }
  if (!ok) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '?next=' + encodeURIComponent(pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
