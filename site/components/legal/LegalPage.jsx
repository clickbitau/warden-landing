import Tbd from '@/components/Tbd';

const card = { padding: 26, borderRadius: 18, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10' };

function SectionHead({ num, title }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, paddingBottom: 18, borderBottom: '1px solid rgba(229,229,229,0.14)' }}>
      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{num}</span>
      <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(28px,3vw,40px)' }}>{title}</h2>
    </div>
  );
}

function LegalSections({ sections }) {
  return sections.map((s) => (
    <div key={s.h} style={{ paddingTop: 34 }}>
      <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{s.h}</h3>
      <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.7, color: 'rgba(255,255,255,0.76)', maxWidth: '78ch' }}><Tbd text={s.p} /></p>
      {s.list && (
        <ul style={{ margin: '10px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, maxWidth: '78ch' }}>
          {s.list.map((li) => (
            <li key={li.k} style={{ display: 'flex', gap: 12, fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.78)' }}>
              <span style={{ color: '#53b1ff', flex: '0 0 auto' }}>—</span>
              <span><b style={{ color: '#fff', fontWeight: 600 }}>{li.k}</b> <Tbd text={li.v} /></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  ));
}

export default function LegalPage({ c }) {
  const HID = new Set(c._hidden || []);
  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', fontOpticalSizing: 'auto', WebkitFontSmoothing: 'antialiased' }}>

      {/* Hero + jumps */}
      {!HID.has('hero') && (
      <section data-wdsec="hero" style={{ background: 'radial-gradient(50% 80% at 50% 0%,rgba(0,112,209,0.22),rgba(0,0,0,0) 70%)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.hero.eyebrow}</div>
          <h1 style={{ margin: '16px auto 0', fontWeight: 300, fontSize: 'clamp(38px,5vw,64px)', lineHeight: 1.05, maxWidth: '18ch' }}>{c.hero.title}</h1>
          <p style={{ margin: '18px auto 0', fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '58ch' }}><Tbd text={c.hero.lead} /></p>
        </div>
        <div style={{ maxWidth: 1280, margin: '36px auto 0', padding: '0 var(--wd-g)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(170px,100%),1fr))', gap: 10 }}>
          {c.hero.jumps.map((j) => (
            <a key={j.href} href={j.href} className="wd-card" style={{ display: 'block', padding: '18px 20px', borderRadius: 16, border: '1px solid rgba(229,229,229,0.16)', background: '#0d0e10', color: '#fff', textDecoration: 'none' }}>
              <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{j.t}</span>
              <span style={{ display: 'block', marginTop: 4, fontSize: 13.5, color: 'rgba(229,229,229,0.6)' }}>{j.d}</span>
            </a>
          ))}
        </div>
      </section>)}

      {/* Privacy */}
      {!HID.has('privacy') && (
      <section data-wdsec="privacy" id={c.privacy.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(34px,6vw,80px) var(--wd-g) 0' }}>
        <SectionHead num={c.privacy.num} title={c.privacy.title} />
        <p style={{ margin: '22px 0 0', fontSize: 16, lineHeight: 1.65, color: 'rgba(255,255,255,0.78)', maxWidth: '78ch' }}><Tbd text={c.privacy.intro} /></p>
        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(160px,100%),1fr))', gap: 12 }}>
          {c.privacy.promises.map((pr) => (
            <div key={pr.t} style={{ ...card, border: '1px solid rgba(127,217,154,0.35)', background: 'rgba(127,217,154,0.05)' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#7fd99a' }}>{pr.t}</div>
              <p style={{ margin: '8px 0 0', fontSize: 14.5, lineHeight: 1.6, color: 'rgba(229,229,229,0.78)' }}>{pr.d}</p>
            </div>
          ))}
        </div>
        <LegalSections sections={c.privacy.sections} />
      </section>)}

      {/* Terms */}
      {!HID.has('terms') && (
      <section data-wdsec="terms" id={c.terms.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(34px,6vw,80px) var(--wd-g) 0' }}>
        <SectionHead num={c.terms.num} title={c.terms.title} />
        <LegalSections sections={c.terms.sections} />
      </section>)}

      {/* Licence */}
      {!HID.has('licence') && (
      <section data-wdsec="licence" id={c.licence.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(34px,6vw,80px) var(--wd-g) 0' }}>
        <SectionHead num={c.licence.num} title={c.licence.title} />
        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(160px,100%),1fr))', gap: 12 }}>
          {c.licence.cards.map((lc) => (
            <div key={lc.t} style={{ ...card, border: '1px solid ' + (lc.highlight ? 'rgba(83,177,255,0.5)' : 'rgba(229,229,229,0.14)'), background: lc.highlight ? 'linear-gradient(180deg,#0b1a2b,#0d0e10)' : '#0d0e10' }}>
              <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: lc.highlight ? '#53b1ff' : 'rgba(229,229,229,0.6)' }}>{lc.tag}</div>
              <h3 style={{ margin: '10px 0 0', fontSize: 20, fontWeight: 600 }}>{lc.t}</h3>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.74)' }}>{lc.d}</p>
            </div>
          ))}
        </div>
      </section>)}

      {/* Security */}
      {!HID.has('security') && (
      <section data-wdsec="security" id={c.security.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(34px,6vw,80px) var(--wd-g) 0' }}>
        <SectionHead num={c.security.num} title={c.security.title} />
        <p style={{ margin: '22px 0 0', fontSize: 16, lineHeight: 1.65, color: 'rgba(255,255,255,0.76)', maxWidth: '72ch' }}>{c.security.lead}</p>
        <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <a href={c.security.cta.href} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '12px 26px', borderRadius: 999, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>{c.security.cta.label}</a>
          <span style={{ fontSize: 14, color: 'rgba(229,229,229,0.6)' }}>{c.security.note}</span>
        </div>
        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(160px,100%),1fr))', gap: 12 }}>
          {c.security.cards.map((sc) => (
            <div key={sc.t} style={card}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{sc.t}</div>
              <p style={{ margin: '8px 0 0', fontSize: 14.5, lineHeight: 1.6, color: 'rgba(229,229,229,0.72)' }}>{sc.d}</p>
            </div>
          ))}
        </div>
      </section>)}

      {/* Contact */}
      {!HID.has('contact') && (
      <section data-wdsec="contact" id={c.contact.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(34px,6vw,80px) var(--wd-g) clamp(55px,6vw,130px)' }}>
        <SectionHead num={c.contact.num} title={c.contact.title} />
        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(160px,100%),1fr))', gap: 12 }}>
          {c.contact.cards.map((cc) => (
            <a key={cc.k} href={cc.href} className="wd-card" style={{ ...card, display: 'block', color: '#fff', textDecoration: 'none' }}>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'rgba(229,229,229,0.6)' }}>{cc.k}</span>
              <span style={{ display: 'block', marginTop: 6, fontSize: 18, fontWeight: 600, color: '#53b1ff' }}>{cc.v}</span>
              <span style={{ display: 'block', marginTop: 6, fontSize: 14, lineHeight: 1.55, color: 'rgba(229,229,229,0.7)' }}>{cc.d}</span>
            </a>
          ))}
        </div>
        <p style={{ margin: '26px 0 0', fontSize: 14, color: 'rgba(229,229,229,0.6)' }}><Tbd text={c.contact.org} /></p>
      </section>)}
    </div>
  );
}
