'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const ROLE = {
  wan: ['#f4a36b', 'rgba(232,93,4,0.14)'], lan: ['#53b1ff', 'rgba(83,177,255,0.13)'],
  guest: ['#45c8d4', 'rgba(69,200,212,0.13)'], iot: ['#8f97ff', 'rgba(143,151,255,0.13)'],
  iso: ['#b49cff', 'rgba(180,156,255,0.13)'], ha: ['#7fd99a', 'rgba(127,217,154,0.12)'],
  free: ['#a3b2c6', 'rgba(163,178,198,0.08)'],
};
const SIM_STYLE = {
  idle: { ring: 'rgba(229,229,229,0.3)', line: 'rgba(229,229,229,0.14)', halo: 'rgba(0,0,0,0)' },
  counting: { ring: '#53b1ff', line: 'rgba(83,177,255,0.55)', halo: 'rgba(0,112,209,0.22)' },
  kept: { ring: '#7fd99a', line: 'rgba(127,217,154,0.5)', halo: 'rgba(127,217,154,0.12)' },
  reverted: { ring: '#e0a854', line: 'rgba(224,168,84,0.5)', halo: 'rgba(224,168,84,0.12)' },
};
const ANG = [[20, 0], [62, 0], [140, 1], [205, 0], [250, 1], [300, 2], [335, 1], [100, 2], [170, 3], [228, 3], [280, 4], [8, 4], [118, 0], [318, 0], [190, 1]];

