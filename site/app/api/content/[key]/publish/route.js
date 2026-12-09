import { NextResponse } from 'next/server';
import { publishDraft, discardDraft, isValidKey, getMeta } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function POST(req, { params }) {
  const { key } = await params;
  if (!isValidKey(key)) return NextResponse.json({ error: 'Unknown content key' }, { status: 404 });
  const ok = publishDraft(key);
  if (!ok) return NextResponse.json({ error: 'No draft to publish' }, { status: 400 });
  return NextResponse.json({ ok: true, key, revision: getMeta().revisions[key] });
}

export async function DELETE(req, { params }) {
  const { key } = await params;
  if (!isValidKey(key)) return NextResponse.json({ error: 'Unknown content key' }, { status: 404 });
  discardDraft(key);
  return NextResponse.json({ ok: true, key });
}
