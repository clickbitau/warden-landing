import { NextResponse } from 'next/server';
import { CONTENT_KEYS } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ keys: CONTENT_KEYS });
}
