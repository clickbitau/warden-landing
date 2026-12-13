'use client';

import { useState } from 'react';
import Link from 'next/link';

function fill(t, m) {
  return String(t).replace(/\{(\w+)\}/g, (_, k) => (m[k] ?? ''));
}

export default function InstallPage({ c }) {
  const HID = new Set(c._hidden || []);
  const [path, setPath] = useState(0);
  const [done, setDone] = useState({});
  const [faq, setFaq] = useState(0);
  const p = c.paths[path];
  const dl = c.steps.downloadLinks[String(path)];

  const F = c.first;
  const fN = F.items.length, fDone = F.items.filter((_, i) => done['f' + i]).length;

  const card = { padding: 26, borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10' };
  const inputBase = { minHeight: 48, borderRadius: 999, fontSize: 15, fontWeight: 600, padding: '10px 22px', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' };

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', fontOpticalSizing: 'auto', WebkitFontSmoothing: 'antialiased' }}>

      {/* Hero + step nav */}
      {!HID.has('hero') && (
      <section data-wdsec="hero" style={{ background: 'radial-gradient(50% 80% at 50% 0%,rgba(0,112,209,0.22),rgba(0,0,0,0) 70%)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.hero.eyebrow}</div>
          <h1 style={{ margin: '16px auto 0', fontWeight: 300, fontSize: 'clamp(38px,5vw,64px)', lineHeight: 1.05, maxWidth: '20ch' }}>{c.hero.title}</h1>
          <p style={{ margin: '18px auto 0', fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '56ch' }}>{c.hero.lead}</p>
        </div>
        <div style={{ maxWidth: 1280, margin: '36px auto 0', padding: '0 var(--wd-g)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(230px,100%),1fr))', gap: 10 }}>
          {c.hero.nav.map((n) => (
            <a key={n.num} href={n.href} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '16px 18px', borderRadius: 16, border: '1px solid ' + (n.active ? 'rgba(83,177,255,0.5)' : 'rgba(229,229,229,0.16)'), background: n.active ? '#0b1a2b' : '#0d0e10', color: '#fff', textDecoration: 'none' }}>
              <span style={{ flex: '0 0 32px', height: 32, borderRadius: '50%', border: '1.5px solid #53b1ff', color: '#53b1ff', fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n.num}</span>
              <span><span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{n.t}</span><span style={{ display: 'block', marginTop: 2, fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>{fill(n.d, { time: p.time, file: p.file })}</span></span>
            </a>
          ))}
        </div>
      </section>)}

      {/* Step 1: choose */}
      {!HID.has('choose') && (
      <section data-wdsec="choose" id={c.choose.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{c.choose.step}</span>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)' }}>{c.choose.title}</h2>
        </div>
        <div role="radiogroup" aria-label={c.choose.groupLabel} style={{ marginTop: 26, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,calc(50% - 12px)),1fr))', gap: 12 }}>
          {c.paths.map((pp, i) => {
            const sel = i === path;
            return (
              <button key={pp.label} role="radio" aria-checked={sel} onClick={() => setPath(i)}
                style={{ textAlign: 'left', ...card, display: 'flex', flexDirection: 'column', gap: 10, border: '1.5px solid ' + (sel ? '#53b1ff' : 'rgba(229,229,229,0.14)'), background: sel ? '#0b1a2b' : '#0d0e10', color: '#fff' }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ width: 48, height: 48, borderRadius: 13, background: 'rgba(83,177,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#53b1ff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={pp.icon}></path></svg>
                  </span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: '#8fcbff' }}>{pp.file}</span>
                </span>
                <span style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.25 }}>{pp.label}</span>
                <span style={{ fontSize: 14.5, lineHeight: 1.5, color: 'rgba(229,229,229,0.68)' }}>{pp.sub}</span>
              </button>
            );
          })}
        </div>
        <Link href={c.choose.banner.href} className="wd-card" style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px', borderRadius: 16, border: '1px dashed rgba(83,177,255,0.5)', color: '#fff', textDecoration: 'none' }}>
          <span style={{ flex: 1 }}><b>{c.choose.banner.t}</b> <span style={{ color: 'rgba(229,229,229,0.7)' }}>{c.choose.banner.d}</span></span>
          <span style={{ color: '#53b1ff', fontWeight: 600, fontSize: 14 }}>{c.choose.banner.cta}</span>
        </Link>
      </section>)}

      {/* Step 2: install steps for chosen path */}
      {!HID.has('steps') && (
      <section data-wdsec="steps" id={c.steps.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(34px,6vw,80px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{c.steps.step}</span>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)' }}>{p.title}</h2>
          <span style={{ fontSize: 14, color: 'rgba(229,229,229,0.6)' }}>{p.time} · {p.file}</span>
          <a href={c.steps.changeHref} style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 600 }}>{c.steps.changeLabel}</a>
        </div>
        <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 560px', minWidth: 0 }}>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {p.steps.map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: 18, padding: '20px 0', borderTop: '1px solid rgba(229,229,229,0.1)' }}>
                  <span style={{ flex: '0 0 40px', height: 40, borderRadius: '50%', border: '1.5px solid rgba(83,177,255,0.6)', color: '#53b1ff', fontFamily: "'JetBrains Mono',monospace", fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                  <span style={{ flex: 1, minWidth: 0, paddingTop: 5 }}>
                    <span style={{ display: 'block', fontSize: 17, fontWeight: 600, lineHeight: 1.4 }}>{s.t}</span>
                    {!!s.d && <span style={{ display: 'block', marginTop: 6, fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.72)' }}>{s.d}</span>}
                    {!!s.code && <pre style={{ margin: '12px 0 0', padding: 14, borderRadius: 10, background: '#000', border: '1px solid rgba(229,229,229,0.16)', fontFamily: "'JetBrains Mono',monospace", fontSize: 13, lineHeight: 1.7, color: '#9ad6a8', whiteSpace: 'pre-wrap' }}>{s.code}</pre>}
                  </span>
                </li>
              ))}
            </ol>
            <div style={{ marginTop: 18, padding: '20px 22px', borderRadius: 14, background: '#0b1a2b', border: '1px solid rgba(83,177,255,0.4)', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <span style={{ flex: 1, fontSize: 15, color: '#cfe6ff' }}>{c.steps.nextPrefix} {p.next}</span>
              <a href={c.steps.nextHref} style={{ ...inputBase, background: '#0070d1', color: '#fff' }}>{c.steps.nextCta}</a>
            </div>
          </div>
          <div style={{ flex: '1 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={card}>
              <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.6)' }}>{c.steps.getTitle}</div>
              {/^https?:|^mailto:/.test(dl.href) ? (
                <a href={dl.href} style={{ marginTop: 14, ...inputBase, background: '#0070d1', color: '#fff', justifyContent: 'center', width: '100%', boxSizing: 'border-box' }}>{dl.label}</a>
              ) : (
                <Link href={dl.href} style={{ marginTop: 14, ...inputBase, background: '#0070d1', color: '#fff', justifyContent: 'center', width: '100%', boxSizing: 'border-box' }}>{dl.label}</Link>
              )}
              <div style={{ marginTop: 10, fontSize: 13, color: 'rgba(229,229,229,0.55)' }}>{c.steps.getNote}</div>
            </div>
            <div style={card}>
              <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.6)' }}>{c.steps.needTitle}</div>
              <ul style={{ margin: '12px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14.5, lineHeight: 1.5, color: '#e0e0e0' }}>
                {p.need.map((t) => <li key={t} style={{ display: 'flex', gap: 10 }}><span style={{ color: '#53b1ff' }}>✓</span>{t}</li>)}
              </ul>
            </div>
            <div style={{ ...card, border: '1px solid rgba(224,168,84,0.4)', background: 'rgba(224,168,84,0.06)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#e0a854' }}>{c.steps.warnTitle}</div>
              <p style={{ margin: '10px 0 0', fontSize: 14.5, lineHeight: 1.6, color: '#f0dcc0' }}>{p.warn}</p>
            </div>
          </div>
        </div>
      </section>)}

      {/* Requirements */}
      {!HID.has('reqs') && (
      <section data-wdsec="reqs" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(37px,6vw,88px) var(--wd-g) 0' }}>
        <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)' }}>{c.reqs.title}</h2>
        <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '56ch' }}>{c.reqs.lead}</p>
        <div style={{ marginTop: 26, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(250px,calc(50% - 12px)),1fr))', gap: 1, background: 'rgba(229,229,229,0.14)', border: '1px solid rgba(229,229,229,0.14)', borderRadius: 16, overflow: 'hidden' }}>
          {c.reqs.items.map((r) => (
            <div key={r.k} style={{ background: '#0b0c0d', padding: '20px 22px' }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#53b1ff' }}>{r.k}</div>
              <div style={{ marginTop: 6, fontSize: 14.5, lineHeight: 1.55, color: 'rgba(229,229,229,0.75)' }}>{r.v}</div>
            </div>
          ))}
        </div>
      </section>)}

      {/* Step 3: first ten minutes */}
      {!HID.has('first') && (
      <section data-wdsec="first" id={F.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(37px,6vw,88px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{F.step}</span>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)' }}>{F.title}</h2>
          <span style={{ fontSize: 14, fontWeight: 600, color: fDone === fN ? '#7fd99a' : 'rgba(229,229,229,0.6)' }}>{fDone === fN ? F.doneAll : fill(F.doneOf, { done: fDone, n: fN })}</span>
        </div>
        <div style={{ marginTop: 12, height: 6, borderRadius: 3, background: 'rgba(229,229,229,0.12)' }}>
          <div style={{ height: 6, borderRadius: 3, width: Math.round(fDone / fN * 100) + '%', background: fDone === fN ? '#7fd99a' : '#53b1ff', transition: 'width .36s cubic-bezier(.22,1,.36,1)' }}></div>
        </div>
        <div style={{ marginTop: 26, display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {F.items.map((f, i) => {
              const k = 'f' + i, d = !!done[k];
              return (
                <button key={f.t} role="checkbox" aria-checked={d} onClick={() => setDone({ ...done, [k]: !d })}
                  style={{ textAlign: 'left', display: 'flex', gap: 16, alignItems: 'flex-start', padding: '16px 18px', borderRadius: 16, border: '1px solid ' + (d ? 'rgba(127,217,154,0.5)' : 'rgba(229,229,229,0.14)'), background: d ? 'rgba(127,217,154,0.06)' : '#0d0e10', color: '#fff' }}>
                  <span style={{ flex: '0 0 26px', height: 26, borderRadius: '50%', border: '2px solid ' + (d ? '#7fd99a' : 'rgba(83,177,255,0.6)'), background: d ? '#7fd99a' : 'transparent', color: '#000', fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d ? '✓' : ''}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 16, fontWeight: 600, color: d ? 'rgba(229,229,229,0.6)' : '#fff' }}>{f.t}</span>
                    <span style={{ display: 'block', marginTop: 3, fontSize: 14, lineHeight: 1.5, color: 'rgba(229,229,229,0.65)' }}>{f.d}</span>
                  </span>
                </button>
              );
            })}
            <Link href={F.guidesHref} style={{ marginTop: 6, fontSize: 15, fontWeight: 600 }}>{F.guidesCta}</Link>
          </div>
          <figure style={{ flex: '1 1 480px', minWidth: 0, margin: 0 }}>
            <div style={{ border: '1px solid rgba(229,229,229,0.24)', borderRadius: 14, overflow: 'hidden', background: '#000' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 14px', borderBottom: '1px solid rgba(229,229,229,0.16)', background: '#0b0c0d' }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'rgba(229,229,229,0.2)' }}></span><span style={{ width: 9, height: 9, borderRadius: '50%', background: 'rgba(229,229,229,0.2)' }}></span><span style={{ width: 9, height: 9, borderRadius: '50%', background: 'rgba(229,229,229,0.2)' }}></span>
                <span style={{ marginLeft: 10, fontFamily: "'JetBrains Mono',monospace", fontSize: 11.5, color: 'rgba(229,229,229,0.6)' }}>{F.figure.urlBar}</span>
              </div>
              <img src={F.figure.img} alt={F.figure.alt} style={{ display: 'block', width: '100%', height: 'auto', objectFit: 'cover', objectPosition: 'top' }} />
            </div>
            <figcaption style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.55, color: 'rgba(229,229,229,0.6)' }}>{F.figure.caption}</figcaption>
          </figure>
        </div>
      </section>)}

      {/* Help */}
      {!HID.has('help') && (
      <section data-wdsec="help" id={c.help.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(37px,6vw,88px) var(--wd-g) clamp(55px,6vw,130px)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{c.help.mark}</span>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)' }}>{c.help.title}</h2>
          <span style={{ fontSize: 15, color: 'rgba(229,229,229,0.6)' }}>{c.help.sub}</span>
        </div>
        <div style={{ marginTop: 26, borderTop: '1px solid rgba(229,229,229,0.2)', maxWidth: 900 }}>
          {c.help.faqs.map((q, i) => {
            const open = i === faq;
            return (
              <div key={q.q} style={{ borderBottom: '1px solid rgba(229,229,229,0.2)' }}>
                <button onClick={() => setFaq(open ? -1 : i)} aria-expanded={open}
                  style={{ width: '100%', minHeight: 62, background: 'transparent', border: 0, color: '#fff', textAlign: 'left', fontSize: 17, fontWeight: 500, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, padding: '16px 0' }}>
                  <span>{q.q}</span><span style={{ flex: '0 0 28px', height: 28, borderRadius: '50%', border: '1px solid rgba(83,177,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, color: '#53b1ff' }}>{open ? '−' : '+'}</span>
                </button>
                {open && <p style={{ margin: 0, padding: '0 0 20px', fontSize: 15.5, lineHeight: 1.65, color: 'rgba(255,255,255,0.75)', maxWidth: '64ch' }}>{q.a}</p>}
              </div>
            );
          })}
        </div>
      </section>)}
    </div>
  );
}
