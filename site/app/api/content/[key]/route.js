import { NextResponse } from 'next/server';
import { getContent, getDraft, saveDraft, isValidKey, getMeta } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { key } = await params;
  if (!isValidKey(key)) return NextResponse.json({ error: 'Unknown content key' }, { status: 404 });
  const mode = new URL(req.url).searchParams.get('mode');
  const live = getContent(key);
  const draft = getDraft(key);
  if (mode === 'both') {
    return NextResponse.json({ live, draft, revision: getMeta().revisions[key] || 0 });
  }
  return NextResponse.json(draft ?? live);
}

export async function PUT(req, { params }) {
  const { key } = await params;
  if (!isValidKey(key)) return NextResponse.json({ error: 'Unknown content key' }, { status: 404 });
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Body must be valid JSON' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Content must be a JSON object' }, { status: 400 });
  }
  saveDraft(key, body);
  return NextResponse.json({ ok: true, key, draft: true });
}
