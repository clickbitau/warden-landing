'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const KIND_INFO = {
  iso: {
    order: 0,
    badge: 'Recommended · PC, USB & VM',
    heading: 'PC, mini PC, or virtual machine',
    formatTag: 'warden-os.iso',
    usage: 'Bootable installer for real PCs (flash to a USB stick with balenaEtcher, or Rufus in DD mode) and VMs (Proxmox, VMware, ESXi, VirtualBox). Installs WardenOS onto your internal disk with ZFS so over-the-air updates work.',
    cta: 'Download .iso',
    icon: 'M4 5h16v11H4zM8 20h8M12 16v4',
    highlight: true,
  },
  deb: {
    order: 1,
    badge: 'Linux package',
    heading: 'An existing Debian or Ubuntu box',
    formatTag: '.deb package',
    usage: 'Keep your own OS. For people comfortable with Linux. Official over-the-air updates require the ZFS layout installed by the ISO.',
    cta: 'Download .deb',
    icon: 'M4 17l6-6-6-6M12 19h8',
    highlight: false,
  },
  img: {
    order: 2,
    badge: 'Legacy raw disk',
    heading: 'Pre-installed raw disk image',
    formatTag: 'warden-os.img',
    usage: 'Legacy pre-installed A/B disk image (not a USB installer and no ZFS). Use warden-os.iso instead for new installs and over-the-air updates.',
    cta: 'Download .img',
    icon: 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
    highlight: false,
  },
};

function formatSize(size) {
  if (typeof size === 'string' && size.trim()) return size.trim();
  if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) return 'Unknown size';
  if (size < 1024) return `${size} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let val = size / 1024;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  const digits = val >= 100 ? 0 : val >= 10 ? 1 : 2;
  return `${Number(val.toFixed(digits))} ${units[idx]}`;
}

function formatDate(raw) {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return new Intl.DateTimeFormat('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

function resolveDownloadUrl(url) {
  if (!url) return '#';
  const s = String(url).trim();
  if (/^https?:\/\//i.test(s) || s.startsWith('/')) return s;
  return `/dl/${s.replace(/^\.?\//, '')}`;
}

async function copyText(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback for non-HTTPS local origins
    }
  }
  if (typeof document === 'undefined') return false;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function sortFiles(files) {
  return [...files].sort((a, b) => {
    const ao = KIND_INFO[a?.kind]?.order ?? 99;
    const bo = KIND_INFO[b?.kind]?.order ?? 99;
    return ao - bo;
  });
}

function visibleFiles(files) {
  const list = Array.isArray(files) ? files : [];
  const hasIso = list.some((f) => f?.kind === 'iso');
  return sortFiles(hasIso ? list.filter((f) => f?.kind !== 'img') : list);
}

