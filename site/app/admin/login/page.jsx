'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const params = useSearchParams();

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw }),
    });
    if (r.ok) {
      router.push(params.get('next') || '/admin');
    } else {
      setErr('Wrong password');
      setBusy(false);
    }
  }

  const input = { width: '100%', boxSizing: 'border-box', minHeight: 52, padding: '10px 18px', borderRadius: 12, border: '1px solid rgba(83,177,255,0.4)', background: '#0b0c0d', color: '#fff', font: 'inherit', fontSize: 16, outline: 'none' };

  return (
    <form onSubmit={submit} style={{ width: '100%', maxWidth: 380, padding: 36, borderRadius: 20, border: '1px solid rgba(229,229,229,0.16)', background: '#0d0e10' }}>
      <img src="/images/site/logo.png" alt="" style={{ width: 40, height: 40 }} />
      <h1 style={{ margin: '16px 0 6px', fontWeight: 300, fontSize: 30 }}>Content admin</h1>
      <p style={{ margin: '0 0 24px', fontSize: 14.5, color: 'rgba(229,229,229,0.65)', lineHeight: 1.6 }}>
        Enter the admin password to edit site content. Set it in <code style={{ fontFamily: "'JetBrains Mono',monospace" }}>.env.local</code> as <code style={{ fontFamily: "'JetBrains Mono',monospace" }}>ADMIN_PASSWORD</code>.
      </p>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" autoFocus style={input} />
      {err && <div style={{ marginTop: 10, fontSize: 14, color: '#f07178' }}>{err}</div>}
      <button type="submit" disabled={busy} style={{ marginTop: 18, width: '100%', minHeight: 50, borderRadius: 999, border: 0, background: '#0070d1', color: '#fff', fontWeight: 700, fontSize: 16 }}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      <a href="/" style={{ display: 'block', marginTop: 18, textAlign: 'center', fontSize: 14, fontWeight: 600 }}>← Back to site</a>
    </form>
  );
}

export default function AdminLogin() {
  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: 'Inter,system-ui,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
