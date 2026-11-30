import { NextRequest, NextResponse } from 'next/server';

function authorized(request: NextRequest) { return request.headers.get('authorization')?.startsWith('Bearer wb_'); }

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: { code: 'unauthorized', message: 'Use Authorization: Bearer wb_live_...' } }, { status: 401 });
  return NextResponse.json({ data: [{ id: 'bot_demo_01', handle: '@tokokelas', name: 'Toko Kelas Bot', status: 'online' }], object: 'list' });
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: { code: 'unauthorized', message: 'Invalid WebBot API key' } }, { status: 401 });
  const body = await request.json().catch(() => null) as { name?: unknown; handle?: unknown } | null;
  if (!body || typeof body.name !== 'string' || typeof body.handle !== 'string' || !/^@[a-z0-9_]{3,32}$/i.test(body.handle)) return NextResponse.json({ error: { code: 'invalid_request', message: 'name and handle (@3-32 letters/numbers/_) are required' } }, { status: 400 });
  return NextResponse.json({ data: { id: `bot_${crypto.randomUUID().slice(0, 8)}`, name: body.name.trim(), handle: body.handle.toLowerCase(), api_key_hint: 'wb_live_••••••••' } }, { status: 201 });
}
