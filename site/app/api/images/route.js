import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

// Lists every image available under /images/site so the admin UI can
// show which paths can be assigned to a section's "img"/"src" fields.
export async function GET() {
  const dir = path.join(process.cwd(), 'public', 'images', 'site');
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => !f.startsWith('.')).sort()
    : [];
  return NextResponse.json({ images: files.map((f) => `/images/site/${f}`) });
}

const OK_EXT = new Set(['webp', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'avif']);

export async function POST(req) {
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file attached' }, { status: 400 });
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!OK_EXT.has(ext)) {
    return NextResponse.json({ error: 'Only webp, png, jpg, gif, svg or avif files' }, { status: 400 });
  }
  const name = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+/, '') || ('upload.' + ext);
  const dir = path.join(process.cwd(), 'public', 'images', 'site');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ ok: true, path: `/images/site/${name}` });
}
