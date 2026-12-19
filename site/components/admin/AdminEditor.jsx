'use client';

import { useEffect, useRef, useState } from 'react';

/* ═══════════════ helpers ═══════════════ */
const mono = { fontFamily: "'JetBrains Mono', monospace" };
const TITLE_KEYS = ['title', 't', 'label', 'name', 'n', 'q', 'k', 'w', 'h', 'what'];
const humanize = (k) => String(k).replace(/([A-Z])/g, ' $1').replace(/[_-]+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());
const isImgPath = (v) => typeof v === 'string' && v.startsWith('/images/');
const isLink = (k, v) => /href$/i.test(String(k)) || (typeof v === 'string' && (/^(https?:|mailto:|tel:)/.test(v) || (v.startsWith('/') && !v.startsWith('/images/'))));
const isLongText = (v) => typeof v === 'string' && (v.length > 72 || v.includes('\n'));
const clip = (v, n = 70) => (v.length > n ? v.slice(0, n - 1) + '…' : v);
const getPath = (o, p) => p.reduce((a, k) => a?.[k], o);

function titleOf(v, i = 0) {
  if (typeof v === 'string') return clip(v) || `Item ${i + 1}`;
  for (const k of TITLE_KEYS) if (typeof v?.[k] === 'string' && v[k]) return clip(v[k]);
  if (typeof v?.num === 'string') return v.num;
  return `Item ${i + 1}`;
}
function subOf(v) {
  if (Array.isArray(v)) return `${v.length} item${v.length === 1 ? '' : 's'}`;
  if (v && typeof v === 'object') return titleOf(v);
  return '';
}
function deepSet(obj, path, val) {
  if (!path.length) return val;
  const [k, ...rest] = path;
  const copy = Array.isArray(obj) ? [...obj] : { ...obj };
  copy[k] = deepSet(obj[k], rest, val);
  return copy;
}
const deepDelItem = (arr, i) => arr.filter((_, x) => x !== i);
function deepMoveItem(arr, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const c = [...arr];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}
const blank = (x) => Array.isArray(x) ? x.map(blank)
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, blank(v)]))
  : typeof x === 'string' ? '' : x;
