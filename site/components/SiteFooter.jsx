import Link from 'next/link';
import Tbd from './Tbd';

export default function SiteFooter({ site }) {
  const colStyle = { display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 };
  const colTitle = { fontSize: 12, fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.6)', marginBottom: 4 };

  return (
    <footer style={{ background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', borderTop: '1px solid rgba(229,229,229,0.2)' }}>
      <div className="wd-footgrid" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(24px,6vw,56px) var(--wd-g) clamp(24px,6vw,40px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(170px,100%),1fr))', gap: 'clamp(24px,5vw,40px)' }}>
        <div className="wd-foot-brand" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Link href={site.brand.home} style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#fff', textDecoration: 'none' }}>
            <img src={site.brand.logo} alt="" aria-hidden="true" style={{ width: 28, height: 28 }} />
            <span style={{ fontWeight: 300, fontSize: 24 }}>{site.brand.name}</span>
          </Link>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'rgba(229,229,229,0.6)', maxWidth: '34ch' }}>{site.footer.tagline}</p>
        </div>
        {site.footer.columns.map((c) => (
          <nav key={c.title} aria-label={c.title} className="wd-footcol" style={colStyle}>
            <div className="wd-footcol-t" style={colTitle}>{c.title}</div>
            {c.links.map((l) => (
              <Link key={l.label + l.href} href={l.href} style={{ color: '#cccccc', textDecoration: 'none' }}>{l.label}</Link>
            ))}
          </nav>
        ))}
      </div>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '18px var(--wd-g) 28px', borderTop: '1px solid rgba(229,229,229,0.12)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>
        <span><Tbd text={site.footer.copyright} /></span>
        <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>{site.footer.motto}</span>
      </div>
    </footer>
  );
}
