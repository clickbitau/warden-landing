'use client';

import { useState } from 'react';
import Link from 'next/link';

function fill(t, m) {
  return String(t).replace(/\{(\w+)\}/g, (_, k) => (m[k] ?? ''));
}

export default function GuidesPage({ c }) {
  const HID = new Set(c._hidden || []);
  const [sel, setSel] = useState(0);
  const [q, setQ] = useState('');
  const [done, setDone] = useState({});
  const [term, setTerm] = useState(0);
  const [zoom, setZoom] = useState(false);

  const G = c.guides;
  const catOf = Object.fromEntries(c.categories.map((cat, i) => [cat.id, { ...cat, num: String(i + 1).padStart(2, '0') }]));
  const qq = q.trim().toLowerCase().replace(/‑/g, '-');
  const match = (x) => {
    if (!qq) return true;
    const hay = (x.title + ' ' + x.what + ' ' + x.where + ' ' + x.steps.map((s) => s.t).join(' ')).toLowerCase().replace(/‑/g, '-');
    return qq.split(/\s+/).every((w) => hay.includes(w) || hay.replace(/-/g, '').includes(w));
  };
  const doneCount = (gi) => G[gi].steps.filter((_, si) => done[gi + '-' + si]).length;
  const pickG = (gi) => () => { setSel(gi); setZoom(false); };

  const sections = [];
  c.categories.forEach((cat, ci) => {
    const items = [];
    G.forEach((x, gi) => {
      if (x.cat === cat.id && match(x)) {
        const on = gi === sel, dc = doneCount(gi), all = dc === x.steps.length;
        items.push({ gi, num: String(gi + 1).padStart(2, '0'), title: x.title, what: x.what, time: x.time.replace('About ', ''), level: x.level, where: x.where, on, all, dc, n: x.steps.length });
      }
    });
    if (items.length) sections.push({ id: 't-' + cat.id, num: String(ci + 1).padStart(2, '0'), label: cat.label, desc: cat.desc, items });
  });
  const shown = sections.reduce((n, s) => n + s.items.length, 0);
  const countText = qq ? fill(c.hero.countMatch, { shown, n: G.length }) : fill(c.hero.countAll, { n: G.length });

  const x = G[sel];
  const dc = doneCount(sel), n = x.steps.length;
  const sh = x.shot ? c.shots[x.shot] : null;
  const phone = !!(sh && sh.phone);
  const pi = (sel - 1 + G.length) % G.length, ni = (sel + 1) % G.length;
  const progPct = Math.round((dc / n) * 100) + '%';
  const T = c.terms;

  const cardWrap = { display: 'flex', flexDirection: 'column', gap: 10, minHeight: 168, padding: 20, borderRadius: 16, color: '#fff', textDecoration: 'none', boxSizing: 'border-box' };

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', fontOpticalSizing: 'auto', WebkitFontSmoothing: 'antialiased' }}>

      {/* Hero + search */}
      {!HID.has('hero') && (
      <section data-wdsec="hero" style={{ background: 'radial-gradient(50% 80% at 50% 0%,rgba(0,112,209,0.22),rgba(0,0,0,0) 70%)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.hero.eyebrow}</div>
          <h1 style={{ margin: '16px auto 0', fontWeight: 300, fontSize: 'clamp(38px,5vw,64px)', lineHeight: 1.05, maxWidth: '20ch' }}>{c.hero.title}</h1>
          <p style={{ margin: '18px auto 0', fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '56ch' }}>{c.hero.lead}</p>
          <label style={{ margin: '32px auto 0', maxWidth: 640, display: 'flex', alignItems: 'center', gap: 12, background: '#121314', border: '1px solid rgba(83,177,255,0.5)', borderRadius: 999, padding: '0 22px', minHeight: 60, boxShadow: '0 10px 40px rgba(0,112,209,0.2)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#53b1ff" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{c.hero.searchLabel}</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.hero.searchPlaceholder} style={{ flex: 1, minWidth: 0, background: 'transparent', border: 0, color: '#fff', font: 'inherit', fontSize: 17, outline: 'none', height: 58 }} />
          </label>
          <div style={{ marginTop: 12, fontSize: 14, color: 'rgba(229,229,229,0.6)' }}>{countText}</div>
        </div>
      </section>)}

      {/* Most common tasks */}
      {!qq && !HID.has('featured') && (
        <section data-wdsec="featured" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(24px,6vw,56px) var(--wd-g) 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontWeight: 600, fontSize: 22 }}>{c.featured.title}</h2>
            <span style={{ fontSize: 14, color: 'rgba(229,229,229,0.6)' }}>{c.featured.sub}</span>
          </div>
          <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(260px,100%),1fr))', gap: 12 }}>
            {c.featured.items.map((f) => (
              <a key={f.guide} href="#reader" onClick={pickG(f.guide)} className="wd-card" style={{ display: 'flex', gap: 16, alignItems: 'center', minHeight: 92, padding: '18px 20px', borderRadius: 16, border: '1px solid rgba(229,229,229,0.16)', background: '#0d0e10', color: '#fff', textDecoration: 'none' }}>
                <span style={{ flex: '0 0 48px', height: 48, borderRadius: 12, background: 'rgba(83,177,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#53b1ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={f.icon}></path></svg>
                </span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 16, fontWeight: 600, lineHeight: 1.3 }}>{G[f.guide].title}</span>
                  <span style={{ display: 'block', marginTop: 4, fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>{G[f.guide].time} · {G[f.guide].level}</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Topic jump bar */}
      {!HID.has('catalog') && (
      <section data-wdsec="catalog" id="catalog" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(27px,6vw,64px) var(--wd-g) 0' }}>
        <nav aria-label="Topics" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 14, borderRadius: 16, background: '#0b0c0d', border: '1px solid rgba(229,229,229,0.12)' }}>
          <span style={{ alignSelf: 'center', padding: '0 8px', fontSize: 13, fontWeight: 600, color: 'rgba(229,229,229,0.6)' }}>{c.jumpLabel}</span>
          {sections.map((j) => (
            <a key={j.id} href={'#' + j.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '8px 16px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.2)', color: '#fff', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}>
              {j.label}<span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: '#53b1ff' }}>{j.items.length}</span>
            </a>
          ))}
        </nav>
      </section>)}

      {/* Catalogue */}
      {!HID.has('catalog') && (
      <section data-wdsec="catalog" style={{ maxWidth: 1280, margin: '0 auto', padding: '8px var(--wd-g) 0' }}>
        {shown === 0 && (
          <div style={{ marginTop: 40, padding: 40, borderRadius: 16, border: '1px dashed rgba(229,229,229,0.26)', textAlign: 'center', fontSize: 16, lineHeight: 1.6, color: '#cccccc' }}>
            {fill(c.hero.noResultsA, { q })}<br />
            <button onClick={() => setQ('')} style={{ marginTop: 16, minHeight: 44, padding: '10px 20px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.36)', background: 'transparent', color: '#fff', fontWeight: 600 }}>{c.hero.clearLabel}</button>
          </div>
        )}
        {sections.map((sec) => (
          <div key={sec.id} id={sec.id} style={{ paddingTop: 56 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap', paddingBottom: 16, borderBottom: '1px solid rgba(229,229,229,0.14)' }}>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{sec.num}</span>
              <h2 style={{ margin: 0, fontWeight: 300, fontSize: 32 }}>{sec.label}</h2>
              <span style={{ fontSize: 15, color: 'rgba(229,229,229,0.6)' }}>{sec.desc}</span>
              <span style={{ marginLeft: 'auto', fontSize: 14, color: 'rgba(229,229,229,0.6)' }}>{sec.items.length} {sec.items.length === 1 ? 'guide' : 'guides'}</span>
            </div>
            <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(280px,100%),1fr))', gap: 12 }}>
              {sec.items.map((it) => (
                <a key={it.gi} href="#reader" onClick={pickG(it.gi)} aria-current={it.on ? 'page' : undefined}
                  className="wd-card" style={{ ...cardWrap, border: '1px solid ' + (it.on ? '#53b1ff' : 'rgba(229,229,229,0.16)'), background: it.on ? '#0b1a2b' : '#0d0e10' }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: '#53b1ff' }}>{c.reader.guideWord} {it.num}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: it.all ? '#7fd99a' : '#53b1ff' }}>{it.all ? '✓ Done' : (it.on ? 'Reading' : (it.dc ? it.dc + '/' + it.n + ' steps' : ''))}</span>
                  </span>
                  <span style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3 }}>{it.title}</span>
                  <span style={{ fontSize: 14, lineHeight: 1.5, color: 'rgba(229,229,229,0.68)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{it.what}</span>
                  <span style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 12.5, color: 'rgba(229,229,229,0.6)' }}>
                    <span>⏱ {it.time}</span><span>{it.level}</span><span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11.5 }}>{it.where}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>)}

      {/* Reader */}
      {!HID.has('reader') && (
      <section data-wdsec="reader" id="reader" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(40px,6vw,96px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '14px 20px', borderRadius: '14px 14px 0 0', background: '#0b1a2b', border: '1px solid rgba(83,177,255,0.45)', borderBottom: 0 }}>
          <a href="#catalog" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 40, fontWeight: 600, fontSize: 14 }}>{c.reader.backLabel}</a>
          <span style={{ fontSize: 13, color: 'rgba(229,229,229,0.7)' }}>{catOf[x.cat].label} · {c.reader.guideWord} {sel + 1} {c.reader.of} {G.length}</span>
        </div>
        <article className="wd-rise" aria-live="polite" style={{ background: '#0d0e10', border: '1px solid rgba(83,177,255,0.45)', borderRadius: '0 0 18px 18px', padding: '40px clamp(20px,4vw,56px) 36px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
            <div style={{ flex: '1 1 460px', minWidth: 0 }}>
              <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(32px,3.4vw,46px)', lineHeight: 1.1 }}>{x.title}</h2>
              <p style={{ margin: '14px 0 0', fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.78)' }}>{x.what}</p>
              <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontSize: 13, padding: '7px 12px', borderRadius: 999, background: 'rgba(229,229,229,0.08)', color: '#ddd' }}>⏱ {x.time}</span>
                <span style={{ fontSize: 13, padding: '7px 12px', borderRadius: 999, background: 'rgba(229,229,229,0.08)', color: '#ddd' }}>{x.level}</span>
                <span style={{ fontSize: 13, padding: '7px 12px', borderRadius: 999, background: 'rgba(83,177,255,0.14)', color: '#8fcbff', fontFamily: "'JetBrains Mono',monospace" }}>{x.where}</span>
              </div>
              <div style={{ marginTop: 24, padding: '18px 20px', borderRadius: 12, border: '1px solid rgba(229,229,229,0.16)' }}>
                <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.6)' }}>{c.reader.needTitle}</div>
                <ul style={{ margin: '10px 0 0', paddingLeft: 20, fontSize: 15, lineHeight: 1.7, color: '#d6d6d6' }}>
                  {x.need.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            </div>
            {sh && (
              <figure style={{ flex: '1 1 460px', minWidth: 0, margin: 0 }}>
                <button onClick={() => setZoom(!zoom)} aria-label={zoom ? c.reader.zoomLabelOut : c.reader.zoomLabelIn}
                  style={{ display: 'block', width: '100%', padding: 0, border: '1px solid rgba(229,229,229,0.3)', borderRadius: 12, overflow: 'hidden', background: '#000', cursor: 'zoom-in' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 12px', borderBottom: '1px solid rgba(229,229,229,0.18)', background: '#0b0c0d' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(229,229,229,0.2)' }}></span><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(229,229,229,0.2)' }}></span><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(229,229,229,0.2)' }}></span>
                    <span style={{ marginLeft: 10, fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: 'rgba(229,229,229,0.6)' }}>{phone ? sh.url : c.reader.urlBase + sh.url}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11, color: '#53b1ff' }}>{phone ? '' : (zoom ? c.reader.zoomOut : c.reader.zoomIn)}</span>
                  </span>
                  <img src={sh.src} alt={sh.alt} style={{ display: 'block', width: '100%', height: phone ? 'auto' : (zoom ? 'auto' : 320), maxHeight: phone ? '78vh' : undefined, objectFit: phone ? 'contain' : 'cover', objectPosition: 'top', background: '#000' }} />
                </button>
                <figcaption style={{ marginTop: 8, fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>{c.reader.caption}</figcaption>
              </figure>
            )}
          </div>

          <div style={{ marginTop: 36, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{c.reader.stepsTitle} <span style={{ fontWeight: 400, fontSize: 14, color: 'rgba(229,229,229,0.6)' }}>{c.reader.stepsHint}</span></h3>
            <div style={{ fontSize: 14, fontWeight: 600, color: dc === n ? '#7fd99a' : 'rgba(229,229,229,0.6)' }}>{dc === n ? c.reader.doneAll : fill(c.reader.doneOf, { done: dc, n })}</div>
          </div>
          <div style={{ marginTop: 10, height: 6, borderRadius: 3, background: 'rgba(229,229,229,0.12)' }}>
            <div style={{ height: 6, borderRadius: 3, width: progPct, background: dc === n ? '#7fd99a' : '#53b1ff', transition: 'width .36s cubic-bezier(.22,1,.36,1)' }}></div>
          </div>
          <ol style={{ listStyle: 'none', margin: '10px 0 0', padding: 0 }}>
            {x.steps.map((s, si) => {
              const k = sel + '-' + si, d = !!done[k];
              return (
                <li key={si} style={{ display: 'flex', gap: 18, padding: '18px 0', borderTop: '1px solid rgba(229,229,229,0.1)' }}>
                  <button onClick={() => setDone({ ...done, [k]: !d })} role="checkbox" aria-checked={d} aria-label={'Step ' + (si + 1) + (d ? ', done' : ', not done')}
                    style={{ flex: '0 0 42px', height: 42, borderRadius: '50%', border: '1.5px solid ' + (d ? '#7fd99a' : 'rgba(83,177,255,0.6)'), background: d ? '#7fd99a' : 'transparent', color: d ? '#000' : '#53b1ff', fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {d ? '✓' : String(si + 1)}
                  </button>
                  <div style={{ flex: 1, minWidth: 0, paddingTop: 7 }}>
                    <div style={{ fontSize: 17, lineHeight: 1.55, color: d ? 'rgba(229,229,229,0.55)' : '#fff' }}>{s.t}</div>
                    {!!s.look && <div style={{ marginTop: 6, fontSize: 14, lineHeight: 1.55, color: 'rgba(229,229,229,0.6)' }}><span style={{ color: '#53b1ff' }}>Look for:</span> {s.look}</div>}
                  </div>
                </li>
              );
            })}
          </ol>

          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap: 12 }}>
            <div style={{ padding: '20px 22px', borderRadius: 12, background: 'rgba(127,217,154,0.07)', border: '1px solid rgba(127,217,154,0.35)' }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#7fd99a' }}>{c.reader.workedTitle}</div>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: '#d6d6d6' }}>{x.worked}</p>
            </div>
            <div style={{ padding: '20px 22px', borderRadius: 12, background: '#121314', border: '1px solid rgba(229,229,229,0.2)' }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{c.reader.stuckTitle}</div>
              <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {x.stuck.map((st) => <li key={st.p} style={{ fontSize: 14, lineHeight: 1.55, color: '#cccccc' }}><span style={{ color: '#fff', fontWeight: 600 }}>{st.p}</span> — {st.f}</li>)}
              </ul>
            </div>
          </div>

          <div style={{ marginTop: 30, paddingTop: 22, borderTop: '1px solid rgba(229,229,229,0.16)', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
            <a href="#reader" onClick={pickG(pi)} style={{ display: 'inline-flex', flexDirection: 'column', justifyContent: 'center', minHeight: 52, padding: '8px 22px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.36)', color: '#fff', fontSize: 14, textDecoration: 'none' }}>
              <span style={{ fontSize: 11, color: 'rgba(229,229,229,0.6)' }}>{c.reader.prevLabel}</span>{G[pi].title}
            </a>
            <a href="#catalog" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 52, padding: '8px 22px', borderRadius: 999, color: '#cccccc', fontSize: 14, fontWeight: 600 }}>{c.reader.allLabel}</a>
            <a href="#reader" onClick={pickG(ni)} style={{ display: 'inline-flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', minHeight: 52, padding: '8px 22px', borderRadius: 999, background: '#0070d1', color: '#fff', fontSize: 14, textDecoration: 'none' }}>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)' }}>{c.reader.nextLabel}</span>{G[ni].title}
            </a>
          </div>
        </article>
      </section>)}

      {/* Glossary */}
      {!HID.has('glossary') && (
      <section data-wdsec="glossary" id={c.glossary.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(50px,6vw,120px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 24, alignItems: 'flex-end' }}>
          <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(32px,3.8vw,50px)', lineHeight: 1.1, maxWidth: '16ch' }}>{c.glossary.title}</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '42ch' }}>{c.glossary.lead}</p>
        </div>
        <div style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          <div role="group" aria-label={c.glossary.groupLabel} style={{ flex: '1 1 420px', display: 'flex', flexWrap: 'wrap', gap: 8, alignContent: 'flex-start' }}>
            {T.map((tm, i) => {
              const on = i === term;
              return <button key={tm.w} onClick={() => setTerm(i)} aria-pressed={on} style={{ minHeight: 44, padding: '8px 16px', borderRadius: 10, border: '1px solid ' + (on ? '#53b1ff' : 'rgba(229,229,229,0.22)'), background: on ? 'rgba(83,177,255,0.14)' : 'transparent', color: on ? '#fff' : '#cccccc', fontSize: 15, fontWeight: 500 }}>{tm.w}</button>;
            })}
          </div>
          <div className="wd-rise" style={{ flex: '1 1 420px', minWidth: 0, background: '#0d0e10', border: '1px solid rgba(83,177,255,0.45)', borderRadius: 16, padding: '28px 30px' }}>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, color: '#53b1ff' }}>{T[term].w}</div>
            <div style={{ marginTop: 10, fontWeight: 300, fontSize: 28, lineHeight: 1.25 }}>{T[term].short}</div>
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.65, color: 'rgba(255,255,255,0.75)' }}>{T[term].long}</p>
          </div>
        </div>
      </section>)}

      {/* Help band */}
      {!HID.has('helpBand') && (
      <section data-wdsec="helpBand" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(46px,6vw,110px) var(--wd-g) clamp(55px,6vw,130px)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap: 12 }}>
          {c.helpBand.map((h) => h.type === 'link' ? (
            <Link key={h.t} href={h.href} className="wd-card" style={{ display: 'block', padding: 26, borderRadius: 16, background: '#0d0e10', border: '1px solid rgba(229,229,229,0.16)', color: '#fff', textDecoration: 'none' }}>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{h.t}</div>
              <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)' }}>{h.d}</p>
              <div style={{ marginTop: 14, color: '#53b1ff', fontWeight: 600, fontSize: 15 }}>{h.cta}</div>
            </Link>
          ) : (
            <div key={h.t} style={{ padding: 26, borderRadius: 16, background: '#0d0e10', border: '1px solid rgba(229,229,229,0.16)' }}>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{h.t}</div>
              <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)' }}>{h.d}</p>
            </div>
          ))}
        </div>
      </section>)}
    </div>
  );
}