function diffCount(a, b) {
  if ((a === null) !== (b === null) || typeof a !== typeof b) return 1;
  if (a && typeof a === 'object') {
    let n = 0;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) n += diffCount(a[k], b[k]);
    return n;
  }
  return a === b ? 0 : 1;
}
const rel = (iso) => {
  const s = Math.max(0, (Date.now() - new Date(iso)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' h ago';
  return Math.floor(s / 86400) + ' d ago';
};

/* ═══════════════ icons ═══════════════ */
const I = {
  home: 'M4 11l8-7 8 7v9H4z', star: 'M12 3l2.7 6.2 6.6.6-5 4.4 1.5 6.5L12 17l-5.8 3.7L7.7 14.2l-5-4.4 6.6-.6z',
  book: 'M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5zM4 20.5A2.5 2.5 0 016.5 18H20', chip: 'M8 4h8v4H8zM8 12h8v8H8zM4 8v8h4M20 8v8h-4',
  dl: 'M12 3v12m0 0l-4-4m4 4l4-4M4 21h16', scale: 'M12 4v3m-8 3l4 8a4.5 4.5 0 01-8 0l4-8zm16 0l-4 8a4.5 4.5 0 008 0l-4-8zM6 7h12',
  nav: 'M4 7h16M4 12h10M4 17h16', img: 'M4 5h16v14H4zM4 15l4-4 4 4 4-5 4 5M9 9.5h.01',
  phone: 'M8 3h8v18H8zM11 18h2', seo: 'M11 5a6 6 0 104.5 10L20 19.5M11 8v3l2 2', gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM19 12a7 7 0 01-.1 1.2l2 1.6-2 3.4-2.4-1a7 7 0 01-2 1.2L14 21h-4l-.5-2.6a7 7 0 01-2-1.2l-2.4 1-2-3.4 2-1.6A7 7 0 015 12c0-.4 0-.8.1-1.2l-2-1.6 2-3.4 2.4 1a7 7 0 012-1.2L10 3h4l.5 2.6a7 7 0 012 1.2l2.4-1 2 3.4-2 1.6c.1.4.1.8.1 1.2z',
  pages: 'M6 3h9l5 5v13H6zM15 3v5h5', hero: 'M4 6h16v5H4zM4 15h10v4H4z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  monitor: 'M4 5h16v10H4zM9 21h6M12 15v6', steps: 'M5 6h14M5 12h14M5 18h9M3 6h.01M3 12h.01M3 18h.01', zap: 'M13 3L5 13h5l-1 8 8-10h-5z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 7.9-8 9-4.6-1.1-8-4.5-8-9V6z', users: 'M8 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zm8 1a3 3 0 100-6M2 20c.8-3.2 3.2-5 6-5s5.2 1.8 6 5M16 15c2.2.2 3.8 1.6 4.4 4',
  price: 'M12 3v18M16 7c-.8-1.2-2.2-2-4-2-2.2 0-4 1.2-4 3s1.8 2.7 4 3 4 1.2 4 3-1.8 3-4 3c-1.8 0-3.2-.8-4-2',
  question: 'M9.5 9a2.5 2.5 0 115 .4c-.7 1-2.5 1.5-2.5 3.1M12 17h.01M12 22a10 10 0 100-20 10 10 0 000 20z',
  plug: 'M9 7V3M15 7V3M7 7h10v4a5 5 0 01-10 0zM12 16v5', tools: 'M14.5 4.5a4.5 4.5 0 00-6 6L4 15l1.5 1.5L9.6 12M11 20h10M13 17l7-7-3-3-4.5 4.5',
  net: 'M12 5v4m0 0a3 3 0 103 3M12 9a3 3 0 11-3 3M4 20h16', wifi: 'M5 11a11 11 0 0114 0M8 14a7 7 0 018 0M11 17a3 3 0 012 0M12 20h.01',
  link: 'M9 15l6-6M10.5 6.5L12 5a4 4 0 015.7 5.7l-1.5 1.4M13.5 17.5L12 19a4 4 0 01-5.7-5.7l1.5-1.4',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h6M10 16h6', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  tablet: 'M5 2h14v20H5zM10 19h4', expand: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
  upload: 'M12 16V4m0 0L8 8m4-4l4 4M4 20h16',
};
function Ico({ d, s = 17, c = 'currentColor' }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

/* ═══════════════ config ═══════════════ */
const PAGES = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'features', label: 'Features', href: '/features' },
  { key: 'guides', label: 'How-to guides', href: '/guides' },
  { key: 'hardware', label: 'Hardware guide', href: '/hardware' },
  { key: 'install', label: 'Install', href: '/install' },
  { key: 'legal', label: 'Legal pages', href: '/legal' },
];
const P_ICON = { home: I.home, features: I.star, guides: I.book, hardware: I.chip, install: I.dl, legal: I.scale };

const SECTIONS = {
  home: [
    { id: 'hero', label: 'Hero', icon: I.hero, paths: ['hero'], hide: true },
    { id: 'benefits', label: 'Benefits', icon: I.grid, paths: ['benefits'], hide: true },
    { id: 'console', label: 'Console screens', icon: I.monitor, paths: ['console'], hide: true },
    { id: 'how', label: 'How it works', icon: I.steps, paths: ['how'], hide: true },
    { id: 'intent', label: 'Intent picker', icon: I.zap, paths: ['intent'], hide: true },
    { id: 'loop', label: 'Safe changes demo', icon: I.zap, paths: ['loop'], hide: true },
    { id: 'online', label: 'Always online', icon: I.net, paths: ['online'], hide: true },
    { id: 'security', label: 'Safer by default', icon: I.shield, paths: ['security'], hide: true },
    { id: 'audiences', label: 'Who it’s for', icon: I.users, paths: ['audiences'], hide: true },
    { id: 'app', label: 'Phone app', icon: I.phone, paths: ['app'], hide: true },
    { id: 'guides', label: 'Guide links', icon: I.book, paths: ['guides'], hide: true },
    { id: 'editions', label: 'Pricing', icon: I.price, paths: ['editions'], hide: true },
    { id: 'faq', label: 'FAQ', icon: I.question, paths: ['faq'], hide: true },
    { id: 'plug', label: 'Closing banner', icon: I.plug, paths: ['plug'], hide: true },
  ],
  features: [
    { id: 'hero', label: 'Hero', icon: I.hero, paths: ['hero'], hide: true },
    { id: 'index', label: 'At a glance', icon: I.list, paths: ['index'], hide: true },
    { id: 'areas', label: 'Feature areas', icon: I.grid, paths: ['areas'], hide: true },
    { id: 'editions', label: 'Free vs Business', icon: I.price, paths: ['editions'], hide: true },
    { id: 'not', label: 'What we don’t do', icon: I.doc, paths: ['not'], hide: true },
    { id: 'cta', label: 'Closing banner', icon: I.plug, paths: ['cta'], hide: true },
  ],
  guides: [
    { id: 'hero', label: 'Hero & search', icon: I.hero, paths: ['hero'], hide: true },
    { id: 'featured', label: 'Most common tasks', icon: I.star, paths: ['featured'], hide: true },
    { id: 'catalog', label: 'Topics & guide cards', icon: I.list, paths: ['jumpLabel', 'categories', 'guides'], hide: true },
    { id: 'reader', label: 'Reader', icon: I.book, paths: ['reader', 'shots'], hide: true },
    { id: 'glossary', label: 'Words explained', icon: I.doc, paths: ['glossary', 'terms'], hide: true },
    { id: 'helpBand', label: 'Help band', icon: I.question, paths: ['helpBand'], hide: true },
  ],
  hardware: [
    { id: 'hero', label: 'Hero', icon: I.hero, paths: ['hero'], hide: true },
    { id: 'ways', label: 'Ways to get a box', icon: I.chip, paths: ['ways'], hide: true },
    { id: 'sizer', label: 'Sizer', icon: I.zap, paths: ['sizer'], hide: true },
    { id: 'checklist', label: 'Checklist', icon: I.steps, paths: ['checklist'], hide: true },
    { id: 'ports', label: 'Ports', icon: I.plug, paths: ['ports'], hide: true },
    { id: 'wifi', label: 'Wi-Fi', icon: I.wifi, paths: ['wifi'], hide: true },
    { id: 'vm', label: 'Virtual machine', icon: I.monitor, paths: ['vm'], hide: true },
    { id: 'cta', label: 'Closing banner', icon: I.plug, paths: ['cta'], hide: true },
  ],
  install: [
    { id: 'hero', label: 'Hero & steps nav', icon: I.hero, paths: ['hero'], hide: true },
    { id: 'choose', label: 'Choose your setup', icon: I.chip, paths: ['choose'], hide: true },
    { id: 'steps', label: 'Install steps', icon: I.steps, paths: ['steps', 'paths'], hide: true },
    { id: 'reqs', label: 'Requirements', icon: I.list, paths: ['reqs'], hide: true },
    { id: 'first', label: 'First ten minutes', icon: I.star, paths: ['first'], hide: true },
    { id: 'help', label: 'Troubleshooting', icon: I.question, paths: ['help'], hide: true },
  ],
  legal: [
    { id: 'hero', label: 'Hero & jumps', icon: I.hero, paths: ['hero'], hide: true },
    { id: 'privacy', label: 'Privacy policy', icon: I.shield, paths: ['privacy'], hide: true },
    { id: 'terms', label: 'Terms of use', icon: I.doc, paths: ['terms'], hide: true },
    { id: 'licence', label: 'Licence', icon: I.price, paths: ['licence'], hide: true },
    { id: 'security', label: 'Security', icon: I.question, paths: ['security'], hide: true },
    { id: 'contact', label: 'Contact', icon: I.nav, paths: ['contact'], hide: true },
  ],
  site: [
    { id: 'brand', label: 'Brand', icon: I.home, paths: ['brand'] },
    { id: 'header', label: 'Header & menu', icon: I.nav, paths: ['header'] },
    { id: 'footer', label: 'Footer', icon: I.doc, paths: ['footer'] },
    { id: 'links', label: 'Store & email links', icon: I.link, paths: ['links'] },
  ],
};
const countOf = (key, d) => {
  if (!d) return '';
  if (key === 'guides') return d.guides?.length ?? '';
  if (key === 'features') return d.areas?.reduce((n, a) => n + a.rows.length, 0) ?? '';
  if (key === 'legal') return 5;
  return SECTIONS[key]?.length ?? '';
};

/* ═══════════════ styles ═══════════════ */
const B = 'rgba(229,229,229,0.1)';
const C = { bg: '#050607', panel: '#0a0b0d', card: '#0d0f11', ink: '#e8eaec', dim: 'rgba(229,229,229,0.55)', acc: '#53b1ff', accBg: '#0b1a2b', blue: '#0070d1', ok: '#7fd99a', warn: '#e0a854', red: '#f07178' };
const s = {
  app: { display: 'flex', height: '100vh', background: C.bg, color: C.ink, fontFamily: 'Inter,system-ui,sans-serif', fontSize: 14, overflow: 'hidden' },
  side: { width: 216, flex: '0 0 auto', borderRight: '1px solid ' + B, background: '#08090b', display: 'flex', flexDirection: 'column', overflowY: 'auto' },
  brand: { display: 'flex', alignItems: 'center', gap: 10, padding: '16px 14px 12px' },
  navGroup: { padding: '10px 10px 4px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(229,229,229,0.4)', textTransform: 'uppercase' },
  nav: (on) => ({ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '7px 10px', borderRadius: 8, border: 0, background: on ? 'rgba(83,177,255,0.12)' : 'transparent', color: on ? '#fff' : '#b9bdc2', fontSize: 13.5, fontWeight: on ? 600 : 500, textAlign: 'left' }),
  navCount: { marginLeft: 'auto', fontSize: 11.5, color: 'rgba(229,229,229,0.45)', fontWeight: 400 },
  top: { height: 52, flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', borderBottom: '1px solid ' + B, background: '#08090b' },
  crumb: { fontSize: 14, fontWeight: 600 },
  crumbDim: { color: 'rgba(229,229,229,0.5)', fontWeight: 400 },
  pill: { display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 12px', borderRadius: 999, border: '1px solid ' + B, fontSize: 12.5, fontWeight: 600 },
  tbtn: { display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 13px', borderRadius: 9, border: '1px solid ' + B, background: 'transparent', color: '#d6d9dc', fontSize: 13, fontWeight: 600 },
  primary: { display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 9, border: 0, background: C.blue, color: '#fff', fontSize: 13.5, fontWeight: 700 },
  mid: { flex: '1 1 auto', minWidth: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' },
  tabs: { display: 'flex', gap: 2, padding: '0 20px', borderBottom: '1px solid ' + B, background: '#08090b', flex: '0 0 auto', overflowX: 'auto' },
  ptab: (on) => ({ padding: '12px 14px 10px', border: 0, borderBottom: '2px solid ' + (on ? C.acc : 'transparent'), background: 'transparent', color: on ? '#fff' : 'rgba(229,229,229,0.6)', fontSize: 13.5, fontWeight: on ? 600 : 500, whiteSpace: 'nowrap' }),
  center: { flex: '1 1 auto', padding: 20, minWidth: 0 },
  prevCard: { border: '1px solid ' + B, borderRadius: 14, background: C.panel, overflow: 'hidden', marginBottom: 18 },
  secCard: { border: '1px solid ' + B, borderRadius: 14, background: C.panel },
  secRow: (on, hidden) => ({ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', padding: '11px 14px', border: 0, borderBottom: '1px solid ' + B, background: on ? 'rgba(83,177,255,0.08)' : 'transparent', color: hidden ? 'rgba(229,229,229,0.4)' : C.ink }),
  secIcon: { width: 30, height: 30, borderRadius: 8, background: 'rgba(83,177,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' },
  badge: { fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: 'rgba(224,168,84,0.14)', color: C.warn },
  sw: (on) => ({ flex: '0 0 auto', width: 34, height: 20, borderRadius: 999, border: '1px solid ' + B, background: on ? C.blue : '#24262b', position: 'relative', padding: 0 }),
  swDot: (on) => ({ position: 'absolute', top: 2, left: on ? 15 : 2, width: 14, height: 14, borderRadius: '50%', background: '#fff' }),
  insp: { width: 330, flex: '0 0 auto', borderLeft: '1px solid ' + B, background: '#08090b', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  inspTabs: { display: 'flex', gap: 4, padding: '8px 12px', borderBottom: '1px solid ' + B },
  itab: (on) => ({ flex: 1, padding: '7px 0', borderRadius: 8, border: 0, background: on ? 'rgba(83,177,255,0.14)' : 'transparent', color: on ? '#fff' : 'rgba(229,229,229,0.55)', fontSize: 12.5, fontWeight: 600 }),
  field: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 },
  flabel: { fontSize: 12.5, fontWeight: 600, color: 'rgba(229,229,229,0.75)', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' },
  input: { width: '100%', boxSizing: 'border-box', minHeight: 38, padding: '8px 11px', borderRadius: 9, border: '1px solid ' + B, background: '#050607', color: '#fff', font: 'inherit', fontSize: 13.5, outline: 'none' },
  area: { width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: 9, border: '1px solid ' + B, background: '#050607', color: '#fff', font: 'inherit', fontSize: 13, lineHeight: 1.55, resize: 'vertical', outline: 'none' },
  mini: { fontSize: 10.5, color: 'rgba(229,229,229,0.4)' },
  card: { border: '1px solid ' + B, borderRadius: 10, background: '#0b0d0f', marginBottom: 8 },
  cardHead: { display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 11px', background: 'transparent', border: 0, color: '#fff', textAlign: 'left' },
  chev: (open) => ({ color: C.acc, fontSize: 11, transform: open ? 'rotate(90deg)' : 'none', transition: 'transform .15s' }),
  toolBtn: { padding: '4px 8px', borderRadius: 6, border: '1px solid ' + B, background: 'transparent', color: '#bbb', fontSize: 11, fontWeight: 600, flex: '0 0 auto' },
  delBtn: { padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(240,113,120,0.4)', background: 'transparent', color: C.red, fontSize: 11, fontWeight: 600, flex: '0 0 auto' },
  addBtn: { padding: '7px 13px', borderRadius: 8, border: '1px dashed rgba(83,177,255,0.5)', background: 'transparent', color: '#8fcbff', fontSize: 12.5, fontWeight: 600 },
  select: { minHeight: 38, padding: '6px 10px', borderRadius: 9, border: '1px solid ' + B, background: '#050607', color: '#fff', font: 'inherit', fontSize: 12.5, outline: 'none' },
  thumb: { width: 52, height: 38, objectFit: 'cover', borderRadius: 6, border: '1px solid ' + B, background: '#000', flex: '0 0 auto' },
  dragH: { flex: '0 0 auto', height: 12, cursor: 'row-resize', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};

/* ═══════════════ field renderers ═══════════════ */
function ImgPicker({ v, set, imgs, onNewImg }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  async function upload(file) {
    if (!file) return;
    setBusy(true);
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/api/images', { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (d.path) { set(d.path); onNewImg?.(d.path); }
  }
  return (
    <div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <img src={v} alt="" style={s.thumb} onError={(e) => { e.currentTarget.style.opacity = 0.2; }} />
        <input style={{ ...s.input, ...mono, flex: 1 }} value={v} onChange={(e) => set(e.target.value)} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
        <select style={{ ...s.select, flex: 1, minWidth: 0 }} value="" onChange={(e) => e.target.value && set(e.target.value)}>
          <option value="">Pick from library…</option>
          {imgs.map((i) => <option key={i} value={i}>{i.split('/').pop()}</option>)}
        </select>
        <button type="button" style={s.toolBtn} disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? 'Uploading…' : 'Upload'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
    </div>
  );
}

function Field({ name, v, path, set, imgs, onNewImg }) {
  const [isImg] = useState(() => isImgPath(v));
  const [isLong] = useState(() => isLongText(v));
  const tag = isImg || isImgPath(v) ? 'image' : isLink(name, v) ? 'link' : null;
  return (
    <div style={s.field}>
      <div style={s.flabel}>
        <span>{humanize(name)}{tag && <span style={{ ...s.badge, marginLeft: 8, background: tag === 'image' ? 'rgba(127,217,154,0.12)' : 'rgba(83,177,255,0.12)', color: tag === 'image' ? C.ok : C.acc }}>{tag}</span>}</span>
        {typeof v === 'string' && v.length > 30 && <span style={s.mini}>{v.length} chars</span>}
      </div>
      {typeof v === 'boolean' && (
        <button type="button" role="switch" aria-checked={v} style={{ ...s.sw(v), alignSelf: 'flex-start' }} onClick={() => set(path, !v)}><span style={s.swDot(v)} /></button>
      )}
      {typeof v === 'number' && (
        <input type="number" style={{ ...s.input, width: 110 }} value={v} onChange={(e) => set(path, e.target.value === '' ? 0 : Number(e.target.value))} />
      )}
      {typeof v === 'string' && isImg && (
        <ImgPicker v={v} set={(val) => set(path, val)} imgs={imgs} onNewImg={onNewImg} />
      )}
      {typeof v === 'string' && !isImg && (
        isLong ? (
          <textarea style={{ ...s.area, ...(String(name) === 'icon' || tag ? mono : {}) }} rows={Math.min(7, Math.max(2, Math.ceil(v.length / 60)))} value={v} onChange={(e) => set(path, e.target.value)} />
        ) : (
          <input style={{ ...s.input, ...(tag ? mono : {}) }} value={v} onChange={(e) => set(path, e.target.value)} />
        )
      )}
    </div>
  );
}

function Node({ name, v, path, set, exp, toggle, imgs, onNewImg, bare }) {
  const pk = path.join('.');
  if (v !== null && typeof v === 'object') {
    const isArr = Array.isArray(v);
    if (!isArr && bare) {
      return <>{Object.entries(v).map(([ck, cv]) => <Node key={ck} name={ck} v={cv} path={[...path, ck]} set={set} exp={exp} toggle={toggle} imgs={imgs} onNewImg={onNewImg} />)}</>;
    }
    const open = exp.has(pk);
    return (
      <div style={s.card}>
        <button type="button" style={s.cardHead} onClick={() => toggle(pk)}>
          <span style={s.chev(open)}>▶</span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{humanize(name)}</span>
          <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'rgba(229,229,229,0.45)' }}>{open ? '' : subOf(v)}</span>
        </button>
        {open && (
          <div style={{ padding: '2px 11px 11px' }}>
            {isArr ? (
              <>
                {v.map((item, i) => {
                  const ip = [...path, i], sub = ip.join('.'), primitive = item === null || typeof item !== 'object';
                  if (primitive) {
                    return (
                      <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '5px 0', borderTop: '1px solid ' + B }}>
                        <input style={{ ...s.input, flex: 1 }} value={typeof item === 'string' ? item : String(item ?? '')} onChange={(e) => set(ip, typeof item === 'number' ? Number(e.target.value) : e.target.value)} />
                        <button type="button" style={s.toolBtn} disabled={i === 0} onClick={() => set(path, deepMoveItem(v, i, -1))}>↑</button>
                        <button type="button" style={s.toolBtn} disabled={i === v.length - 1} onClick={() => set(path, deepMoveItem(v, i, 1))}>↓</button>
                        <button type="button" style={s.delBtn} onClick={() => set(path, deepDelItem(v, i))}>✕</button>
                      </div>
                    );
                  }
                  const subOpen = exp.has(sub);
                  return (
                    <div key={i} style={{ ...s.card, background: '#08090b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, paddingRight: 7 }}>
                        <button type="button" style={{ ...s.cardHead, flex: 1 }} onClick={() => toggle(sub)}>
                          <span style={s.chev(subOpen)}>▶</span>
                          <span style={{ fontSize: 12.5, fontWeight: 600 }}>{titleOf(item, i)}</span>
                        </button>
                        <button type="button" style={s.toolBtn} disabled={i === 0} onClick={() => set(path, deepMoveItem(v, i, -1))}>↑</button>
                        <button type="button" style={s.toolBtn} disabled={i === v.length - 1} onClick={() => set(path, deepMoveItem(v, i, 1))}>↓</button>
                        <button type="button" style={s.delBtn} onClick={() => set(path, deepDelItem(v, i))}>✕</button>
                      </div>
                      {subOpen && (
                        <div style={{ padding: '2px 11px 11px' }}>
                          {Object.entries(item).map(([ck, cv]) => <Node key={ck} name={ck} v={cv} path={[...ip, ck]} set={set} exp={exp} toggle={toggle} imgs={imgs} onNewImg={onNewImg} />)}
                        </div>
                      )}
                    </div>
                  );
                })}
                <button type="button" style={{ ...s.addBtn, marginTop: 6 }} onClick={() => set(path, [...v, v.length ? blank(v[v.length - 1]) : ''])}>+ Add item</button>
              </>
            ) : (
              Object.entries(v).map(([ck, cv]) => <Node key={ck} name={ck} v={cv} path={[...path, ck]} set={set} exp={exp} toggle={toggle} imgs={imgs} onNewImg={onNewImg} />)
            )}
          </div>
        )}
      </div>
    );
  }
  return <Field name={name} v={v} path={path} set={set} imgs={imgs} onNewImg={onNewImg} />;
}

/* ═══════════════ shared bits ═══════════════ */
function Ghost({ children, ...rest }) {
  return <button style={s.tbtn} {...rest}>{children}</button>;
}
function NavItem({ icon, label, count, on, onClick }) {
  return (
    <button style={s.nav(on)} onClick={onClick}>
      <Ico d={icon} s={16} c={on ? C.acc : 'rgba(229,229,229,0.5)'} />
      <span>{label}</span>
      {count !== '' && count != null && <span style={s.navCount}>{count}</span>}
    </button>
  );
}
function FieldCard({ title, hint, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {title && <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.45)', marginBottom: 8 }}>{title}{hint && <span style={{ marginLeft: 8, fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>{hint}</span>}</div>}
      {children}
    </div>
  );
}

/* ═══════════════ main ═══════════════ */
export default function AdminEditor() {
  const [files, setFiles] = useState({}); // key -> {live, draft, data, rev}
  const [meta, setMeta] = useState({ revisions: {}, log: [], drafts: {} });
  const [images, setImages] = useState([]);
  const [view, setView] = useState({ type: 'page', key: 'home' });
  const [sel, setSel] = useState(0);
  const [itab, setItab] = useState('content');
  const [device, setDevice] = useState('desktop');
  const [pv, setPv] = useState(1);
  const [exp, setExp] = useState(() => new Set());
  const [status, setStatus] = useState('');
  const [histOpen, setHistOpen] = useState(false);
  const [pvH, setPvH] = useState(400);
  const [pvMax, setPvMax] = useState(false);
  const frameRef = useRef(null);
  const saveTimer = useRef(null);
  const pendingSaves = useRef(new Map());
  const filesRef = useRef(files);
  const viewKeyRef = useRef(view.key);
  filesRef.current = files;
  viewKeyRef.current = view.key;

  const loadKey = (k) => fetch('/api/content/' + k + '?mode=both').then((r) => r.json());
  const loadMeta = () => fetch('/api/meta').then((r) => r.json()).then(setMeta);

  useEffect(() => {
    fetch('/api/images').then((r) => r.json()).then((d) => setImages(d.images || []));
    loadMeta();
    Promise.all(['site', 'home', 'features', 'guides', 'hardware', 'install', 'legal'].map(async (k) => {
      const d = await loadKey(k);
      setFiles((f) => ({ ...f, [k]: { live: d.live, draft: d.draft, data: d.draft ?? d.live, rev: d.revision } }));
    }));
    return () => clearTimeout(saveTimer.current);
  }, []);

  const f = files[view.key || 'home'];
  const data = f?.data;
  const dirty = f && JSON.stringify(f.data) !== JSON.stringify(f.draft ?? f.live);
  const hasDraft = !!f?.draft;
  const nChanges = f && f.live ? diffCount(f.live, f.data) : 0;
  const secs = SECTIONS[view.key] || [];
  const hidden = new Set(data?._hidden || []);

  function queueSave(key, nd) {
    pendingSaves.current.set(key, nd);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { flushSave(); }, 800);
  }
  async function flushSave() {
    if (!pendingSaves.current.size) return true;
    const batch = Array.from(pendingSaves.current.entries());
    pendingSaves.current.clear();
    setStatus('Saving…');
    let reloadPreview = false;
    for (const [key, payload] of batch) {
      const r = await fetch('/api/content/' + key, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (r.status === 401) { window.location.href = '/admin/login?next=/admin'; return false; }
      if (!r.ok) { setStatus('Save failed'); return false; }
      setFiles((all) => ({ ...all, [key]: { ...all[key], draft: payload } }));
      if (key === viewKeyRef.current) reloadPreview = true;
    }
    setStatus('Saved');
    loadMeta();
    if (reloadPreview) setPv((v) => v + 1);
    return true;
  }

  function setFieldForKey(key, path, val) {
    const cur = filesRef.current[key];
    if (!cur) return;
    const nd = deepSet(cur.data, path, val);
    const nextFile = { ...cur, data: nd };
    filesRef.current = { ...filesRef.current, [key]: nextFile };
    setFiles((all) => ({ ...all, [key]: { ...all[key], data: nd } }));
    queueSave(key, nd);
  }
  function setField(path, val) {
    setFieldForKey(viewKeyRef.current, path, val);
  }
  function toggle(pk) {
    setExp((e) => { const c = new Set(e); c.has(pk) ? c.delete(pk) : c.add(pk); return c; });
  }
  function setHidden(id, on) {
    const list = new Set(data._hidden || []);
    on ? list.delete(id) : list.add(id);
    setField(['_hidden'], [...list]);
  }
  const secEdited = (paths) => f?.live && paths.some((p) => JSON.stringify(f.live[p]) !== JSON.stringify(f.data[p]));

  async function saveDraft() {
    clearTimeout(saveTimer.current);
    pendingSaves.current.set(view.key, filesRef.current[view.key]?.data ?? data);
    await flushSave();
  }
  async function publish() {
    clearTimeout(saveTimer.current);
    if (!(await flushSave())) return;
    setStatus('Publishing…');
    const r = await fetch('/api/content/' + view.key + '/publish', { method: 'POST' });
    if (r.status === 401) { window.location.href = '/admin/login?next=/admin'; return; }
    if (!r.ok) { setStatus(hasDraft ? 'Publish failed' : 'Nothing to publish'); return; }
    const d = await r.json();
    setFiles((all) => ({ ...all, [view.key]: { ...all[view.key], live: all[view.key].data, draft: null, rev: d.revision } }));
    setStatus('Published · revision ' + d.revision);
    loadMeta(); setPv((v) => v + 1);
  }
  async function discard() {
    if (!confirm('Discard the unpublished draft for ' + view.key + '?')) return;
    clearTimeout(saveTimer.current);
    pendingSaves.current.delete(view.key);
    await fetch('/api/content/' + view.key + '/publish', { method: 'DELETE' });
    setFiles((all) => ({ ...all, [view.key]: { ...all[view.key], data: all[view.key].live, draft: null } }));
    setStatus('Draft discarded'); loadMeta(); setPv((v) => v + 1);
    setHistOpen(false);
  }
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  const pageHref = PAGES.find((p) => p.key === view.key)?.href || '/';
  const siteImgs = images.filter((i) => !/m-(dark|light)-|logo/.test(i));
  const phoneImgs = images.filter((i) => /m-(dark|light)-/.test(i));

  const selSec = secs[sel];
  const onNewImg = (p) => setImages((all) => (all.includes(p) ? all : [p, ...all]));

  /* ---- preview <-> editor wiring ---- */
  function markSec(id) {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    doc.querySelectorAll('.wdsel').forEach((e) => e.classList.remove('wdsel'));
    if (id) doc.querySelector('[data-wdsec="' + id + '"]')?.classList.add('wdsel');
  }
  function scrollToSec(id) {
    const doc = frameRef.current?.contentDocument;
    const el = doc?.querySelector('[data-wdsec="' + id + '"]');
    if (el) {
      markSec(id);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  function pickSecId(id) {
    const i = secs.findIndex((x) => x.id === id);
    if (i >= 0) { setSel(i); setItab('content'); markSec(id); }
  }
  function selectSec(i) {
    setSel(i);
    setItab('content');
    scrollToSec(secs[i]?.id);
  }
  function wireFrame() {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    if (!doc.getElementById('wded')) {
      const st = doc.createElement('style');
      st.id = 'wded';
      st.textContent = '[data-wdsec]{cursor:pointer;position:relative}'
        + '[data-wdsec]:hover{outline:2px dashed rgba(83,177,255,.75);outline-offset:-3px}'
        + '.wdsel{outline:2px solid #53b1ff!important;outline-offset:-3px;box-shadow:0 0 0 5px rgba(83,177,255,.18)!important}';
      doc.head.appendChild(st);
    }
    doc.querySelectorAll('[data-wdsec]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pickSecId(el.dataset.wdsec);
      }, true);
    });
    setTimeout(() => markSec(selSec?.id), 300);
  }

  function startDrag(e) {
    e.preventDefault();
    const startY = e.clientY, startH = pvH;
    const move = (ev) => setPvH(Math.max(140, Math.min(startH + ev.clientY - startY, window.innerHeight - 320)));
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }

  return (
    <div style={s.app}>
      {/* ══ LEFT SIDEBAR ══ */}
      <aside style={s.side}>
        <div style={s.brand}>
          <img src="/images/site/logo.png" alt="" style={{ width: 26, height: 26 }} />
          <div><div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>WardenOS</div><div style={{ fontSize: 11, color: 'rgba(229,229,229,0.5)' }}>Site admin</div></div>
        </div>
        <div style={{ padding: '2px 8px' }}>
          <NavItem icon={I.grid} label="Overview" on={view.type === 'overview'} onClick={() => setView({ type: 'overview' })} />
        </div>
        <div style={s.navGroup}>Content</div>
        <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
          {PAGES.map((p) => (
            <NavItem key={p.key} icon={P_ICON[p.key]} label={p.label} count={countOf(p.key, files[p.key]?.data)} on={view.type === 'page' && view.key === p.key} onClick={() => { setView({ type: 'page', key: p.key }); setSel(0); setItab('content'); }} />
          ))}
        </div>
        <div style={s.navGroup}>Media</div>
        <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
          <NavItem icon={I.img} label="Screenshots" count={siteImgs.length} on={view.type === 'media' && view.filter === 'site'} onClick={() => setView({ type: 'media', filter: 'site' })} />
          <NavItem icon={I.phone} label="Phone app screens" count={phoneImgs.length} on={view.type === 'media' && view.filter === 'phone'} onClick={() => setView({ type: 'media', filter: 'phone' })} />
        </div>
        <div style={s.navGroup}>Site</div>
        <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
          <NavItem icon={I.nav} label="Navigation & footer" on={view.type === 'page' && view.key === 'site'} onClick={() => { setView({ type: 'page', key: 'site' }); setSel(0); setItab('content'); }} />
          <NavItem icon={I.seo} label="SEO & sharing" on={view.type === 'seo'} onClick={() => setView({ type: 'seo' })} />
          <NavItem icon={I.gear} label="Settings" on={view.type === 'settings'} onClick={() => setView({ type: 'settings' })} />
        </div>
        <div style={{ marginTop: 'auto', padding: 12, borderTop: '1px solid ' + B }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: C.accBg, border: '1px solid rgba(83,177,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: C.acc }}>E</span>
            <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 600 }}>Editor</div><div style={{ fontSize: 11, color: 'rgba(229,229,229,0.5)' }}>Content editor</div></div>
            <button title="Log out" onClick={logout} style={{ background: 'transparent', border: 0, color: 'rgba(229,229,229,0.5)', fontSize: 12 }}>⏻</button>
          </div>
        </div>
      </aside>

      {/* ══ MIDDLE ══ */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={s.top}>
          <span style={s.crumb}>
            <span style={s.crumbDim}>{view.type === 'page' ? (view.key === 'site' ? 'Site' : 'Pages') : humanize(view.type)} / </span>
            {view.type === 'page' ? (PAGES.find((p) => p.key === view.key)?.label || 'Navigation & footer') : view.type === 'media' ? (view.filter === 'phone' ? 'Phone app screens' : 'Screenshots') : humanize(view.type)}
          </span>
          {view.type === 'page' && (
            (dirty || hasDraft) ? (
              <span style={{ ...s.pill, color: C.warn, borderColor: 'rgba(224,168,84,0.4)' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.warn }} />
                Draft{nChanges ? ' · ' + nChanges + ' unpublished change' + (nChanges === 1 ? '' : 's') : ''}
              </span>
            ) : (
              <span style={{ ...s.pill, color: C.ok, borderColor: 'rgba(127,217,154,0.35)' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.ok }} />Live
              </span>
            )
          )}
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: C.ok, minWidth: 60, textAlign: 'right' }}>{status}</span>
            {view.type === 'page' && (
              <span style={{ position: 'relative' }}>
                <Ghost onClick={() => setHistOpen(!histOpen)}>◷ History</Ghost>
                {histOpen && (
                  <div style={{ position: 'absolute', right: 0, top: '110%', zIndex: 30, width: 320, background: '#0d0f11', border: '1px solid ' + B, borderRadius: 12, boxShadow: '0 20px 50px rgba(0,0,0,0.7)', padding: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(229,229,229,0.5)', marginBottom: 8 }}>PUBLISH HISTORY</div>
                    {(meta.log || []).filter((l) => l.key === view.key).slice(0, 8).map((l, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderTop: '1px solid ' + B, fontSize: 13 }}>
                        <span>Published revision {l.rev}</span><span style={{ color: 'rgba(229,229,229,0.5)' }}>{rel(l.at)}</span>
                      </div>
                    ))}
                    {!(meta.log || []).some((l) => l.key === view.key) && <div style={{ fontSize: 13, color: 'rgba(229,229,229,0.5)', padding: '8px 0' }}>No publishes yet.</div>}
                    {hasDraft && <button style={{ ...s.delBtn, width: '100%', marginTop: 10, padding: 8 }} onClick={discard}>Discard draft</button>}
                  </div>
                )}
              </span>
            )}
            {view.type === 'page' && view.key !== 'site' && <Ghost onClick={() => window.open(pageHref, '_blank')}>◉ Preview</Ghost>}
            {view.type === 'page' && dirty && <Ghost onClick={saveDraft}>Save draft</Ghost>}
            {view.type === 'page' && <button style={s.primary} onClick={publish} disabled={!dirty && !hasDraft}>✓ Publish changes</button>}
          </span>
        </div>

        {/* page tabs */}
        {view.type === 'page' && (
          <div style={s.tabs}>
            {PAGES.map((p) => <button key={p.key} style={s.ptab(view.key === p.key)} onClick={() => { setView({ type: 'page', key: p.key }); setSel(0); }}>{p.label}</button>)}
            <button style={s.ptab(view.key === 'site')} onClick={() => { setView({ type: 'page', key: 'site' }); setSel(0); }}>Navigation & footer</button>
          </div>
        )}

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* center column */}
          <div style={{ ...s.mid, padding: 20 }}>
            {view.type === 'overview' && (
              <>
                <h2 style={{ margin: '0 0 4px', fontWeight: 300, fontSize: 28 }}>Overview</h2>
                <p style={{ margin: '0 0 20px', color: 'rgba(229,229,229,0.6)', fontSize: 14 }}>Pick a page on the left, edit fields on the right, publish when ready.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 12 }}>
                  {[...PAGES, { key: 'site', label: 'Navigation & footer' }].map((p) => {
                    const fd = files[p.key];
                    return (
                      <button key={p.key} onClick={() => setView({ type: 'page', key: p.key })}
                        style={{ textAlign: 'left', padding: 18, borderRadius: 14, border: '1px solid ' + B, background: C.panel, color: C.ink }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 16, fontWeight: 600 }}>{p.label}</span>
                          {fd?.draft && <span style={s.badge}>Draft</span>}
                        </div>
                        <div style={{ marginTop: 6, fontSize: 12.5, color: 'rgba(229,229,229,0.55)' }}>
                          {fd ? (fd.rev ? 'Revision ' + fd.rev : 'Not published yet') : '…'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {view.type === 'media' && (
              <>
                <h2 style={{ margin: '0 0 4px', fontWeight: 300, fontSize: 28 }}>{view.filter === 'phone' ? 'Phone app screens' : 'Screenshots'}</h2>
                <p style={{ margin: '0 0 18px', color: 'rgba(229,229,229,0.6)', fontSize: 13.5 }}>Drop files into <span style={mono}>public/images/site/</span> and they appear here. Click a name to copy its path into an image field.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 12 }}>
                  {(view.filter === 'phone' ? phoneImgs : siteImgs).map((i) => (
                    <figure key={i} style={{ margin: 0, border: '1px solid ' + B, borderRadius: 12, overflow: 'hidden', background: C.panel }}>
                      <img src={i} alt="" style={{ display: 'block', width: '100%', height: view.filter === 'phone' ? 200 : 110, objectFit: 'cover', objectPosition: 'top' }} />
                      <button style={{ width: '100%', border: 0, background: 'transparent', color: '#8fcbff', fontSize: 11.5, padding: '8px 6px', ...mono }} onClick={() => navigator.clipboard?.writeText(i)}>{i.split('/').pop()}</button>
                    </figure>
                  ))}
                </div>
              </>
            )}

            {view.type === 'seo' && (
              <>
                <h2 style={{ margin: '0 0 4px', fontWeight: 300, fontSize: 28 }}>SEO & sharing</h2>
                <p style={{ margin: '0 0 18px', color: 'rgba(229,229,229,0.6)', fontSize: 13.5 }}>The title and description search engines and chat apps show for each page.</p>
                {PAGES.map((p) => {
                  const fd = files[p.key];
                  if (!fd) return null;
                  const seo = fd.data.seo || {};
                  const setSeo = (k, v) => setFieldForKey(p.key, ['seo', k], v);
                  return (
                    <div key={p.key} style={{ ...s.secCard, padding: 16, marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span style={{ fontWeight: 600 }}>{p.label}</span>
                        <a href={p.href} target="_blank" rel="noopener" style={{ fontSize: 12.5 }}>{p.href}</a>
                      </div>
                      <div style={s.field}>
                        <div style={s.flabel}><span>Title</span><span style={s.mini}>{(seo.title || '').length} / 60</span></div>
                        <input style={s.input} value={seo.title || ''} onChange={(e) => setSeo('title', e.target.value)} />
                      </div>
                      <div style={s.field}>
                        <div style={s.flabel}><span>Description</span><span style={s.mini}>{(seo.description || '').length} / 220</span></div>
                        <textarea style={s.area} rows={2} value={seo.description || ''} onChange={(e) => setSeo('description', e.target.value)} />
                      </div>
                      <div style={{ border: '1px solid ' + B, borderRadius: 9, padding: '10px 12px', background: '#08090b' }}>
                        <div style={{ fontSize: 12, color: '#7fa8d9' }}>{seo.title || 'Untitled'}</div>
                        <div style={{ fontSize: 11.5, color: '#5f9e6b' }}>wardenos.com{p.href}</div>
                        <div style={{ fontSize: 12, color: 'rgba(229,229,229,0.6)', marginTop: 2 }}>{clip(seo.description || '', 160)}</div>
                      </div>
                    </div>
                  );
                })}
                <p style={{ fontSize: 12.5, color: 'rgba(229,229,229,0.5)' }}>Changes here save as drafts — publish each page to make them live.</p>
              </>
            )}

            {view.type === 'settings' && (
              <>
                <h2 style={{ margin: '0 0 16px', fontWeight: 300, fontSize: 28 }}>Settings</h2>
                <div style={{ ...s.secCard, padding: 18, maxWidth: 560 }}>
                  <FieldCard title="Admin password">
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'rgba(229,229,229,0.7)' }}>
                      Change <span style={mono}>ADMIN_PASSWORD</span> in <span style={mono}>site/.env.local</span>, then restart the dev server.
                    </p>
                  </FieldCard>
                  <FieldCard title="Drafts & publishing">
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'rgba(229,229,229,0.7)' }}>
                      Edits save to draft files (<span style={mono}>content/.draft-*.json</span>) and never touch the live site until you press <b>Publish changes</b>. The preview above always shows your draft.
                    </p>
                  </FieldCard>
                  <FieldCard title="Raw files">
                    <p style={{ margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.6, color: 'rgba(229,229,229,0.7)' }}>Everything lives as JSON in <span style={mono}>site/content/</span> — you can also edit it directly or version it in git.</p>
                    <button style={s.delBtn} onClick={logout}>Log out of admin</button>
                  </FieldCard>
                </div>
              </>
            )}

            {view.type === 'page' && data && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden', gap: 0 }}>
                {/* live preview */}
                <div style={{ ...s.prevCard, marginBottom: 0, flex: pvMax ? '1 1 auto' : '0 0 auto', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderBottom: '1px solid ' + B, flex: '0 0 auto' }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Live preview</span>
                    <span style={{ fontSize: 12, color: 'rgba(229,229,229,0.5)' }}>Click a section in the page to edit it{hasDraft || dirty ? ' · draft' : ''}</span>
                    <span style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
                      {[['desktop', I.monitor], ['tablet', I.tablet], ['phone', I.phone]].map(([d, ic]) => (
                        <button key={d} style={{ ...s.tbtn, padding: '5px 10px', background: device === d ? 'rgba(83,177,255,0.14)' : 'transparent', color: device === d ? '#fff' : 'rgba(229,229,229,0.6)' }}
                          onClick={() => setDevice(d)} title={d}>
                          <Ico d={ic} s={15} />
                        </button>
                      ))}
                      <button style={{ ...s.tbtn, padding: '5px 10px' }} onClick={() => setPv((v) => v + 1)} title="Reload preview">⟳</button>
                      <button style={{ ...s.tbtn, padding: '5px 10px', background: pvMax ? 'rgba(83,177,255,0.14)' : 'transparent' }} onClick={() => setPvMax(!pvMax)} title={pvMax ? 'Shrink preview' : 'Enlarge preview'}>
                        <Ico d={I.expand} s={15} />
                      </button>
                    </span>
                  </div>
                  <div style={{ background: '#030405', padding: 14, display: 'flex', justifyContent: 'center', flex: pvMax ? '1 1 auto' : '0 0 auto', height: pvMax ? 'auto' : pvH, overflow: 'auto' }}>
                    <iframe
                      key={view.key + pv}
                      ref={frameRef}
                      onLoad={wireFrame}
                      src={'/admin/preview/' + (view.key === 'site' ? 'home' : view.key) + '?v=' + pv}
                      title="Page preview"
                      style={{ width: device === 'desktop' ? '100%' : device === 'tablet' ? 768 : 390, maxWidth: '100%', height: '100%', minHeight: device === 'phone' ? 620 : 0, border: '1px solid rgba(83,177,255,0.3)', borderRadius: 10, background: '#000' }}
                    />
                  </div>
                </div>

                {!pvMax && <div style={s.dragH} onMouseDown={startDrag} title="Drag to resize"><span style={{ width: 44, height: 4, borderRadius: 99, background: 'rgba(229,229,229,0.18)' }} /></div>}

                {/* sections list */}
                {!pvMax && (
                <div style={{ ...s.secCard, flex: '1 1 auto', minHeight: 120, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 14px', borderBottom: '1px solid ' + B, flex: '0 0 auto' }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Sections</span>
                    <span style={{ fontSize: 12, color: 'rgba(229,229,229,0.5)' }}>select to edit — switches show/hide on the site</span>
                  </div>
                  <div style={{ flex: 1, overflowY: 'auto' }}>
                  {secs.map((sec, i) => {
                    const hiddenSec = hidden.has(sec.id);
                    const edited = secEdited(sec.paths);
                    const on = i === sel;
                    return (
                      <div key={sec.id} style={{ ...s.secRow(on, hiddenSec), borderBottom: i === secs.length - 1 ? 0 : '1px solid ' + B, cursor: 'pointer' }}
                        onClick={() => selectSec(i)} role="button" tabIndex={0}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && selectSec(i)}>
                        <span style={s.secIcon}><Ico d={sec.icon} s={15} c={C.acc} /></span>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: 'block', fontSize: 14, fontWeight: 600, textDecoration: hiddenSec ? 'line-through' : 'none' }}>{sec.label}</span>
                          <span style={{ display: 'block', fontSize: 12, color: 'rgba(229,229,229,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{subOf(getPath(data, [sec.paths[0]])) || (sec.paths.length > 1 ? sec.paths.length + ' groups' : '')}</span>
                        </span>
                        {edited && <span style={s.badge}>Edited</span>}
                        {hiddenSec && <span style={{ ...s.badge, background: 'rgba(229,229,229,0.1)', color: 'rgba(229,229,229,0.55)' }}>Hidden</span>}
                        {sec.hide && (
                          <button type="button" role="switch" aria-checked={!hiddenSec} title={hiddenSec ? 'Show section' : 'Hide section'} style={s.sw(!hiddenSec)}
                            onClick={(e) => { e.stopPropagation(); setHidden(sec.id, !hiddenSec); }}>
                            <span style={s.swDot(!hiddenSec)} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  </div>
                </div>
                )}
              </div>
            )}
            {view.type === 'page' && !data && <p style={{ color: 'rgba(229,229,229,0.5)' }}>Loading…</p>}
          </div>

          {/* ══ RIGHT INSPECTOR ══ */}
          {view.type === 'page' && data && selSec && (
            <aside style={s.insp}>
              <div style={{ padding: '12px 14px 10px', borderBottom: '1px solid ' + B }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(229,229,229,0.4)', textTransform: 'uppercase' }}>Section</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginTop: 2 }}>{selSec.label}</div>
              </div>
              <div style={s.inspTabs}>
                {[['content', 'Content'], ['visibility', 'Visibility'], ['seo', 'SEO']].map(([id, l]) =>
                  id === 'visibility' && !selSec.hide ? null : (
                    <button key={id} style={s.itab(itab === id)} onClick={() => setItab(id)}>{l}</button>
                  ))}
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
                {itab === 'content' && selSec.paths.map((p) => (
                  <FieldCard key={`${view.key}:${selSec.id}:${p}`} title={selSec.paths.length > 1 ? humanize(p) : null}>
                    <Node name={p} v={getPath(data, [p])} path={[p]} set={setField} exp={exp} toggle={toggle} imgs={images} onNewImg={onNewImg} bare />
                  </FieldCard>
                ))}

                {itab === 'visibility' && selSec.hide && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>Show on site</span>
                      <button type="button" role="switch" aria-checked={!hidden.has(selSec.id)} style={s.sw(!hidden.has(selSec.id))}
                        onClick={() => setHidden(selSec.id, !hidden.has(selSec.id))}>
                        <span style={s.swDot(!hidden.has(selSec.id))} />
                      </button>
                    </div>
                    <p style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(229,229,229,0.6)' }}>
                      Hidden sections are removed from the page entirely — the rest of the page closes up around the gap.
                      Hiding is a draft change like any other: publish to make it live.
                    </p>
                  </>
                )}

                {itab === 'seo' && view.key !== 'site' && (
                  <>
                    <div style={s.field}>
                      <div style={s.flabel}><span>Search title</span><span style={s.mini}>{(data.seo?.title || '').length} / 60</span></div>
                      <input style={s.input} value={data.seo?.title || ''} onChange={(e) => setField(['seo', 'title'], e.target.value)} />
                    </div>
                    <div style={s.field}>
                      <div style={s.flabel}><span>Search description</span><span style={s.mini}>{(data.seo?.description || '').length} / 220</span></div>
                      <textarea style={s.area} rows={3} value={data.seo?.description || ''} onChange={(e) => setField(['seo', 'description'], e.target.value)} />
                    </div>
                    <div style={{ border: '1px solid ' + B, borderRadius: 9, padding: '10px 12px', background: '#050607' }}>
                      <div style={{ fontSize: 12, color: '#7fa8d9' }}>{data.seo?.title || 'Untitled'}</div>
                      <div style={{ fontSize: 11.5, color: '#5f9e6b' }}>wardenos.com{pageHref === '/' ? '' : pageHref}</div>
                      <div style={{ fontSize: 12, color: 'rgba(229,229,229,0.6)', marginTop: 2 }}>{clip(data.seo?.description || '', 160)}</div>
                    </div>
                  </>
                )}
                {itab === 'seo' && view.key === 'site' && (
                  <p style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(229,229,229,0.6)' }}>SEO fields live per page — pick a page tab, then open its SEO tab. Or use SEO & sharing in the sidebar to edit them all at once.</p>
                )}
              </div>
              <div style={{ padding: '10px 14px', borderTop: '1px solid ' + B, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(229,229,229,0.5)' }}>
                <span>{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
                <span>{f?.rev ? 'Revision ' + f.rev : 'Unpublished'}</span>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
