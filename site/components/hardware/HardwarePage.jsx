'use client';

import { useState } from 'react';
import Link from 'next/link';

const RC = { 'Internet': '#f4a36b', 'Backup internet': '#f4a36b', 'Home': '#53b1ff', 'Guests': '#45c8d4', 'Smart home': '#8f97ff', 'Office': '#7fd99a' };

export default function HardwarePage({ c }) {
  const HID = new Set(c._hidden || []);
  const [on, setOn] = useState({ base: true });
  const [ports, setPorts] = useState(4);
  const S = c.sizer;

  let mn = [0, 0, 0], rc = [0, 0, 0];
  S.mods.forEach((m) => {
    if (m.id === 'base' || on[m.id]) {
      mn = [Math.max(mn[0], m.min[0]), Math.max(mn[1], m.min[1]), mn[2] + m.min[2]];
      rc = [Math.max(rc[0], m.rec[0]), Math.max(rc[1], m.rec[1]), rc[2] + m.rec[2]];
    }
  });
  const pct = (v, max) => Math.max(4, Math.min(100, Math.round(v / max * 100))) + '%';
  const size = rc[0] <= 2 && rc[1] <= 8 ? 'small' : (rc[0] <= 4 && rc[1] <= 8 ? 'medium' : 'large');
  const verdict = S.verdicts[size];
  const needRows = [
    { k: S.rowLabels.cores, min: mn[0], rec: rc[0], minW: pct(mn[0], S.maxes.cores), recW: pct(rc[0], S.maxes.cores) },
    { k: S.rowLabels.memory, min: mn[1] + ' GB', rec: rc[1] + ' GB', minW: pct(mn[1], S.maxes.memory), recW: pct(rc[1], S.maxes.memory) },
    { k: S.rowLabels.disk, min: mn[2] + ' GB', rec: rc[2] + ' GB', minW: pct(mn[2], S.maxes.disk), recW: pct(rc[2], S.maxes.disk) },
  ];
  const portRow = (c.ports.roles[String(ports)] || []).map((r, i) => ({ n: i + 1, role: r, ink: RC[r] || '#53b1ff' }));

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', fontOpticalSizing: 'auto', WebkitFontSmoothing: 'antialiased' }}>

      {/* Hero */}
      {!HID.has('hero') && (
      <section data-wdsec="hero" style={{ background: 'radial-gradient(50% 80% at 50% 0%,rgba(0,112,209,0.22),rgba(0,0,0,0) 70%)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.hero.eyebrow}</div>
          <h1 style={{ margin: '16px auto 0', fontWeight: 300, fontSize: 'clamp(38px,5vw,64px)', lineHeight: 1.05, maxWidth: '18ch' }}>{c.hero.title}</h1>
          <p style={{ margin: '18px auto 0', fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '58ch' }}>{c.hero.lead}</p>
          <div style={{ margin: '30px auto 0', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            {c.hero.facts.map((f) => (
              <span key={f.k} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 999, border: '1px solid rgba(83,177,255,0.35)', background: 'rgba(0,112,209,0.1)', fontSize: 14 }}>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: '#53b1ff' }}>{f.k}</span><span style={{ color: '#e6e6e6' }}>{f.v}</span>
              </span>
            ))}
          </div>
        </div>
      </section>)}

      {/* Ways to get a box */}
      {!HID.has('ways') && (
      <section data-wdsec="ways" id={c.ways.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0' }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>{c.ways.title}</h2>
        <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))', gap: 14 }}>
          {c.ways.items.map((w) => (
            <div key={w.t} style={{ padding: 28, borderRadius: 20, border: '1px solid ' + (w.highlight ? 'rgba(83,177,255,0.5)' : 'rgba(229,229,229,0.14)'), background: w.highlight ? 'linear-gradient(180deg,#0b1a2b,#0d0e10)' : '#0d0e10', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(83,177,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#53b1ff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={w.icon}></path></svg>
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, padding: '5px 10px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.2)', color: '#d6d6d6' }}>{w.tag}</span>
              </div>
              <h3 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 600 }}>{w.t}</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.74)' }}>{w.d}</p>
              <ul style={{ margin: '4px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14.5, color: '#e0e0e0' }}>
                {w.pts.map((t) => <li key={t} style={{ display: 'flex', gap: 10 }}><span style={{ color: '#53b1ff' }}>✓</span>{t}</li>)}
              </ul>
              <div style={{ marginTop: 'auto', paddingTop: 10, fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: '#8fcbff' }}>{w.file}</div>
            </div>
          ))}
        </div>
      </section>)}

      {/* Sizer */}
      {!HID.has('sizer') && (
      <section data-wdsec="sizer" id={S.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(40px,6vw,96px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{S.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(32px,3.8vw,50px)', lineHeight: 1.08, maxWidth: '18ch' }}>{S.title}</h2>
          </div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '46ch' }}>{S.lead}</p>
        </div>
        <div style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'stretch' }}>
          <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {S.mods.map((m) => {
              const lock = m.id === 'base', checked = lock || !!on[m.id];
              return (
                <button key={m.id} role="checkbox" aria-checked={checked} aria-disabled={lock}
                  onClick={() => { if (!lock) setOn({ ...on, [m.id]: !checked }); }}
                  style={{ textAlign: 'left', display: 'flex', gap: 14, alignItems: 'flex-start', padding: '16px 18px', borderRadius: 16, border: '1px solid ' + (checked ? 'rgba(83,177,255,0.5)' : 'rgba(229,229,229,0.14)'), background: checked ? '#0b1a2b' : '#0d0e10', color: '#fff' }}>
                  <span style={{ flex: '0 0 24px', height: 24, borderRadius: 7, border: '2px solid ' + (checked ? '#53b1ff' : 'rgba(229,229,229,0.36)'), background: checked ? '#53b1ff' : 'transparent', color: '#000', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{checked ? '✓' : ''}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 16, fontWeight: 600 }}>{m.t}</span>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: m.tag === 'Business' ? '#53b1ff' : 'rgba(229,229,229,0.55)' }}>{m.tag}</span>
                    </span>
                    <span style={{ display: 'block', marginTop: 4, fontSize: 14, lineHeight: 1.5, color: 'rgba(229,229,229,0.68)' }}>{m.d}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div style={{ flex: '1 1 420px', minWidth: 0, padding: 30, borderRadius: 22, border: '1px solid rgba(83,177,255,0.45)', background: 'radial-gradient(80% 60% at 100% 0%,rgba(0,112,209,0.2),rgba(0,0,0,0) 60%),#0b0c0e', display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.6)' }}>{S.needTitle}</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 300, lineHeight: 1.25 }}>{verdict.kind}</div>
            </div>
            {needRows.map((r) => (
              <div key={r.k}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{r.k}</span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14 }}>
                    <span style={{ color: 'rgba(229,229,229,0.6)' }}>{S.legendMin}</span> <span style={{ color: '#fff', fontWeight: 600 }}>{r.min}</span>{' '}
                    <span style={{ color: 'rgba(229,229,229,0.6)' }}>· {S.legendRec}</span> <span style={{ color: '#7fd99a', fontWeight: 600 }}>{r.rec}</span>
                  </span>
                </div>
                <div style={{ marginTop: 10, position: 'relative', height: 12, borderRadius: 999, background: 'rgba(229,229,229,0.08)', overflow: 'hidden' }}>
                  <div className="wd-bar" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: r.recW, background: 'rgba(127,217,154,0.35)', borderRadius: 999 }}></div>
                  <div className="wd-bar" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: r.minW, background: '#53b1ff', borderRadius: 999 }}></div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 12, fontSize: 13, color: 'rgba(229,229,229,0.65)', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 3, background: '#53b1ff' }}></span>{S.legendMin}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(127,217,154,0.55)' }}></span>{S.legendRec}</span>
            </div>
            <p style={{ margin: 0, padding: '16px 18px', borderRadius: 14, background: 'rgba(229,229,229,0.05)', fontSize: 15, lineHeight: 1.6, color: '#e6e6e6' }}>{verdict.say}</p>
          </div>
        </div>
      </section>)}

      {/* Checklist */}
      {!HID.has('checklist') && (
      <section data-wdsec="checklist" id={c.checklist.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(40px,6vw,96px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.checklist.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(32px,3.8vw,50px)', lineHeight: 1.08, maxWidth: '18ch' }}>{c.checklist.title}</h2>
          </div>
        </div>
        <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,calc(50% - 12px)),1fr))', gap: 12 }}>
          {c.checklist.items.map((ck, i) => (
            <div key={ck.t} style={{ padding: 24, borderRadius: 18, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <span style={{ flex: '0 0 34px', height: 34, borderRadius: '50%', border: '1.5px solid #53b1ff', color: '#53b1ff', fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{ck.t}</h3>
              </div>
              <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.74)' }}>{ck.d}</p>
              <p style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.55, color: '#8fcbff' }}>{ck.tip}</p>
            </div>
          ))}
        </div>
      </section>)}

      {/* Ports explainer */}
      {!HID.has('ports') && (
      <section data-wdsec="ports" id={c.ports.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(40px,6vw,96px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'center' }}>
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.ports.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(32px,3.8vw,50px)', lineHeight: 1.08, maxWidth: '16ch' }}>{c.ports.title}</h2>
            <p style={{ margin: '16px 0 0', fontSize: 16, lineHeight: 1.65, color: 'rgba(255,255,255,0.72)', maxWidth: '48ch' }}>{c.ports.lead}</p>
            <div role="radiogroup" aria-label={c.ports.groupLabel} style={{ marginTop: 22, display: 'inline-flex', background: '#121314', border: '1px solid rgba(229,229,229,0.2)', borderRadius: 999, padding: 4 }}>
              {c.ports.options.map((n) => {
                const sel = n === ports;
                return <button key={n} role="radio" aria-checked={sel} onClick={() => setPorts(n)} style={{ minHeight: 42, padding: '6px 20px', borderRadius: 999, border: 0, background: sel ? '#0070d1' : 'transparent', color: sel ? '#fff' : '#cccccc', fontSize: 15, fontWeight: 600 }}>{n} ports</button>;
              })}
            </div>
          </div>
          <div style={{ flex: '1 1 520px', minWidth: 0 }}>
            <div style={{ padding: 22, borderRadius: 18, background: 'linear-gradient(180deg,#1b1d21,#0f1013)', border: '1px solid rgba(229,229,229,0.16)', boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(229,229,229,0.7)' }}>{c.ports.panelTitle}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#7fd99a' }}><span className="wd-blink" style={{ width: 8, height: 8, borderRadius: '50%', background: '#7fd99a' }}></span>{c.ports.powerLabel}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(96px,1fr))', gap: 10 }}>
                {portRow.map((pr) => (
                  <div key={pr.n} style={{ padding: '12px 10px', borderRadius: 12, background: '#0a0a0b', border: '1px solid ' + pr.ink + '66', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: 'rgba(229,229,229,0.55)' }}>port {pr.n}</span>
                    <span style={{ width: 44, height: 34, borderRadius: 4, background: '#000', border: '2px solid #3a3c41', boxShadow: 'inset 0 -8px 0 #16171a', position: 'relative', display: 'block' }}>
                      <span style={{ position: 'absolute', left: 5, top: 4, width: 6, height: 4, borderRadius: 1, background: '#7fd99a' }}></span>
                      <span style={{ position: 'absolute', right: 5, top: 4, width: 6, height: 4, borderRadius: 1, background: pr.n % 2 ? '#2a2c30' : '#e0a854' }}></span>
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: pr.ink }}>{pr.role}</span>
                  </div>
                ))}
              </div>
            </div>
            <p style={{ margin: '14px 0 0', fontSize: 14, lineHeight: 1.6, color: 'rgba(229,229,229,0.65)' }}>{c.ports.foot}</p>
          </div>
        </div>
      </section>)}

      {/* Wi-Fi */}
      {!HID.has('wifi') && (
      <section data-wdsec="wifi" id={c.wifi.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(40px,6vw,96px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.wifi.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(32px,3.8vw,50px)', lineHeight: 1.08, maxWidth: '18ch' }}>{c.wifi.title}</h2>
          </div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '46ch' }}>{c.wifi.lead}</p>
        </div>
        <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <div style={{ flex: '1 1 380px', minWidth: 0, padding: 26, borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10' }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{c.wifi.goodTitle}</h3>
            <ul style={{ margin: '14px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, lineHeight: 1.5, color: '#e0e0e0' }}>
              {c.wifi.good.map((t) => <li key={t} style={{ display: 'flex', gap: 12 }}><span style={{ color: '#7fd99a' }}>✓</span>{t}</li>)}
            </ul>
            <h3 style={{ margin: '22px 0 0', fontSize: 18, fontWeight: 600 }}>{c.wifi.badTitle}</h3>
            <ul style={{ margin: '14px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, lineHeight: 1.5, color: '#e0e0e0' }}>
              {c.wifi.bad.map((t) => <li key={t} style={{ display: 'flex', gap: 12 }}><span style={{ color: '#f07178' }}>✕</span>{t}</li>)}
            </ul>
          </div>
          <div style={{ flex: '1 1 480px', minWidth: 0, borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10', overflow: 'hidden' }}>
            <div style={{ padding: '22px 26px 10px' }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{c.wifi.modelsTitle}</h3>
              <p style={{ margin: '6px 0 0', fontSize: 14, color: 'rgba(229,229,229,0.62)' }}>{c.wifi.modelsSub}</p>
            </div>
            {c.wifi.models.map((a) => (
              <div key={a.n} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', gap: 14, padding: '16px 26px', borderTop: '1px solid rgba(229,229,229,0.08)', alignItems: 'center' }}>
                <span><span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{a.n}</span><span style={{ display: 'block', marginTop: 3, fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>{a.chip}</span></span>
                <span style={{ fontSize: 14, color: '#cfe6ff' }}>{a.why}</span>
              </div>
            ))}
            <div style={{ padding: '16px 26px', borderTop: '1px solid rgba(229,229,229,0.08)', background: 'rgba(83,177,255,0.06)', fontSize: 14, lineHeight: 1.55, color: '#e6e6e6' }}>{c.wifi.adoptNote}</div>
          </div>
        </div>
      </section>)}

      {/* VM */}
      {!HID.has('vm') && (
      <section data-wdsec="vm" id={c.vm.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(40px,6vw,96px) var(--wd-g) 0' }}>
        <div style={{ padding: 34, borderRadius: 22, border: '1px solid rgba(229,229,229,0.14)', background: '#0a0b0d', display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ flex: '1 1 380px', minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.vm.eyebrow}</div>
            <h2 style={{ margin: '12px 0 0', fontWeight: 300, fontSize: 'clamp(28px,3vw,40px)', lineHeight: 1.1 }}>{c.vm.title}</h2>
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.6, color: 'rgba(229,229,229,0.72)', maxWidth: '52ch' }}>{c.vm.lead}</p>
          </div>
          <div style={{ flex: '1 1 380px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10 }}>
            {c.vm.specs.map((v) => (
              <div key={v.k} style={{ padding: 16, borderRadius: 14, background: '#121316', border: '1px solid rgba(229,229,229,0.1)' }}>
                <div style={{ fontSize: 12, color: 'rgba(229,229,229,0.6)' }}>{v.k}</div>
                <div style={{ marginTop: 4, fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 600 }}>{v.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>)}

      {/* CTA */}
      {!HID.has('cta') && (
      <section data-wdsec="cta" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(40px,6vw,96px) var(--wd-g) clamp(50px,6vw,120px)' }}>
        <div style={{ padding: '44px 36px', borderRadius: 24, border: '1px solid rgba(83,177,255,0.45)', background: 'radial-gradient(70% 90% at 0% 0%,rgba(0,112,209,0.28),rgba(0,0,0,0) 60%),#0b0c0e', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 24, alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(28px,3.2vw,44px)', lineHeight: 1.1, maxWidth: '20ch' }}>{c.cta.title}</h2>
            <p style={{ margin: '10px 0 0', fontSize: 16, color: 'rgba(229,229,229,0.72)' }}>{c.cta.lead}</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {c.cta.buttons.map((b) => (
              <Link key={b.label} href={b.href} style={b.style === 'outline'
                ? { display: 'inline-flex', alignItems: 'center', minHeight: 52, padding: '12px 28px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.36)', color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none' }
                : { display: 'inline-flex', alignItems: 'center', minHeight: 52, padding: '12px 28px', borderRadius: 999, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none' }}>{b.label}</Link>
            ))}
          </div>
        </div>
      </section>)}
    </div>
  );
}