const btn = {
  primary: { background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 16, padding: '15px 26px', borderRadius: 999, minHeight: 50, boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', boxShadow: '0 10px 40px rgba(0,112,209,0.45)', textDecoration: 'none' },
  outline: { border: '1px solid rgba(229,229,229,0.36)', color: '#fff', fontWeight: 700, fontSize: 16, padding: '15px 26px', borderRadius: 999, minHeight: 50, boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' },
};

function WdLink({ href, style, children, ...rest }) {
  const external = /^https?:|^mailto:/.test(href);
  if (external) return <a href={href} style={style} {...rest}>{children}</a>;
  return <Link href={href} style={style} {...rest}>{children}</Link>;
}

export default function HomePage({ c, site }) {
  const HID = new Set(c._hidden || []);
  const [port, setPort] = useState(3);
  const [shot, setShot] = useState(0);
  const [purpose, setPurpose] = useState(c.intent.default || 'guest');
  const [simPhase, setSimPhase] = useState('idle');
  const [simT, setSimT] = useState(c.loop.countdownSeconds);
  const [rev, setRev] = useState(2);
  const [hist, setHist] = useState(c.loop.historySeed);
  const [cut, setCut] = useState(false);
  const [ring, setRing] = useState(0);
  const [faq, setFaq] = useState(0);
  const [plugged, setPlugged] = useState(false);
  const [appShot, setAppShot] = useState(0);
  const [appDark, setAppDark] = useState(true);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const secs = c.loop.countdownSeconds;
  function startSim() {
    clearInterval(timer.current);
    setSimPhase('counting'); setSimT(secs);
    timer.current = setInterval(() => {
      setSimT((t) => {
        if (t <= 1) { endSim(false); return 0; }
        return t - 1;
      });
    }, 1000);
  }
  function endSim(kept) {
    clearInterval(timer.current); timer.current = null;
    const add = kept
      ? [{ rev, msg: c.loop.changeMsg, tag: 'confirmed', kind: 'ok' }]
      : [{ rev, msg: c.loop.changeMsg, tag: 'not confirmed', kind: 'warn' }, { rev: rev + 1, msg: 'Change #' + rev + ' undone automatically', tag: 'auto-undo', kind: 'warn' }];
    setSimPhase(kept ? 'kept' : 'reverted'); setSimT(0);
    setRev(rev + (kept ? 1 : 2));
    setHist([...add].reverse().concat(hist).slice(0, 5));
  }

  const H = c.hero, P = H.ports[port];
  const curShot = c.console.shots[shot];
  const purposes = Object.fromEntries(c.intent.purposes.map((p) => [p.key, p]));
  const I = purposes[purpose] || c.intent.purposes[0];
  const SM = { ...SIM_STYLE[simPhase], ...(c.loop.phases[simPhase] || {}) };
  if (simPhase === 'counting') { SM.big = String(simT); SM.offset = Math.round(691 * (1 - simT / secs)); }
  else SM.offset = 0;
  const theme = appDark ? 'dark' : 'light';
  const AT = c.app.tabs, nA = AT.length;
  const phoneSrc = (i) => c.app.images[theme][AT[i].key];

  const topo = {
    fColor: cut ? '#f07178' : '#f4a36b', fDash: cut ? '6 6' : 'none',
    lColor: cut ? '#f4a36b' : 'rgba(244,163,107,0.45)', lDash: cut ? 'none' : '6 6',
  };
  const ctaS = plugged ? c.plug.on : c.plug.off;
  const cta = {
    x: plugged ? '0px' : '-190px', dur: plugged ? '1.1s' : '.7s', ease: plugged ? 'cubic-bezier(.25,.9,.3,1.12)' : 'cubic-bezier(.6,0,.4,1)',
    dataOp: plugged ? 1 : 0, dataDelay: plugged ? '1.1s' : '0s', ledDelay: plugged ? '1s' : '0s', glowOp: plugged ? 1 : 0,
    ink: plugged ? '#7fd99a' : '#53b1ff', led1: plugged ? '#7fd99a' : '#2a2c30', led2: plugged ? '#e0a854' : '#2a2c30',
    line: plugged ? 'rgba(127,217,154,0.5)' : 'rgba(83,177,255,0.35)', halo: plugged ? 'rgba(127,217,154,0.16)' : 'rgba(0,112,209,0.22)',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', fontOpticalSizing: 'auto', WebkitFontSmoothing: 'antialiased', overflowX: 'hidden' }}>

      {/* ═══ HERO ═══ */}
      {!HID.has('hero') && (
      <section data-wdsec="hero" id="top" style={{ position: 'relative', background: 'radial-gradient(60% 55% at 70% 18%,rgba(0,112,209,0.32),rgba(0,0,0,0) 70%),linear-gradient(rgba(255,255,255,0.035) 1px,transparent 1px) 0 0/64px 64px,linear-gradient(90deg,rgba(255,255,255,0.035) 1px,transparent 1px) 0 0/64px 64px,#000' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(37px,6vw,88px) var(--wd-g) clamp(40px,6vw,96px)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 64px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ flex: '1 1 620px', minWidth: 0 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '7px 14px 7px 10px', borderRadius: 999, border: '1px solid rgba(83,177,255,0.35)', background: 'rgba(0,112,209,0.12)', fontSize: 13, color: '#cfe6ff' }}>
                <span className="wd-blink" style={{ width: 8, height: 8, borderRadius: '50%', background: '#7fd99a', boxShadow: '0 0 10px #7fd99a' }}></span>
                {H.badge}
              </div>
              <h1 style={{ margin: '24px 0 0', fontWeight: 300, fontSize: 'clamp(46px,6.6vw,96px)', lineHeight: 1, letterSpacing: '-1.5px', maxWidth: '13ch' }}>
                {H.titleA} <span style={{ color: '#53b1ff' }}>{H.titleB}</span>
              </h1>
            </div>
            <div style={{ flex: '0 1 420px', minWidth: 280, paddingBottom: 8 }}>
              <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.75)' }}>{H.lead}</p>
              <div style={{ marginTop: 26, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {H.ctas.map((b) => <WdLink key={b.label} href={b.href} style={btn[b.style] || btn.primary}>{b.label}</WdLink>)}
              </div>
              <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: '6px 20px', fontSize: 13.5, color: 'rgba(229,229,229,0.65)' }}>
                {H.ticks.map((t) => <span key={t}>✓ {t}</span>)}
              </div>
            </div>
          </div>

          {/* The gateway */}
          <div className="wd-rack" style={{ marginTop: 'clamp(30px,6vw,72px)', paddingBottom: 4 }}>
            <div className="wd-rack-in" style={{ width: 980 }}>
              <div role="group" aria-label={H.panel.ariaLabel} style={{ position: 'relative', aspectRatio: '1000/112', borderRadius: 10, overflow: 'hidden', background: 'linear-gradient(180deg,#34373d 0%,#1d1f23 18%,#141518 55%,#0c0d0f 100%)', border: '1px solid rgba(255,255,255,0.14)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22),0 50px 140px rgba(0,112,209,0.28),0 20px 40px rgba(0,0,0,0.6)', display: 'grid', gridTemplateColumns: '3fr 17fr 10fr repeat(8,7.5fr) 7fr 3fr', alignItems: 'center' }}>
                <div className="wd-sweep" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '30%', background: 'linear-gradient(100deg,transparent,rgba(255,255,255,0.06),transparent)', pointerEvents: 'none' }}></div>
                <div aria-hidden="true" style={{ height: '100%', borderRight: '1px solid rgba(0,0,0,0.6)', background: 'linear-gradient(90deg,#2b2d32,#1a1b1e)', display: 'flex', flexDirection: 'column', justifyContent: 'space-around', alignItems: 'center' }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#9a9da3,#3a3c40 60%,#111 100%)' }}></span>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#9a9da3,#3a3c40 60%,#111 100%)' }}></span>
                </div>
                <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={site.brand.logo} alt="" aria-hidden="true" style={{ width: 26, height: 26 }} />
                    <span style={{ fontWeight: 300, fontSize: 20, letterSpacing: '0.5px' }}>{site.brand.name}</span>
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: '0.12em', color: 'rgba(229,229,229,0.55)' }}>{H.panel.model}</div>
                  <div style={{ display: 'flex', gap: 14, fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: 'rgba(229,229,229,0.55)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: '#7fd99a', boxShadow: '0 0 8px #7fd99a' }}></span>PWR</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span className="wd-blink" style={{ width: 6, height: 6, borderRadius: '50%', background: '#53b1ff', boxShadow: '0 0 8px #53b1ff', animationDuration: '2.2s' }}></span>SYS</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span className="wd-blink" style={{ width: 6, height: 6, borderRadius: '50%', background: '#e0a854', boxShadow: '0 0 8px #e0a854', animationDuration: '.7s' }}></span>WAN</span>
                  </div>
                </div>
                <div aria-hidden="true" style={{ height: '62%', margin: '0 10px', borderRadius: 6, background: 'radial-gradient(circle,#000 1.7px,transparent 2.3px) 0 0/9px 9px,#17181b' }}></div>
                {H.ports.map((p, i) => {
                  const on = i === port, col = ROLE[p.kind][0];
                  return (
                    <button key={p.iface} onClick={() => setPort(i)} aria-pressed={on} aria-label={'Port ' + (i + 1) + ': ' + p.role}
                      style={{ height: '100%', background: on ? 'linear-gradient(180deg,rgba(83,177,255,0.16),rgba(83,177,255,0.02))' : 'transparent', border: 0, borderLeft: '1px solid rgba(255,255,255,0.04)', padding: 0, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: on ? '#fff' : 'rgba(229,229,229,0.45)' }}>{i + 1}</span>
                      <span style={{ position: 'relative', width: 54, height: 44, borderRadius: 4, background: 'linear-gradient(180deg,#4a4d53,#26282c)', padding: 3, boxSizing: 'border-box', boxShadow: '0 0 0 1px ' + (on ? col : 'rgba(0,0,0,0.7)') + ',0 0 22px ' + (on ? col : 'transparent') }}>
                        <span style={{ position: 'absolute', left: 5, top: 4, width: 7, height: 4, borderRadius: 1, background: p.link ? '#7fd99a' : '#2a2c30', boxShadow: '0 0 8px ' + (p.link ? '#7fd99a' : '#2a2c30') }}></span>
                        <span className={p.act ? 'wd-blink' : ''} style={{ position: 'absolute', right: 5, top: 4, width: 7, height: 4, borderRadius: 1, background: p.act ? '#e0a854' : '#2a2c30', boxShadow: '0 0 8px ' + (p.act ? '#e0a854' : '#2a2c30') }}></span>
                        <span style={{ display: 'flex', width: '100%', height: '100%', background: '#050506', clipPath: 'polygon(0 18%,100% 18%,100% 76%,70% 76%,70% 100%,30% 100%,30% 76%,0 76%)', gap: 2, justifyContent: 'center', paddingTop: 10, boxSizing: 'border-box' }}>
                          {Array.from({ length: 8 }).map((_, k) => <span key={k} style={{ width: 2, height: 7, background: '#c9a24a' }}></span>)}
                        </span>
                      </span>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: 'rgba(229,229,229,0.5)' }}>{p.iface}</span>
                    </button>
                  );
                })}
                <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                  <span style={{ width: 58, height: 18, borderRadius: 2, background: 'linear-gradient(180deg,#5a5d63,#2a2c30)', boxShadow: 'inset 0 0 0 4px #0a0a0b' }}></span>
                  <span style={{ width: 58, height: 18, borderRadius: 2, background: 'linear-gradient(180deg,#5a5d63,#2a2c30)', boxShadow: 'inset 0 0 0 4px #0a0a0b' }}></span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: 'rgba(229,229,229,0.5)' }}>{H.panel.sfpLabel}</span>
                </div>
                <div aria-hidden="true" style={{ height: '100%', borderLeft: '1px solid rgba(0,0,0,0.6)', background: 'linear-gradient(270deg,#2b2d32,#1a1b1e)', display: 'flex', flexDirection: 'column', justifyContent: 'space-around', alignItems: 'center' }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#9a9da3,#3a3c40 60%,#111 100%)' }}></span>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#9a9da3,#3a3c40 60%,#111 100%)' }}></span>
                </div>
              </div>
              <svg viewBox="0 0 1000 170" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 170, marginTop: -2 }} aria-hidden="true">
                {H.ports.map((p, i) => {
                  const x = 337.5 + 75 * i, dx = 62.5 + 125 * i, on = i === port, col = ROLE[p.kind][0];
                  const d = p.kind === 'wan' ? `M ${dx} 170 C ${dx} 70, ${x} 90, ${x} 0` : `M ${x} 0 C ${x} 90, ${dx} 70, ${dx} 170`;
                  return (
                    <g key={p.iface}>
                      <path d={d} fill="none" style={{ stroke: col, strokeWidth: 7, strokeOpacity: p.link ? (on ? 0.4 : 0.15) : 0.05, strokeLinecap: 'round' }}></path>
                      <path d={d} fill="none" style={{ stroke: col, strokeWidth: 1.5, strokeOpacity: p.link ? (on ? 1 : 0.55) : 0.2 }}></path>
                      <path className="wd-pk" d={d} fill="none" style={{ stroke: '#ffffff', strokeWidth: 4, strokeLinecap: 'round', animationDuration: p.speed, animationDelay: (-0.37 * i) + 's', opacity: p.act ? 1 : 0 }}></path>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          <div style={{ marginTop: 10, maxWidth: 980, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(108px,100%),1fr))', gap: 8 }}>
            {H.ports.map((p, i) => {
              const on = i === port, col = ROLE[p.kind][0], tint = ROLE[p.kind][1];
              return (
                <button key={p.iface} onClick={() => setPort(i)}
                  style={{ minHeight: 40, borderRadius: 999, border: '1px solid ' + (on ? col : 'rgba(255,255,255,0.1)'), background: on ? tint : 'rgba(255,255,255,0.03)', color: on ? '#fff' : col, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', padding: '0 8px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.role}
                </button>
              );
            })}
          </div>
          <div style={{ marginTop: 20, padding: '22px 26px', borderRadius: 16, background: '#0d0e10', border: '1px solid rgba(229,229,229,0.16)', display: 'flex', flexWrap: 'wrap', gap: '16px 48px', alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 380px', minWidth: 0 }}>
              <div style={{ fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>Port {port + 1} · {P.iface} · {P.state}</div>
              <div style={{ marginTop: 6, fontWeight: 300, fontSize: 28 }}>{P.role}</div>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.75)' }}>{P.says}</p>
            </div>
            <div style={{ flex: '1 1 320px', minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.55)' }}>{H.panel.autoTitle}</div>
              <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {P.derived.map((t) => <span key={t} style={{ fontSize: 13, padding: '7px 12px', borderRadius: 8, border: '1px solid rgba(229,229,229,0.2)', color: '#ddd' }}>{t}</span>)}
              </div>
            </div>
          </div>
        </div>
      </section>)}

      {/* ═══ BENEFITS ═══ */}
      {!HID.has('benefits') && (
      <section data-wdsec="benefits" style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(46px,6vw,110px) var(--wd-g) 0' }}>
        <h2 style={{ margin: 0, fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '20ch' }}>{c.benefits.title}</h2>
        <div style={{ marginTop: 'clamp(24px,6vw,44px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(260px,calc(50% - 12px)),1fr))', gap: 'clamp(8px,2.5vw,14px)' }}>
          {c.benefits.items.map((b) => (
            <div key={b.t} style={{ padding: 'clamp(16px,4.5vw,28px) clamp(14px,4vw,26px)', borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: 'linear-gradient(180deg,#101114,#0a0b0c)' }}>
              <div style={{ width: 'clamp(40px,10vw,52px)', height: 'clamp(40px,10vw,52px)', borderRadius: 14, background: 'rgba(83,177,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#53b1ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: '55%', height: '55%' }}><path d={b.icon}></path></svg>
              </div>
              <h3 style={{ margin: 'clamp(12px,3vw,20px) 0 0', fontSize: 'clamp(16px,4.2vw,21px)', fontWeight: 600, lineHeight: 1.3 }}>{b.t}</h3>
              <p style={{ margin: '8px 0 0', fontSize: 'clamp(13px,3.6vw,15px)', lineHeight: 1.6, color: 'rgba(229,229,229,0.7)' }}>{b.d}</p>
            </div>
          ))}
        </div>
      </section>)}

      {/* ═══ REAL CONSOLE ═══ */}
      {!HID.has('console') && (
      <section data-wdsec="console" id={c.console.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(55px,6vw,130px) var(--wd-g) 0' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.console.eyebrow}</div>
          <h2 style={{ margin: '14px auto 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '18ch' }}>{c.console.title}</h2>
          <p style={{ margin: '16px auto 0', fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '56ch' }}>{c.console.lead}</p>
        </div>
        <div role="tablist" aria-label={c.console.tablistLabel} style={{ margin: '36px auto 0', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
          {c.console.shots.map((g, i) => {
            const on = i === shot;
            return (
              <button key={g.label} role="tab" aria-selected={on} onClick={() => setShot(i)}
                style={{ minHeight: 44, padding: '10px 20px', borderRadius: 999, border: '1px solid ' + (on ? '#53b1ff' : 'rgba(229,229,229,0.22)'), background: on ? 'rgba(83,177,255,0.14)' : 'transparent', color: on ? '#fff' : '#cccccc', fontSize: 15, fontWeight: 600 }}>
                {g.label}
              </button>
            );
          })}
        </div>
        <figure style={{ margin: '24px 0 0' }}>
          <div style={{ border: '1px solid rgba(229,229,229,0.24)', borderRadius: 16, overflow: 'hidden', background: '#000', boxShadow: '0 40px 120px rgba(0,112,209,0.22)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 16px', borderBottom: '1px solid rgba(229,229,229,0.16)', background: '#0b0c0d' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(229,229,229,0.22)' }}></span><span style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(229,229,229,0.22)' }}></span><span style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(229,229,229,0.22)' }}></span>
              <span style={{ marginLeft: 14, padding: '4px 14px', borderRadius: 999, background: 'rgba(255,255,255,0.05)', fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: 'rgba(229,229,229,0.65)' }}>{c.console.urlBase}{curShot.route}</span>
            </div>
            <div style={{ aspectRatio: '16/9.6', background: '#000' }}>
              <img src={curShot.img} alt={curShot.alt} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
            </div>
          </div>
          <figcaption style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, fontSize: 15, lineHeight: 1.55, color: 'rgba(255,255,255,0.75)' }}>
            <span><b style={{ color: '#fff' }}>{curShot.label}.</b> {curShot.caption}</span>
            <Link href={c.console.moreHref} style={{ fontWeight: 600 }}>{c.console.moreLabel}</Link>
          </figcaption>
        </figure>
      </section>)}

      {/* ═══ HOW IT WORKS ═══ */}
      {!HID.has('how') && (
      <section data-wdsec="how" id={c.how.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.how.eyebrow}</div>
          <h2 style={{ margin: '14px auto 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '18ch' }}>{c.how.title}</h2>
        </div>
        <div style={{ marginTop: 44, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,calc(50% - 12px)),1fr))', gap: 14 }}>
          {c.how.steps.map((s) => (
            <WdLink key={s.num} href={s.href} className="wd-card" style={{ display: 'block', padding: 28, borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10', color: '#fff', textDecoration: 'none' }}>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{s.num}</div>
              <h3 style={{ margin: '14px 0 0', fontSize: 22, fontWeight: 600 }}>{s.title}</h3>
              <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.7)' }}>{s.text}</p>
              <div style={{ marginTop: 16, fontSize: 14, fontWeight: 600, color: '#53b1ff' }}>{s.cta}</div>
            </WdLink>
          ))}
        </div>
      </section>)}

      {/* step 2 demo: intent */}
      {!HID.has('intent') && (
      <section data-wdsec="intent" id={c.intent.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(46px,6vw,110px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{c.intent.step}</div>
            <h2 style={{ margin: '10px 0 0', fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)', lineHeight: 1.1, maxWidth: '20ch' }}>{c.intent.title}</h2>
          </div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '42ch' }}>{c.intent.lead}</p>
        </div>
        <div role="radiogroup" aria-label={c.intent.groupLabel} style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,calc(50% - 12px)),1fr))', gap: 12 }}>
          {c.intent.purposes.map((pu) => {
            const on = pu.key === purpose;
            return (
              <button key={pu.key} role="radio" aria-checked={on} onClick={() => setPurpose(pu.key)}
                style={{ textAlign: 'left', minHeight: 84, padding: '16px 20px', borderRadius: 16, border: '1.5px solid ' + (on ? '#53b1ff' : 'rgba(229,229,229,0.16)'), background: on ? '#0b1a2b' : '#0d0e10', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>
                <span style={{ fontSize: 17, fontWeight: 600 }}>{pu.label}</span><span style={{ fontSize: 14, color: 'rgba(229,229,229,0.65)' }}>{pu.hint}</span>
              </button>
            );
          })}
        </div>
        <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))', gap: 14 }}>
          <div style={{ background: '#0d0e10', border: '1px solid rgba(229,229,229,0.14)', borderRadius: 18, padding: 26 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{c.intent.chooseTitle}</div>
            <div style={{ marginTop: 14, fontWeight: 300, fontSize: 30 }}>{I.name}</div>
            <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.75)' }}>{I.plain}</p>
            <pre style={{ marginTop: 18, padding: 16, borderRadius: 12, background: '#000', border: '1px solid rgba(229,229,229,0.12)', fontSize: 13, lineHeight: 1.75, color: '#bbbbbb', whiteSpace: 'pre-wrap' }}>
{`"purpose": "${I.key}",
"vlan": ${I.vlan},
"subnet": "${I.subnet}"`}
            </pre>
          </div>
          <div style={{ background: '#0d0e10', border: '1px solid rgba(229,229,229,0.14)', borderRadius: 18, padding: 26 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{c.intent.derivedTitle}</div>
            <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
              {I.rows.map((r) => (
                <li key={r.k} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderTop: '1px solid rgba(229,229,229,0.1)', fontSize: 15 }}>
                  <span style={{ color: '#d6d6d6' }}>{r.k}</span><span style={{ fontWeight: 600, color: r.good ? '#7fd99a' : '#f07178', textAlign: 'right' }}>{r.v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>)}

      {/* step 3 demo: safe changes */}
      {!HID.has('loop') && (
      <section data-wdsec="loop" id={c.loop.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(46px,6vw,110px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: '#53b1ff' }}>{c.loop.step}</div>
            <h2 style={{ margin: '10px 0 0', fontWeight: 300, fontSize: 'clamp(30px,3.4vw,44px)', lineHeight: 1.1, maxWidth: '20ch' }}>{c.loop.title}</h2>
          </div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '42ch' }}>{c.loop.lead}</p>
        </div>
        <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'stretch' }}>
          <div style={{ flex: '1 1 380px', borderRadius: 20, border: '1px solid ' + SM.line, background: 'radial-gradient(70% 70% at 50% 40%,' + SM.halo + ',rgba(0,0,0,0) 70%),#0a0b0c', padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, transition: 'border-color .3s' }}>
            <div style={{ position: 'relative', width: 220, height: 220 }}>
              <svg viewBox="0 0 260 260" style={{ width: 220, height: 220 }} aria-hidden="true">
                <circle cx="130" cy="130" r="110" style={{ fill: 'none', stroke: 'rgba(229,229,229,0.1)', strokeWidth: 12 }}></circle>
                <circle cx="130" cy="130" r="110" transform="rotate(-90 130 130)" style={{ fill: 'none', stroke: SM.ring, strokeWidth: 12, strokeLinecap: 'round', strokeDasharray: 691, strokeDashoffset: SM.offset, transition: 'stroke-dashoffset 1s linear,stroke .3s' }}></circle>
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontWeight: 300, fontSize: 60, lineHeight: 1 }}>{SM.big}</span>
                <span style={{ marginTop: 6, fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>{SM.small}</span>
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 19, fontWeight: 600 }}>{SM.title}</div>
              <div style={{ marginTop: 6, fontSize: 15, lineHeight: 1.55, color: 'rgba(255,255,255,0.75)', maxWidth: '38ch' }}>{SM.text}</div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {simPhase !== 'counting' && (
                <button onClick={startSim} style={{ minHeight: 50, padding: '12px 26px', borderRadius: 999, border: 0, background: '#0070d1', color: '#fff', fontSize: 15, fontWeight: 700 }}>{SM.applyLabel}</button>
              )}
              {simPhase === 'counting' && (
                <>
                  <button onClick={() => endSim(true)} style={{ minHeight: 50, padding: '12px 26px', borderRadius: 999, border: 0, background: '#0070d1', color: '#fff', fontSize: 15, fontWeight: 700 }}>{c.loop.confirmLabel}</button>
                  <button onClick={() => endSim(false)} style={{ minHeight: 50, padding: '12px 22px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.36)', background: 'transparent', color: '#fff', fontSize: 15, fontWeight: 700 }}>{c.loop.lockoutLabel}</button>
                </>
              )}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(229,229,229,0.55)' }}>{c.loop.demoNote}</div>
          </div>
          <div style={{ flex: '1 1 380px', borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10', padding: '24px 26px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 600 }}><span>{c.loop.historyTitle}</span><span style={{ fontWeight: 400, fontSize: 13, color: 'rgba(229,229,229,0.55)' }}>{c.loop.historySub}</span></div>
            <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
              {hist.map((h, i) => (
                <li key={i} style={{ display: 'flex', gap: 14, alignItems: 'baseline', padding: '13px 0', borderTop: '1px solid rgba(229,229,229,0.1)', fontSize: 15 }}>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", color: h.kind === 'ok' ? '#7fd99a' : '#e0a854', flex: '0 0 44px' }}>#{h.rev}</span>
                  <span style={{ flex: 1, color: '#e6e6e6' }}>{h.msg}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: h.kind === 'ok' ? '#7fd99a' : '#e0a854' }}>{h.tag}</span>
                </li>
              ))}
            </ul>
            <p style={{ margin: '16px 0 0', fontSize: 14, lineHeight: 1.6, color: 'rgba(229,229,229,0.6)' }}>{c.loop.historyFoot}</p>
          </div>
        </div>
      </section>)}

      {/* ═══ STAY ONLINE ═══ */}
      {!HID.has('online') && (
      <section data-wdsec="online" id={c.online.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'center' }}>
          <div style={{ flex: '1 1 360px', minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.online.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06 }}>{c.online.title}</h2>
            <p style={{ margin: '18px 0 0', fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.75)' }}>{c.online.lead}</p>
            <div style={{ marginTop: 26, padding: 22, borderRadius: 18, background: cut ? 'rgba(224,168,84,0.06)' : 'rgba(127,217,154,0.05)', border: '1px solid ' + (cut ? 'rgba(224,168,84,0.45)' : 'rgba(127,217,154,0.35)'), transition: 'all .3s' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="wd-blink" style={{ width: 12, height: 12, borderRadius: '50%', background: cut ? '#e0a854' : '#7fd99a', boxShadow: '0 0 14px ' + (cut ? '#e0a854' : '#7fd99a'), animationDuration: cut ? '.6s' : '2.4s' }}></span>
                <span style={{ fontWeight: 300, fontSize: 30 }}>{cut ? c.online.cut.verdict : c.online.ok.verdict}</span>
              </div>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.75)' }}>{cut ? c.online.cut.text : c.online.ok.text}</p>
              <button onClick={() => setCut(!cut)} style={{ marginTop: 16, minHeight: 48, padding: '12px 24px', borderRadius: 999, border: cut ? '1px solid rgba(229,229,229,0.36)' : 0, background: cut ? 'transparent' : '#0070d1', color: '#fff', fontSize: 15, fontWeight: 700 }}>
                {cut ? c.online.cut.btn : c.online.ok.btn}
              </button>
            </div>
          </div>
          <div style={{ flex: '1.4 1 520px', minWidth: 0, position: 'relative', borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: 'radial-gradient(60% 60% at 50% 45%,rgba(0,112,209,0.12),rgba(0,0,0,0) 70%),#0a0b0c', padding: '14px 14px 34px' }}>
            <div style={{ position: 'relative', aspectRatio: '1000/520' }}>
              <svg viewBox="0 0 1000 520" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
                <ellipse className="wd-glow" cx="500" cy="60" rx="150" ry="40" style={{ fill: 'rgba(83,177,255,0.06)', stroke: 'rgba(83,177,255,0.35)', strokeWidth: 1.2 }}></ellipse>
                <path d="M 400 90 C 380 160 430 190 450 236" fill="none" style={{ stroke: topo.fColor, strokeWidth: 6, strokeOpacity: 0.25, strokeLinecap: 'round' }}></path>
                <path d="M 400 90 C 380 160 430 190 450 236" fill="none" style={{ stroke: topo.fColor, strokeWidth: 1.6, strokeDasharray: topo.fDash }}></path>
                {!cut && <path className="wd-pk" d="M 400 90 C 380 160 430 190 450 236" fill="none" style={{ stroke: '#fff', strokeWidth: 4, strokeLinecap: 'round', animationDuration: '1.4s' }}></path>}
                {cut && <circle className="wd-pulse" cx="402" cy="160" r="12" style={{ fill: 'none', stroke: '#f07178', strokeWidth: 2 }}></circle>}
                <path d="M 600 90 C 620 160 570 190 550 236" fill="none" style={{ stroke: topo.lColor, strokeWidth: 6, strokeOpacity: 0.25, strokeLinecap: 'round' }}></path>
                <path d="M 600 90 C 620 160 570 190 550 236" fill="none" style={{ stroke: topo.lColor, strokeWidth: 1.6, strokeDasharray: topo.lDash }}></path>
                {cut && <path className="wd-pk" d="M 600 90 C 620 160 570 190 550 236" fill="none" style={{ stroke: '#fff', strokeWidth: 4, strokeLinecap: 'round', animationDuration: '1.4s' }}></path>}
                <rect x="390" y="236" width="220" height="62" rx="10" style={{ fill: '#121316', stroke: '#53b1ff', strokeWidth: 1.6 }}></rect>
                <path d="M 500 298 L 500 356" fill="none" style={{ stroke: 'rgba(229,229,229,0.35)', strokeWidth: 2 }}></path>
                <path className="wd-pk" d="M 500 298 L 500 356" fill="none" style={{ stroke: '#53b1ff', strokeWidth: 4, strokeLinecap: 'round', animationDuration: '.9s' }}></path>
                <rect x="420" y="356" width="160" height="44" rx="8" style={{ fill: '#121316', stroke: 'rgba(229,229,229,0.35)', strokeWidth: 1.2 }}></rect>
                <path d="M 500 400 C 500 430, 220 420, 220 450" fill="none" style={{ stroke: 'rgba(229,229,229,0.3)', strokeWidth: 1.6 }}></path>
                <path className="wd-pk" d="M 500 400 C 500 430, 220 420, 220 450" fill="none" style={{ stroke: '#53b1ff', strokeWidth: 4, strokeLinecap: 'round', animationDuration: '1.3s' }}></path>
                <path d="M 500 400 L 500 450" fill="none" style={{ stroke: 'rgba(229,229,229,0.3)', strokeWidth: 1.6 }}></path>
                <path className="wd-pk" d="M 500 400 L 500 450" fill="none" style={{ stroke: '#53b1ff', strokeWidth: 4, strokeLinecap: 'round', animationDuration: '1.8s' }}></path>
                <path d="M 500 400 C 500 430, 780 420, 780 450" fill="none" style={{ stroke: 'rgba(229,229,229,0.3)', strokeWidth: 1.6 }}></path>
                <path className="wd-pk" d="M 500 400 C 500 430, 780 420, 780 450" fill="none" style={{ stroke: '#53b1ff', strokeWidth: 4, strokeLinecap: 'round', animationDuration: '2.6s' }}></path>
                {[220, 500, 780].map((cx, i) => (
                  <g key={cx}>
                    <circle className="wd-pulse" cx={cx} cy="472" r="22" style={{ fill: 'none', stroke: '#53b1ff', strokeWidth: 1.2, animationDelay: (-0.7 * i) + 's' }}></circle>
                    <circle cx={cx} cy="472" r="22" style={{ fill: '#121316', stroke: '#53b1ff', strokeWidth: 1.6 }}></circle>
                  </g>
                ))}
              </svg>
              <div className="wd-topo-lbl" style={{ position: 'absolute', left: '50%', top: '11.5%', transform: 'translate(-50%,-50%)', fontSize: 15, fontWeight: 600 }}>{c.online.labels.internet}</div>
              <div className="wd-topo-lbl wd-topo-side" style={{ position: 'absolute', left: '30%', top: '31%', transform: 'translate(-100%,-50%)', textAlign: 'right', fontSize: 12.5, lineHeight: 1.4, color: cut ? '#f07178' : '#f4a36b', whiteSpace: 'nowrap' }}>{c.online.labels.main}<br />{cut ? c.online.cut.mainState : c.online.ok.mainState}</div>
              <div className="wd-topo-lbl wd-topo-side" style={{ position: 'absolute', left: '70%', top: '31%', transform: 'translate(0,-50%)', fontSize: 12.5, lineHeight: 1.4, color: cut ? '#f4a36b' : 'rgba(229,229,229,0.6)', whiteSpace: 'nowrap' }}>{c.online.labels.backup}<br />{cut ? c.online.cut.backupState : c.online.ok.backupState}</div>
              <div className="wd-topo-lbl" style={{ position: 'absolute', left: '50%', top: '51.3%', transform: 'translate(-50%,-50%)', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.online.labels.gateway}</div>
              <div className="wd-topo-lbl" style={{ position: 'absolute', left: '50%', top: '72.7%', transform: 'translate(-50%,-50%)', fontSize: 13, color: '#ddd', whiteSpace: 'nowrap' }}>{c.online.labels.switch}</div>
              {c.online.labels.aps.map((ap, i) => (
                <div key={ap} className="wd-topo-lbl" style={{ position: 'absolute', left: ['22%', '50%', '78%'][i], top: '100%', transform: 'translate(-50%,0)', fontSize: 13, color: '#ddd', whiteSpace: 'nowrap' }}>{ap}</div>
              ))}
            </div>
          </div>
        </div>
      </section>)}

      {/* ═══ SAFER BY DEFAULT ═══ */}
      {!HID.has('security') && (
      <section data-wdsec="security" id={c.security.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.security.eyebrow}</div>
          <h2 style={{ margin: '14px auto 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '18ch' }}>{c.security.title}</h2>
          <p style={{ margin: '16px auto 0', fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '56ch' }}>{c.security.lead}</p>
        </div>
        <div style={{ marginTop: 44, display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'center' }}>
          <div style={{ flex: '1 1 440px', minWidth: 0, maxWidth: 560, margin: '0 auto', position: 'relative' }}>
            <svg viewBox="0 0 800 800" style={{ display: 'block', width: '100%', height: 'auto' }} aria-hidden="true">
              {c.security.rings.map((rg, i) => {
                const on = i === ring;
                return (
                  <g key={rg.title}>
                    <circle cx="400" cy="400" r={rg.r} style={{ fill: on ? rg.c + '12' : 'none', stroke: rg.c, strokeWidth: on ? 3 : 1.2, strokeOpacity: on ? 1 : 0.4, transition: 'all .3s' }}></circle>
                    <circle className="wd-spin" cx="400" cy="400" r={rg.r} style={{ fill: 'none', stroke: rg.c, strokeWidth: 3, strokeDasharray: '2 34', strokeOpacity: on ? 1 : 0.4, animationDuration: (90 - i * 12) + 's' }}></circle>
                  </g>
                );
              })}
              {ANG.map(([deg, ri], k) => {
                const rr = c.security.rings[ri];
                return (
                  <g key={k} transform={'rotate(' + deg + ' 400 400)'}>
                    <path className="wd-pk" d={'M 400 12 L 400 ' + (400 - rr.r - 10)} fill="none" style={{ stroke: rr.c, strokeWidth: 10, strokeLinecap: 'round', animationDuration: (2.4 + (k % 4) * 0.5).toFixed(1) + 's', animationDelay: (-k * 0.61).toFixed(2) + 's', opacity: ring === ri ? 1 : 0.45 }}></path>
                  </g>
                );
              })}
              <circle cx="400" cy="400" r="46" style={{ fill: '#0b1a2b', stroke: '#53b1ff', strokeWidth: 1.5 }}></circle>
            </svg>
            <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', fontSize: 13, fontWeight: 600, lineHeight: 1.3 }} dangerouslySetInnerHTML={{ __html: c.security.centerLabel.replace(' ', '<br>') }}></div>
          </div>
          <div style={{ flex: '1 1 400px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {c.security.rings.map((rb, i) => {
              const on = i === ring;
              return (
                <button key={rb.title} onClick={() => setRing(i)} aria-pressed={on}
                  style={{ textAlign: 'left', padding: '16px 20px', borderRadius: 16, border: '1px solid ' + (on ? rb.c : 'rgba(229,229,229,0.14)'), background: on ? '#121316' : '#0d0e10', color: '#fff', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <span style={{ flex: '0 0 30px', height: 30, borderRadius: '50%', border: '1.5px solid ' + rb.c, color: rb.c, fontFamily: "'JetBrains Mono',monospace", fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>{rb.title}</span>
                    <span style={{ display: 'block', marginTop: 4, fontSize: 14.5, lineHeight: 1.55, color: 'rgba(229,229,229,0.72)' }}>{rb.stops}</span>
                    {on && <span style={{ display: 'block', marginTop: 10, fontSize: 14, lineHeight: 1.6, color: '#cfcfcf' }}>{rb.detail} <span style={{ color: '#53b1ff' }}>{rb.where}</span></span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>)}

      {/* ═══ WHO IT'S FOR ═══ */}
      {!HID.has('audiences') && (
      <section data-wdsec="audiences" id={c.audiences.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.audiences.eyebrow}</div>
          <h2 style={{ margin: '14px auto 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '18ch' }}>{c.audiences.title}</h2>
        </div>
        <div style={{ marginTop: 44, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))', gap: 14 }}>
          {c.audiences.items.map((au) => (
            <div key={au.t} style={{ padding: '30px 28px', borderRadius: 20, border: '1px solid ' + (au.highlight ? 'rgba(83,177,255,0.45)' : 'rgba(229,229,229,0.14)'), background: au.highlight ? 'linear-gradient(180deg,#0b1a2b,#0d0e10)' : '#0d0e10' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#53b1ff' }}>{au.tag}</div>
              <h3 style={{ margin: '10px 0 0', fontWeight: 300, fontSize: 30 }}>{au.t}</h3>
              <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.72)' }}>{au.d}</p>
              <ul style={{ listStyle: 'none', margin: '20px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {au.items.map((t) => <li key={t} style={{ display: 'flex', gap: 12, fontSize: 15, color: '#e6e6e6' }}><span style={{ color: '#53b1ff' }}>✓</span>{t}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>)}

      {/* ═══ PHONE APP ═══ */}
      {!HID.has('app') && (
      <section data-wdsec="app" id={c.app.id} style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 56, alignItems: 'center' }}>
          <div style={{ flex: '1 1 460px', minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.app.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '15ch' }}>{c.app.title}</h2>
            <p style={{ margin: '16px 0 0', fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '48ch' }}>{c.app.lead}</p>
            <div role="tablist" aria-label={c.app.tablistLabel} style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 520 }}>
              {AT.map((at, i) => {
                const on = i === appShot;
                return (
                  <button key={at.key} role="tab" aria-selected={on} onClick={() => setAppShot(i)}
                    style={{ textAlign: 'left', display: 'flex', gap: 14, alignItems: 'center', padding: '12px 16px', borderRadius: 14, border: '1px solid ' + (on ? '#53b1ff' : 'rgba(229,229,229,0.12)'), background: on ? '#0b1a2b' : 'transparent', color: '#fff' }}>
                    <span style={{ flex: '0 0 8px', height: 8, borderRadius: '50%', background: on ? '#53b1ff' : 'rgba(229,229,229,0.25)' }}></span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{at.t}</span>
                      <span style={{ display: 'block', marginTop: 2, fontSize: 14, lineHeight: 1.45, color: 'rgba(229,229,229,0.68)' }}>{at.d}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              {c.app.stores.map((st) => {
                const solid = st.style === 'solid';
                return (
                  <a key={st.bottom} href={st.href} target="_blank" rel="noopener"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 12, minHeight: 54, padding: '8px 20px', borderRadius: 14, lineHeight: 1.15, textDecoration: 'none', ...(solid ? { background: '#fff', color: '#000' } : { border: '1px solid rgba(229,229,229,0.4)', color: '#fff' }) }}>
                    {solid ? (
                      <svg width="24" height="24" viewBox="0 0 384 512" aria-hidden="true" style={{ flex: '0 0 auto' }}><path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>
                    ) : (
                      <svg width="22" height="24" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: '0 0 auto' }}>
                        <path fill="#00D173" d="M17.524 8.009 4.507.47l8.11 8.029 4.907-4.49z"/>
                        <path fill="#00A0FF" d="M1.337.924a1.486 1.486 0 0 0-.1.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924z"/>
                        <path fill="#FFCE00" d="m22.018 13.298-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594z"/>
                        <path fill="#F44336" d="M4.507 23.53l13.018-7.539-4.909-4.489L4.507 23.53z"/>
                      </svg>
                    )}
                    <span style={{ display: 'inline-flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 500, color: solid ? '#000' : 'rgba(229,229,229,0.75)' }}>{st.top}</span>
                      <span style={{ fontSize: 18, fontWeight: 700 }}>{st.bottom}</span>
                    </span>
                  </a>
                );
              })}
              <button onClick={() => setAppDark(!appDark)} aria-pressed={appDark}
                style={{ minHeight: 44, padding: '10px 18px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.3)', background: 'transparent', color: '#e6e6e6', fontSize: 14, fontWeight: 600 }}>
                {appDark ? c.app.themeDarkLabel : c.app.themeLightLabel}
              </button>
            </div>
          </div>
          <div style={{ flex: '1 1 440px', minWidth: 0, position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0, padding: '20px 0 30px' }}>
            <div aria-hidden="true" className="wd-glow" style={{ position: 'absolute', inset: '8% 10%', borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(0,112,209,0.45),rgba(0,0,0,0))', filter: 'blur(20px)' }}></div>
            <div aria-hidden="true" className="wd-side" style={{ position: 'relative', width: 180, marginRight: -52, transform: 'rotate(-6deg) translateY(26px)', opacity: .55, borderRadius: 30, border: '7px solid #1b1c20', overflow: 'hidden', background: '#000', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
              <img src={phoneSrc((appShot + nA - 1) % nA)} alt="" style={{ display: 'block', width: '100%', aspectRatio: '390/844', objectFit: 'cover', background: '#0a0a0b' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 2, width: 'min(300px,78vw)', borderRadius: 46, border: '11px solid #1b1c20', outline: '1px solid rgba(229,229,229,0.18)', overflow: 'hidden', background: '#000', boxShadow: '0 40px 90px rgba(0,0,0,0.75),0 0 0 1px rgba(83,177,255,0.15)' }}>
              <img src={phoneSrc(appShot)} alt={'WardenOS phone app, ' + AT[appShot].t + ' screen (' + theme + ' mode)'} style={{ display: 'block', width: '100%', aspectRatio: '390/844', objectFit: 'cover', background: '#0a0a0b' }} />
            </div>
            <div aria-hidden="true" className="wd-side" style={{ position: 'relative', width: 180, marginLeft: -52, transform: 'rotate(6deg) translateY(26px)', opacity: .55, borderRadius: 30, border: '7px solid #1b1c20', overflow: 'hidden', background: '#000', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
              <img src={phoneSrc((appShot + 1) % nA)} alt="" style={{ display: 'block', width: '100%', aspectRatio: '390/844', objectFit: 'cover', background: '#0a0a0b' }} />
            </div>
          </div>
        </div>
        <div style={{ marginTop: 56, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,calc(50% - 12px)),1fr))', gap: 14 }}>
          {c.app.anywhere.map((aw) => (
            <div key={aw.t} style={{ padding: 24, borderRadius: 20, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(83,177,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#53b1ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={aw.icon}></path></svg>
              </div>
              <h3 style={{ margin: '16px 0 0', fontSize: 18, fontWeight: 600 }}>{aw.t}</h3>
              <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.72)' }}>{aw.d}</p>
            </div>
          ))}
        </div>
      </section>)}

      {/* ═══ GUIDES ═══ */}
      {!HID.has('guides') && (
      <section data-wdsec="guides" id={c.guides.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.guides.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '16ch' }}>{c.guides.title}</h2>
          </div>
          <Link href={c.guides.ctaHref} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 48, padding: '12px 24px', borderRadius: 999, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 15 }}>{c.guides.cta}</Link>
        </div>
        <div style={{ marginTop: 36, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(340px,100%),1fr))', gap: 12 }}>
          {c.guides.items.map((gd) => (
            <Link key={gd.t} href={gd.href} className="wd-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 22, borderRadius: 18, border: '1px solid rgba(229,229,229,0.14)', background: '#0d0e10', color: '#fff', textDecoration: 'none' }}>
              <span style={{ fontSize: 18, fontWeight: 600 }}>{gd.t}</span>
              <span style={{ fontSize: 14, lineHeight: 1.5, color: 'rgba(229,229,229,0.68)' }}>{gd.d}</span>
              <span style={{ marginTop: 6, fontSize: 13, color: '#53b1ff', fontWeight: 600 }}>⏱ {gd.time} · Open guide →</span>
            </Link>
          ))}
        </div>
      </section>)}

      {/* ═══ EDITIONS ═══ */}
      {!HID.has('editions') && (
      <section data-wdsec="editions" id={c.editions.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.editions.eyebrow}</div>
          <h2 style={{ margin: '14px auto 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06, maxWidth: '18ch' }}>{c.editions.title}</h2>
          <p style={{ margin: '16px auto 0', fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', maxWidth: '56ch' }}>{c.editions.lead}</p>
        </div>
        <div style={{ marginTop: 44, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))', gap: 14 }}>
          <div style={{ background: '#0d0e10', border: '1px solid rgba(229,229,229,0.16)', borderRadius: 22, padding: 34, display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.6)' }}>{c.editions.free.tag}</div>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'baseline', gap: 10 }}><span style={{ fontWeight: 300, fontSize: 52, lineHeight: 1 }}>{c.editions.free.price}</span><span style={{ fontSize: 15, color: 'rgba(229,229,229,0.6)' }}>{c.editions.free.priceSub}</span></div>
            <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.72)' }}>{c.editions.free.blurb}</p>
            <ul style={{ margin: '22px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 15, color: '#e0e0e0', flex: 1 }}>
              {c.editions.free.items.map((t) => <li key={t} style={{ display: 'flex', gap: 12 }}><span style={{ color: '#53b1ff' }}>✓</span>{t}</li>)}
            </ul>
            <WdLink href={c.editions.free.cta.href} style={{ marginTop: 28, alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '12px 26px', borderRadius: 999, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>{c.editions.free.cta.label}</WdLink>
          </div>
          <div style={{ background: 'radial-gradient(90% 70% at 100% 0%,rgba(0,112,209,0.22),rgba(0,0,0,0) 60%),#0d0e10', border: '1px solid rgba(83,177,255,0.5)', borderRadius: 22, padding: 34, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.editions.business.tag}</span>
              <span style={{ fontSize: 12, fontWeight: 600, padding: '5px 10px', borderRadius: 999, background: 'rgba(83,177,255,0.14)', color: '#cfe6ff' }}>{c.editions.business.badge}</span>
            </div>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><span style={{ fontWeight: 300, fontSize: 52, lineHeight: 1 }}>{c.editions.business.price}</span><span style={{ fontSize: 15, color: 'rgba(229,229,229,0.6)' }}>{c.editions.business.priceSub}</span></div>
            <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(229,229,229,0.72)' }}>{c.editions.business.blurb}</p>
            <ul style={{ margin: '22px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 15, color: '#e0e0e0', flex: 1 }}>
              {c.editions.business.items.map((f) => <li key={f.t} style={{ display: 'flex', gap: 12 }}><span style={{ color: '#53b1ff' }}>+</span><span><span style={{ fontWeight: 600 }}>{f.t}</span> <span style={{ color: 'rgba(229,229,229,0.62)' }}>— {f.d}</span></span></li>)}
            </ul>
            <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {c.editions.business.ctas.map((b) => (
                <WdLink key={b.label} href={b.href} style={b.style === 'outline'
                  ? { display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '12px 26px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.36)', color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none' }
                  : { display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '12px 26px', borderRadius: 999, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>{b.label}</WdLink>
              ))}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 14, padding: '30px var(--wd-g)', borderRadius: 22, border: '1px solid rgba(229,229,229,0.14)', background: '#0a0b0d' }}>
          <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{c.editions.licence.title}</h3>
          <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,calc(50% - 12px)),1fr))', gap: 22 }}>
            {c.editions.licence.steps.map((ls) => (
              <div key={ls.n} style={{ display: 'flex', gap: 14 }}>
                <span style={{ flex: '0 0 32px', height: 32, borderRadius: '50%', border: '1.5px solid #53b1ff', color: '#53b1ff', fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ls.n}</span>
                <span><span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{ls.t}</span><span style={{ display: 'block', marginTop: 4, fontSize: 14.5, lineHeight: 1.55, color: 'rgba(229,229,229,0.7)' }}>{ls.d}</span></span>
              </div>
            ))}
          </div>
        </div>
      </section>)}

      {/* ═══ FAQ ═══ */}
      {!HID.has('faq') && (
      <section data-wdsec="faq" id={c.faq.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48 }}>
          <div style={{ flex: '1 1 300px' }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>{c.faq.eyebrow}</div>
            <h2 style={{ margin: '14px 0 0', fontWeight: 300, fontSize: 'clamp(34px,4.2vw,56px)', lineHeight: 1.06 }}>{c.faq.title}</h2>
          </div>
          <div style={{ flex: '2 1 560px', minWidth: 0, borderTop: '1px solid rgba(229,229,229,0.2)' }}>
            {c.faq.items.map((q, i) => {
              const open = i === faq;
              return (
                <div key={q.q} style={{ borderBottom: '1px solid rgba(229,229,229,0.2)' }}>
                  <button onClick={() => setFaq(open ? -1 : i)} aria-expanded={open}
                    style={{ width: '100%', minHeight: 66, background: 'transparent', border: 0, color: '#fff', textAlign: 'left', fontSize: 18, fontWeight: 500, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, padding: '18px 0' }}>
                    <span>{q.q}</span><span style={{ flex: '0 0 30px', height: 30, borderRadius: '50%', border: '1px solid rgba(83,177,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#53b1ff' }}>{open ? '−' : '+'}</span>
                  </button>
                  {open && <p style={{ margin: 0, padding: '0 0 22px', fontSize: 16, lineHeight: 1.7, color: 'rgba(255,255,255,0.75)', maxWidth: '64ch' }}>{q.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>)}

      {/* ═══ PLUG IT IN ═══ */}
      {!HID.has('plug') && (
      <section data-wdsec="plug" id={c.plug.id} style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(59px,6vw,140px) var(--wd-g) clamp(59px,6vw,140px)' }}>
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, border: '1px solid ' + cta.line, background: 'radial-gradient(70% 120% at 85% 50%,' + cta.halo + ',rgba(0,0,0,0) 60%),#0a0b0c', padding: 'clamp(25px,6vw,60px) clamp(24px,6vw,56px)', display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'center', transition: 'border-color .5s' }}>
          <div style={{ flex: '1 1 420px', minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: cta.ink }}>{ctaS.tag}</div>
            <h2 style={{ margin: '12px 0 0', fontWeight: 300, fontSize: 'clamp(38px,4.6vw,62px)', lineHeight: 1.04, color: '#ffffff' }}>{ctaS.title}</h2>
            <p style={{ margin: '16px 0 0', fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.78)', maxWidth: '44ch' }}>{c.plug.lead}</p>
            <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <WdLink href={c.plug.cta.href} style={{ ...btn.primary, padding: '15px 28px', minHeight: 54, boxShadow: '0 12px 40px rgba(0,112,209,0.5)' }}>{c.plug.cta.label}</WdLink>
              <button onClick={() => setPlugged(!plugged)} style={{ minHeight: 54, padding: '14px 28px', borderRadius: 999, border: '1px solid rgba(229,229,229,0.36)', background: 'transparent', color: '#fff', fontWeight: 700, fontSize: 16 }}>{ctaS.btn}</button>
            </div>
          </div>
          <div aria-hidden="true" style={{ flex: '1 1 440px', minWidth: 'min(360px,100%)', position: 'relative', overflow: 'hidden', borderRadius: 18, pointerEvents: 'none', WebkitMaskImage: 'linear-gradient(90deg,transparent 0,#000 18%)', maskImage: 'linear-gradient(90deg,transparent 0,#000 18%)' }}>
            <svg viewBox="0 0 600 240" style={{ display: 'block', width: '100%', height: 'auto' }}>
              <defs>
                <linearGradient id="wd-chassis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b3e44"></stop><stop offset="0.12" stopColor="#24262a"></stop><stop offset="1" stopColor="#0d0e10"></stop></linearGradient>
                <linearGradient id="wd-face" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4a4d53"></stop><stop offset="1" stopColor="#2a2c30"></stop></linearGradient>
                <linearGradient id="wd-boot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a8ee0"></stop><stop offset="1" stopColor="#0b4a85"></stop></linearGradient>
                <linearGradient id="wd-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8f2ff" stopOpacity="0.75"></stop><stop offset="1" stopColor="#9fb8d2" stopOpacity="0.35"></stop></linearGradient>
                <radialGradient id="wd-portglow"><stop offset="0" stopColor="#7fd99a" stopOpacity="0.55"></stop><stop offset="1" stopColor="#7fd99a" stopOpacity="0"></stop></radialGradient>
              </defs>
              <circle cx="440" cy="125" r="120" style={{ fill: 'url(#wd-portglow)', opacity: cta.glowOp, transition: 'opacity .6s ease .9s' }}></circle>
              <g style={{ transform: 'translateX(' + cta.x + ')', transition: 'transform ' + cta.dur + ' ' + cta.ease }}>
                <path d="M 368 125 C 300 125 250 126 190 146 S 40 196 -240 200" fill="none" style={{ stroke: '#0b3a66', strokeWidth: 16, strokeLinecap: 'round' }}></path>
                <path d="M 368 125 C 300 125 250 126 190 146 S 40 196 -240 200" fill="none" style={{ stroke: '#2a7fd0', strokeWidth: 10, strokeLinecap: 'round' }}></path>
                <path d="M 368 121 C 300 121 250 122 190 142 S 40 192 -240 196" fill="none" style={{ stroke: 'rgba(255,255,255,0.28)', strokeWidth: 2, strokeLinecap: 'round' }}></path>
                <path className="wd-pk" d="M -240 200 C 40 196 190 146 190 146 S 300 125 368 125" fill="none" style={{ stroke: '#ffffff', strokeWidth: 6, strokeLinecap: 'round', opacity: cta.dataOp, transition: 'opacity .4s ease ' + cta.dataDelay, animationDuration: '1.1s' }}></path>
                <rect x="366" y="98" width="46" height="54" rx="9" style={{ fill: 'url(#wd-boot)' }}></rect>
                <rect x="370" y="104" width="38" height="4" rx="2" style={{ fill: 'rgba(255,255,255,0.22)' }}></rect>
                <rect x="406" y="104" width="76" height="42" rx="3" style={{ fill: 'url(#wd-body)', stroke: 'rgba(255,255,255,0.55)', strokeWidth: 1 }}></rect>
                <path d="M 418 104 L 450 92 L 456 96 L 430 104 Z" style={{ fill: 'rgba(220,235,255,0.6)', stroke: 'rgba(255,255,255,0.6)', strokeWidth: 1 }}></path>
                <rect x="452" y="107" width="3" height="10" style={{ fill: '#d9b65a' }}></rect><rect x="457" y="107" width="3" height="10" style={{ fill: '#d9b65a' }}></rect><rect x="462" y="107" width="3" height="10" style={{ fill: '#d9b65a' }}></rect><rect x="467" y="107" width="3" height="10" style={{ fill: '#d9b65a' }}></rect><rect x="472" y="107" width="3" height="10" style={{ fill: '#d9b65a' }}></rect>
                <rect x="412" y="128" width="64" height="2" style={{ fill: 'rgba(255,255,255,0.35)' }}></rect><rect x="412" y="134" width="64" height="2" style={{ fill: 'rgba(255,255,255,0.2)' }}></rect>
              </g>
              <rect x="432" y="22" width="168" height="206" rx="14" style={{ fill: 'url(#wd-chassis)', stroke: 'rgba(255,255,255,0.14)', strokeWidth: 1 }}></rect>
              <rect x="432" y="22" width="16" height="206" rx="6" style={{ fill: 'url(#wd-face)' }}></rect>
              <rect x="432" y="98" width="18" height="54" rx="2" style={{ fill: '#050506' }}></rect>
              <rect x="434" y="100" width="3" height="50" style={{ fill: 'rgba(255,255,255,0.08)' }}></rect>
              <rect x="433" y="80" width="10" height="8" rx="2" style={{ fill: cta.led1, filter: 'drop-shadow(0 0 6px ' + cta.led1 + ')', transition: 'fill .3s ease ' + cta.ledDelay }}></rect>
              <rect className={plugged ? 'wd-blink' : ''} x="433" y="162" width="10" height="8" rx="2" style={{ fill: cta.led2, filter: 'drop-shadow(0 0 6px ' + cta.led2 + ')', animationDuration: '.45s', transition: 'fill .3s ease ' + cta.ledDelay }}></rect>
              <rect x="470" y="48" width="112" height="6" rx="3" style={{ fill: 'rgba(255,255,255,0.06)' }}></rect>
              <rect x="470" y="62" width="112" height="6" rx="3" style={{ fill: 'rgba(255,255,255,0.06)' }}></rect>
              <rect x="470" y="76" width="112" height="6" rx="3" style={{ fill: 'rgba(255,255,255,0.06)' }}></rect>
              {plugged && <circle className="wd-ping" cx="441" cy="125" r="26" style={{ fill: 'none', stroke: '#7fd99a', strokeWidth: 2 }}></circle>}
            </svg>
          </div>
        </div>
      </section>)}
    </div>
  );
}
