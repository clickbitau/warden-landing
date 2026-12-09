'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function SiteHeader({ site }) {
  const pathname = usePathname();
  const cur = pathname === '/' ? 'home' : pathname.slice(1).split('/')[0];
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);

  const pill = (on) => ({
    color: on ? '#ffffff' : '#cccccc',
    background: on ? 'rgba(83,177,255,0.15)' : 'transparent',
    padding: '10px 16px',
    borderRadius: 999,
    textDecoration: 'none',
    minHeight: 40,
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
  });

  return (
    <header style={{ position: 'relative', zIndex: 40, borderBottom: '1px solid rgba(229,229,229,0.2)', background: 'rgba(0,0,0,0.92)', fontFamily: 'Inter,system-ui,sans-serif', color: '#fff' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '14px var(--wd-g)', display: 'flex', alignItems: 'center', gap: '12px 28px', justifyContent: 'space-between' }}>
        <Link href={site.brand.home} aria-label="WardenOS home" style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#fff', textDecoration: 'none', flex: '0 0 auto' }}>
          <img src={site.brand.logo} alt="" aria-hidden="true" style={{ width: 30, height: 30 }} />
          <span style={{ fontWeight: 300, fontSize: 'clamp(21px,5.4vw,26px)', letterSpacing: '0.1px' }}>{site.brand.name}</span>
        </Link>
        <nav aria-label="Site" className="wd-nav-desktop" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 14, fontWeight: 500 }}>
          {site.header.nav.map((l) => (
            <Link key={l.id} href={l.href} aria-current={l.id === cur ? 'page' : undefined} style={pill(l.id === cur)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '0 0 auto' }}>
          <Link href={site.header.cta.href} className="wd-cta-hide" style={{ background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 14, letterSpacing: '0.324px', padding: '12px 20px', borderRadius: 999, minHeight: 44, boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', textDecoration: 'none', whiteSpace: 'nowrap' }}>
            {site.header.cta.label}
          </Link>
          <button className="wd-burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="wd-mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'}
            style={{ alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 999, border: '1px solid rgba(229,229,229,0.3)', background: 'transparent', color: '#fff', padding: 0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="wd-mobile-nav" aria-label="Site" className="wd-mnav wd-rise"
          style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#050607', borderBottom: '1px solid rgba(229,229,229,0.2)', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', padding: '10px var(--wd-g) 16px', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 16, fontWeight: 600 }}>
          {site.header.nav.map((l) => {
            const on = l.id === cur;
            return (
              <Link key={l.id} href={l.href} aria-current={on ? 'page' : undefined}
                style={{ color: on ? '#fff' : '#cccccc', background: on ? 'rgba(83,177,255,0.15)' : 'transparent', padding: '13px 16px', borderRadius: 12, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {l.label}
                {on && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#53b1ff' }}></span>}
              </Link>
            );
          })}
          <Link href={site.header.cta.href}
            style={{ marginTop: 6, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 15, padding: '13px 16px', borderRadius: 12, minHeight: 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
            {site.header.cta.label}
          </Link>
        </nav>
      )}
    </header>
  );
}
