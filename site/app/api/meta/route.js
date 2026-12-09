import { NextResponse } from 'next/server';
import { getMeta, getDraft, CONTENT_KEYS } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET() {
  const meta = getMeta();
  return NextResponse.json({
    revisions: meta.revisions || {},
    log: meta.log || [],
    drafts: Object.fromEntries(CONTENT_KEYS.map((k) => [k, !!getDraft(k)])),
  });
}
