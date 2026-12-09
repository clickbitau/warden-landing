'use client';

import { useState } from 'react';
import Link from 'next/link';

const TAG = {
  F: ['FREE', 'rgba(229,229,229,0.3)', 'transparent', '#d6d6d6'],
  P: ['BUSINESS', '#0070d1', '#0070d1', '#ffffff'],
  FP: ['FREE+', 'rgba(83,177,255,0.5)', 'transparent', '#8fcbff'],
};
const IDX_INK = { FREE: '#d6d6d6', BUSINESS: '#53b1ff', 'FREE+': '#8fcbff' };
const ok = ['rgba(127,217,154,0.12)', '#7fd99a'], fnd = ['rgba(229,229,229,0.08)', '#cccccc'];

function cell(v) {
  if (v === true) return ['✓', '#7fd99a'];
  if (v === false) return ['—', 'rgba(229,229,229,0.4)'];
  return [v, '#ffffff'];
}

export default function FeaturesPage({ c }) {
  const HID = new Set(c._hidden || []);
  const [ed, setEd] = useState('all');
  const total = c.areas.reduce((n, a) => n + a.rows.length, 0);
  const areas = c.areas
    .map((a, i) => ({ ...a, num: String(i + 1).padStart(2, '0'), rows: a.rows.filter((r) => ed === 'all' || r.e.includes(ed)) }))
    .filter((a) => a.rows.length);

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', fontOpticalSizing: 'auto', WebkitFontSmoothing: 'antialiased' }}>

      {/* Hero */}
      {!HID.has('hero') && (
      <section data-wdsec="hero" style={{ background: 'radial-gradient(50% 80% at 50% 0%,rgba(0,112,209,0.22),rgba(0,0,0,0) 70%)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.hero.eyebrow}</div>
          <h1 style={{ margin: '16px auto 0', fontWeight: 300, fontSize: 'clamp(38px,5vw,64px)', lineHeight: 1.05, maxWidth: '18ch' }}>{c.hero.title}</h1>
          <p style={{ margin: '18px auto 0', fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '58ch' }}>{total} features in {c.areas.length} areas. {c.hero.leadSuffix}</p>
        </div>
      </section>)}

      {/* At a glance index */}
      {!HID.has('index') && (
      <section data-wdsec="index" id="index" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(20px,6vw,48px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>{c.index.title}</h2>
          <div role="radiogroup" aria-label={c.index.groupLabel} style={{ display: 'flex', background: '#121314', border: '1px solid rgba(229,229,229,0.2)', borderRadius: 999, padding: 4 }}>
            {c.index.filters.map((e) => {
              const on = e.id === ed;
              return <button key={e.id} role="radio" aria-checked={on} onClick={() => setEd(e.id)} style={{ minHeight: 40, padding: '6px 18px', borderRadius: 999, border: 0, background: on ? '#0070d1' : 'transparent', color: on ? '#fff' : '#cccccc', fontSize: 14, fontWeight: 600 }}>{e.label}</button>;
            })}
          </div>
        </div>
        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,calc(50% - 12px)),1fr))', gap: 1, background: 'rgba(229,229,229,0.14)', border: '1px solid rgba(229,229,229,0.14)', borderRadius: 18, overflow: 'hidden' }}>
          {areas.map((a) => {
            const st = a.status.toLowerCase(), working = st.includes('working today'), partly = working && st.includes('being built');
            const statusShort = partly ? 'Partly working today' : (working ? 'Working today' : 'Being built');
            return (
              <div key={a.id} style={{ background: '#0b0c0d', padding: '22px 22px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <a href={'#a-' + a.id} className="wd-link" style={{ display: 'block', color: '#fff', textDecoration: 'none' }}>
                  <span style={{ display: 'block', fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: '#53b1ff' }}>{a.num}</span>
                  <span style={{ display: 'block', marginTop: 6, fontSize: 18, fontWeight: 600, lineHeight: 1.25 }}>{a.kicker}</span>
                  <span style={{ display: 'inline-block', marginTop: 8, fontSize: 12, fontWeight: 600, color: working ? ok[1] : fnd[1] }}>● {statusShort}</span>
                </a>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
                  {a.rows.map((r) => (
                    <li key={r.n}>
                      <a href={'#a-' + a.id} className="wd-link" style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '7px 0', borderTop: '1px solid rgba(229,229,229,0.08)', fontSize: 14, color: '#d6d6d6', textDecoration: 'none' }}>
                        <span>{r.n}</span><span style={{ flex: '0 0 auto', fontSize: 11, fontWeight: 700, color: IDX_INK[TAG[r.e][0]] }}>{TAG[r.e][0]}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p style={{ margin: '12px 0 0', fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>{c.index.legend}</p>
      </section>)}

      {/* Area details */}
      {!HID.has('areas') && (
      <section data-wdsec="areas" style={{ maxWidth: 1280, margin: '0 auto', padding: '24px var(--wd-g) 0' }}>
        {areas.map((a) => {
          const st = a.status.toLowerCase(), working = st.includes('working today');
          return (
            <div key={a.id} id={'a-' + a.id} style={{ paddingTop: 80 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap', paddingBottom: 18, borderBottom: '1px solid rgba(229,229,229,0.14)' }}>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{a.num}</span>
                <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(28px,3vw,38px)' }}>{a.title}</h2>
                <span style={{ fontSize: 13, fontWeight: 600, padding: '6px 12px', borderRadius: 999, background: working ? ok[0] : fnd[0], color: working ? ok[1] : fnd[1] }}>{a.status}</span>
                <a href="#index" style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 600 }}>{c.index.backLabel}</a>
              </div>
              <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
                <div style={{ flex: '1 1 360px', minWidth: 0, maxWidth: 440 }}>
                  <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.75)' }}>{a.sub}</p>
                  <figure style={{ margin: '18px 0 0', border: '1px solid rgba(229,229,229,0.2)', borderRadius: 14, overflow: 'hidden', background: '#000' }}>
                    <img src={a.shot} alt={a.shotAlt} style={{ display: 'block', width: '100%', height: 240, objectFit: 'cover', objectPosition: 'top' }} />
                    <figcaption style={{ padding: '10px 14px', fontSize: 12.5, color: 'rgba(229,229,229,0.6)', borderTop: '1px solid rgba(229,229,229,0.12)' }}>Real screen · {a.shotAlt}</figcaption>
                  </figure>
                </div>
                <div style={{ flex: '999 1 520px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(240px,calc(50% - 12px)),1fr))', gap: 12 }}>
                  {a.rows.map((r) => {
                    const t = TAG[r.e];
                    return (
                      <div key={r.n} className="wd-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 18, borderRadius: 14, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                          <span style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.3 }}>{r.n}</span>
                          <span style={{ flex: '0 0 auto', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', padding: '4px 9px', borderRadius: 999, border: '1px solid ' + t[1], background: t[2], color: t[3] }}>{t[0]}</span>
                        </div>
                        <div style={{ fontSize: 14, lineHeight: 1.55, color: 'rgba(229,229,229,0.68)' }}>{r.d}</div>
                        {r.guide && <Link href={c.index.guideHref} style={{ marginTop: 'auto', fontSize: 13, fontWeight: 600, minHeight: 28, display: 'inline-flex', alignItems: 'center' }}>{c.index.guideLabel}</Link>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
        {areas.length === 0 && (
          <div style={{ marginTop: 40, padding: 40, border: '1px dashed rgba(229,229,229,0.26)', borderRadius: 16, textAlign: 'center', fontSize: 16, color: '#cccccc' }}>{c.index.emptyText}</div>
        )}
      </section>)}

      {/* Editions */}
      {!HID.has('editions') && (
      <section data-wdsec="editions" id={c.editions.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(55px,6vw,130px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 24, alignItems: 'flex-end' }}>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(32px,3.8vw,50px)', lineHeight: 1.1, maxWidth: '16ch' }}>{c.editions.title}</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '46ch' }}>{c.editions.lead}</p>
        </div>
        <div style={{ marginTop: 32, border: '1px solid rgba(229,229,229,0.18)', borderRadius: 16, overflow: 'hidden', overflowX: 'auto' }}>
          <div style={{ minWidth: 640 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2.4fr) 1fr 1fr', padding: '18px 26px', background: '#121314', fontSize: 14, fontWeight: 600, color: '#cccccc', borderBottom: '1px solid rgba(229,229,229,0.18)' }}>
              <span>{c.editions.head[0]}</span><span style={{ textAlign: 'center', color: '#fff' }}>{c.editions.head[1]}</span><span style={{ textAlign: 'center', color: '#53b1ff' }}>{c.editions.head[2]}</span>
            </div>
            {c.editions.rows.map((t) => {
              const x = cell(t.f), y = cell(t.p);
              return (
                <div key={t.n} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2.4fr) 1fr 1fr', padding: '14px 26px', borderBottom: '1px solid rgba(229,229,229,0.08)', fontSize: 15, alignItems: 'center' }}>
                  <span>{t.n}</span>
                  <span style={{ textAlign: 'center', color: x[1] }}>{x[0]}</span>
                  <span style={{ textAlign: 'center', color: y[1] === '#ffffff' ? '#53b1ff' : y[1] }}>{y[0]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>)}

      {/* Not doing */}
      {!HID.has('not') && (
      <section data-wdsec="not" id={c.not.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(50px,6vw,120px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(32px,3.8vw,50px)', lineHeight: 1.1 }}>{c.not.title}</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '40ch' }}>{c.not.lead}</p>
        </div>
        <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(280px,100%),1fr))', gap: 12 }}>
          {c.not.items.map((nt) => (
            <div key={nt.n} style={{ padding: 20, borderRadius: 14, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10' }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}><span style={{ color: 'rgba(229,229,229,0.5)', marginRight: 8 }}>✕</span>{nt.n}</div>
              <div style={{ marginTop: 6, fontSize: 14, lineHeight: 1.55, color: 'rgba(229,229,229,0.68)' }}>{nt.d}</div>
            </div>
          ))}
        </div>
      </section>)}

      {/* CTA */}
      {!HID.has('cta') && (
      <section data-wdsec="cta" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(50px,6vw,120px) var(--wd-g) clamp(59px,6vw,140px)' }}>
        <div style={{ borderRadius: 20, border: '1px solid rgba(83,177,255,0.45)', background: 'radial-gradient(120% 140% at 100% 0%,rgba(0,112,209,0.28),rgba(0,0,0,0) 60%),#0b0c0d', padding: 'clamp(22px,6vw,52px) clamp(20px,6vw,48px)', display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)', lineHeight: 1.12, maxWidth: '20ch' }}>{c.cta.title}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {c.cta.buttons.map((b) => (
              <Link key={b.label} href={b.href} style={b.style === 'outline'
                ? { border: '1px solid rgba(229,229,229,0.36)', color: '#fff', fontWeight: 700, fontSize: 16, padding: '15px 26px', borderRadius: 999, minHeight: 48, boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }
                : { background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 16, padding: '15px 26px', borderRadius: 999, minHeight: 48, boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>{b.label}</Link>
            ))}
          </div>
        </div>
      </section>)}
    </div>
  );
}