function ShaBox({ sha256, idKey, copiedKey, onCopy, label }) {
  const copied = copiedKey === idKey;
  return (
    <div style={{ marginTop: 14, padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(229,229,229,0.12)', background: '#070809' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(229,229,229,0.58)' }}>SHA-256</span>
        <button
          type="button"
          onClick={() => onCopy(idKey, sha256)}
          aria-label={`Copy SHA-256 checksum for ${label}`}
          style={{
            minHeight: 34,
            padding: '6px 12px',
            borderRadius: 999,
            border: '1px solid ' + (copied ? 'rgba(127,217,154,0.55)' : 'rgba(229,229,229,0.24)'),
            background: copied ? 'rgba(127,217,154,0.12)' : 'rgba(255,255,255,0.04)',
            color: copied ? '#7fd99a' : '#e6e6e6',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div style={{ marginTop: 6, fontFamily: "'JetBrains Mono',monospace", fontSize: 12, lineHeight: 1.5, color: 'rgba(229,229,229,0.78)', wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
        {sha256 || 'Unavailable'}
      </div>
    </div>
  );
}

export default function DownloadsPage() {
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'empty'
  const [latest, setLatest] = useState(null);
  const [versions, setVersions] = useState([]);
  const [olderOpen, setOlderOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [latestRes, versionsRes] = await Promise.all([
          fetch('/dl/latest.json', { cache: 'no-store' }),
          fetch('/dl/versions.json', { cache: 'no-store' }).catch(() => null),
        ]);

        if (!latestRes.ok) {
          if (!cancelled) setStatus('empty');
          return;
        }

        const latestData = await latestRes.json();
        if (!latestData || !Array.isArray(latestData.files) || latestData.files.length === 0) {
          if (!cancelled) setStatus('empty');
          return;
        }

        let earlier = [];
        if (versionsRes && versionsRes.ok) {
          try {
            const vData = await versionsRes.json();
            const list = Array.isArray(vData) ? vData : Array.isArray(vData?.versions) ? vData.versions : [];
            earlier = list.filter(
              (v) => v && v.version && v.version !== latestData.version && Array.isArray(v.files) && v.files.length > 0
            );
          } catch {
            earlier = [];
          }
        }

        if (!cancelled) {
          setLatest(latestData);
          setVersions(earlier);
          setStatus('ready');
        }
      } catch {
        if (!cancelled) setStatus('empty');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCopy(key, value) {
    if (!value) return;
    const ok = await copyText(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? '' : prev));
      }, 2000);
    }
  }

  const card = {
    padding: 'clamp(18px, 3vw, 26px)',
    borderRadius: 20,
    border: '1px solid rgba(229,229,229,0.14)',
    background: '#0d0e10',
    minWidth: 0,
    boxSizing: 'border-box',
  };

  return (
    <main style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', fontOpticalSizing: 'auto', WebkitFontSmoothing: 'antialiased' }}>

      {/* Hero */}
      <section style={{ background: 'radial-gradient(50% 80% at 50% 0%,rgba(0,112,209,0.22),rgba(0,0,0,0) 70%)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(30px,6vw,72px) var(--wd-g) 0', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#53b1ff' }}>Downloads</div>
          <h1 style={{ margin: '16px auto 0', fontWeight: 300, fontSize: 'clamp(38px,5vw,64px)', lineHeight: 1.05, maxWidth: '18ch' }}>
            Get WardenOS
          </h1>
          <p style={{ margin: '18px auto 0', fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '58ch' }}>
            Free for a home or single site. Use the installer ISO for any PC, mini PC, or virtual machine — or the Debian package for an existing Linux box.
          </p>
          <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, fontSize: 14 }}>
            <Link href="/install" style={{ fontWeight: 600 }}>Read the 3-step install guide →</Link>
            <span style={{ color: 'rgba(229,229,229,0.35)' }}>·</span>
            <Link href="/hardware" style={{ fontWeight: 600 }}>What hardware works →</Link>
          </div>
        </div>
      </section>

      {/* Main release / preparing area */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(28px,5vw,52px) var(--wd-g) 0' }}>
        {status === 'loading' && (
          <div role="status" aria-live="polite" style={{ ...card, textAlign: 'center', padding: '44px 24px' }}>
            <div style={{ fontSize: 16, fontWeight: 600 }}>Checking available releases…</div>
            <p style={{ margin: '8px 0 0', fontSize: 14.5, color: 'rgba(229,229,229,0.65)' }}>
              Fetching the latest release manifest and checksums.
            </p>
          </div>
        )}

        {status === 'empty' && (
          <div role="status" aria-live="polite" style={{ ...card, border: '1px solid rgba(83,177,255,0.35)', background: 'radial-gradient(80% 90% at 50% 0%,rgba(0,112,209,0.14),rgba(0,0,0,0) 60%),#0d0e10', padding: 'clamp(28px,5vw,48px) clamp(20px,4vw,36px)', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, border: '1px solid rgba(83,177,255,0.35)', background: 'rgba(0,112,209,0.12)', fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8fcbff' }}>
              Release status
            </div>
            <h2 style={{ margin: '18px auto 0', fontWeight: 300, fontSize: 'clamp(26px,3.4vw,38px)', lineHeight: 1.15 }}>
              Downloads are being prepared — check back soon
            </h2>
            <p style={{ margin: '14px auto 0', fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)', maxWidth: '58ch' }}>
              Release builds and verified SHA-256 checksums are not published at this address yet. Once available, you will find the bootable installer ISO (<code style={{ fontFamily: "'JetBrains Mono',monospace" }}>.iso</code> for USB sticks, PCs, and virtual machines) and <code style={{ fontFamily: "'JetBrains Mono',monospace" }}>.deb</code> package right here.
            </p>
            <div style={{ marginTop: 26, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <Link href="/install" style={{ minHeight: 48, borderRadius: 999, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 15, padding: '12px 24px', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                See install steps
              </Link>
              <Link href="/hardware" style={{ minHeight: 48, borderRadius: 999, border: '1px solid rgba(229,229,229,0.3)', color: '#fff', fontWeight: 700, fontSize: 15, padding: '12px 24px', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                Check hardware requirements
              </Link>
            </div>
          </div>
        )}

        {status === 'ready' && latest && (
          <>
            {/* Current version header */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '18px 22px', borderRadius: 16, border: '1px solid rgba(83,177,255,0.35)', background: '#0b1521' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px', minWidth: 0 }}>
                <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '4px 10px', borderRadius: 999, background: 'rgba(83,177,255,0.16)', color: '#8fcbff' }}>
                  Latest release
                </span>
                <span style={{ fontSize: 20, fontWeight: 600 }}>
                  {latest.product || 'WardenOS'} {latest.version}
                </span>
              </div>
              {latest.releasedAt && (
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13.5, color: 'rgba(229,229,229,0.72)' }}>
                  Released {formatDate(latest.releasedAt)}
                </div>
              )}
            </div>

            {/* Download cards */}
            <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))', gap: 14 }}>
              {visibleFiles(latest.files).map((file, idx) => {
                const knownInfo = KIND_INFO[file.kind];
                const info = knownInfo || {
                  badge: file.kind ? String(file.kind).toUpperCase() : 'Download',
                  heading: file.label || file.name || 'WardenOS download',
                  formatTag: file.name || '',
                  usage: file.note || '',
                  cta: 'Download',
                  icon: 'M12 3v12m0 0l-4-4m4 4l4-4M4 21h16',
                  highlight: false,
                };
                const idKey = `latest-${file.kind || idx}-${file.name || idx}`;
                const href = resolveDownloadUrl(file.url);
                const sizeText = formatSize(file.size);

                return (
                  <article
                    key={idKey}
                    id={file.kind || undefined}
                    style={{
                      ...card,
                      border: info.highlight ? '1.5px solid rgba(83,177,255,0.55)' : card.border,
                      background: info.highlight ? 'linear-gradient(180deg,#0b1a2b,#0d0e10)' : card.background,
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <span style={{ width: 48, height: 48, borderRadius: 13, background: info.highlight ? '#0070d1' : 'rgba(83,177,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={info.highlight ? '#fff' : '#53b1ff'} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={info.icon}></path>
                        </svg>
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 600, padding: '5px 10px', borderRadius: 999, border: '1px solid ' + (info.highlight ? 'rgba(83,177,255,0.5)' : 'rgba(229,229,229,0.2)'), color: info.highlight ? '#cfe6ff' : '#d6d6d6', textAlign: 'right' }}>
                        {info.badge}
                      </span>
                    </div>

                    <h2 style={{ margin: '18px 0 0', fontSize: 21, fontWeight: 600, lineHeight: 1.25 }}>
                      {info.heading}
                    </h2>
                    {!knownInfo && file.label && file.label !== info.heading && (
                      <div style={{ marginTop: 4, fontSize: 13.5, fontWeight: 600, color: '#8fcbff' }}>
                        {file.label}
                      </div>
                    )}

                    <p style={{ margin: '10px 0 0', fontSize: 14.5, lineHeight: 1.55, color: 'rgba(229,229,229,0.74)' }}>
                      {info.usage}
                    </p>
                    {!knownInfo && file.note && file.note !== info.usage && (
                      <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.5, color: 'rgba(229,229,229,0.6)' }}>
                        {file.note}
                      </p>
                    )}

                    <div style={{ marginTop: 'auto', paddingTop: 18 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, padding: '10px 12px', borderRadius: 12, background: '#070809', border: '1px solid rgba(229,229,229,0.12)' }}>
                        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, color: '#e6e6e6', wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                          {file.name || info.formatTag}
                        </span>
                        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 600, color: '#8fcbff', flex: '0 0 auto' }}>
                          {sizeText}
                        </span>
                      </div>

                      <ShaBox
                        sha256={file.sha256}
                        idKey={idKey}
                        copiedKey={copiedKey}
                        onCopy={handleCopy}
                        label={file.name || info.formatTag}
                      />

                      <a
                        href={href}
                        download={file.name || undefined}
                        aria-label={`Download ${file.name || info.formatTag}`}
                        style={{
                          marginTop: 14,
                          width: '100%',
                          boxSizing: 'border-box',
                          minHeight: 48,
                          borderRadius: 999,
                          background: '#0070d1',
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: 15,
                          padding: '12px 20px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textDecoration: 'none',
                        }}
                      >
                        {info.cta}
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Release notes */}
            {latest.notes && (latest.notes.title || (Array.isArray(latest.notes.changes) && latest.notes.changes.length > 0)) && (
              <div style={{ marginTop: 22, ...card }}>
                <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#53b1ff' }}>
                  Release notes
                </div>
                <h2 style={{ margin: '10px 0 0', fontSize: 22, fontWeight: 600 }}>
                  {latest.notes.title || `WardenOS ${latest.version}`}
                </h2>
                {Array.isArray(latest.notes.changes) && latest.notes.changes.length > 0 && (
                  <ul style={{ margin: '14px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, lineHeight: 1.55, color: 'rgba(229,229,229,0.82)' }}>
                    {latest.notes.changes.map((chg, i) => (
                      <li key={i} style={{ display: 'flex', gap: 12 }}>
                        <span style={{ color: '#53b1ff', flex: '0 0 auto' }}>•</span>
                        <span>{chg}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Earlier versions (collapsed by default) */}
            {versions.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <button
                  type="button"
                  onClick={() => setOlderOpen(!olderOpen)}
                  aria-expanded={olderOpen}
                  aria-controls="wd-earlier-versions"
                  style={{
                    width: '100%',
                    padding: '18px 22px',
                    borderRadius: 16,
                    border: '1px solid rgba(229,229,229,0.16)',
                    background: '#0d0e10',
                    color: '#fff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 16,
                    textAlign: 'left',
                  }}
                >
                  <span>
                    <span style={{ fontSize: 17, fontWeight: 600 }}>Earlier versions</span>
                    <span style={{ marginLeft: 10, fontFamily: "'JetBrains Mono',monospace", fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>
                      ({versions.length})
                    </span>
                  </span>
                  <span style={{ flex: '0 0 28px', height: 28, borderRadius: '50%', border: '1px solid rgba(83,177,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, color: '#53b1ff' }}>
                    {olderOpen ? '−' : '+'}
                  </span>
                </button>

                {olderOpen && (
                  <div id="wd-earlier-versions" style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {versions.map((ver) => (
                      <div key={ver.version} style={card}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, paddingBottom: 14, borderBottom: '1px solid rgba(229,229,229,0.1)' }}>
                          <span style={{ fontSize: 18, fontWeight: 600 }}>
                            {latest.product || 'WardenOS'} {ver.version}
                          </span>
                          {ver.releasedAt && (
                            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, color: 'rgba(229,229,229,0.6)' }}>
                              {formatDate(ver.releasedAt)}
                            </span>
                          )}
                        </div>
                        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {visibleFiles(ver.files).map((f, fi) => {
                            const info = KIND_INFO[f.kind];
                            const oldKey = `old-${ver.version}-${f.kind || fi}-${f.name || fi}`;
                            return (
                              <div key={oldKey} style={{ padding: 14, borderRadius: 14, border: '1px solid rgba(229,229,229,0.1)', background: '#08090b' }}>
                                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                                  <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                                    <div style={{ fontSize: 14.5, fontWeight: 600, color: '#fff' }}>
                                      {info?.heading || f.label || f.name}
                                    </div>
                                    <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontFamily: "'JetBrains Mono',monospace", fontSize: 12.5, color: 'rgba(229,229,229,0.72)' }}>
                                      <span style={{ wordBreak: 'break-all', overflowWrap: 'anywhere' }}>{f.name}</span>
                                      <span style={{ color: '#8fcbff' }}>{formatSize(f.size)}</span>
                                    </div>
                                  </div>
                                  <a
                                    href={resolveDownloadUrl(f.url)}
                                    download={f.name || undefined}
                                    style={{
                                      minHeight: 40,
                                      padding: '8px 18px',
                                      borderRadius: 999,
                                      background: '#0070d1',
                                      color: '#fff',
                                      fontSize: 13.5,
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      textDecoration: 'none',
                                      flex: '0 0 auto',
                                    }}
                                  >
                                    {info?.cta || 'Download'}
                                  </a>
                                </div>
                                {f.sha256 && (
                                  <ShaBox
                                    sha256={f.sha256}
                                    idKey={oldKey}
                                    copiedKey={copiedKey}
                                    onCopy={handleCopy}
                                    label={`${ver.version} ${f.name}`}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* UEFI requirement & platform notes */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '24px var(--wd-g) clamp(55px,6vw,130px)' }}>
        <div style={{ ...card, border: '1px solid rgba(224,168,84,0.4)', background: 'rgba(224,168,84,0.06)' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#e0a854' }}>
            Good to know · UEFI required
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.65, color: '#f0dcc0', maxWidth: '78ch' }}>
            The installed system needs UEFI. On a PC or mini PC, enable UEFI boot in BIOS/firmware before booting the installer USB. In a virtual machine (Proxmox, VMware, ESXi or VirtualBox), set the BIOS to OVMF (UEFI) and attach an EFI disk — SeaBIOS can start the installer, but it cannot boot the finished install.
          </p>
          <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.6, color: 'rgba(240,220,192,0.82)', maxWidth: '78ch' }}>
            Images and packages are for 64-bit Intel and AMD (x86_64) systems, not ARM boards such as a Raspberry Pi. Need step-by-step setup help?{' '}
            <Link href="/install" style={{ color: '#8fcbff', fontWeight: 600 }}>Follow the install guide →</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
