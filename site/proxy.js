import { NextResponse } from 'next/server';

async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function proxy(req) {
  const pw = process.env.ADMIN_PASSWORD;
  const { pathname } = req.nextUrl;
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

export const config = { matcher: ['/admin', '/admin/:path*', '/api/content/:path*'] };
