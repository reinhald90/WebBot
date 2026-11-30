import { NextRequest, NextResponse } from 'next/server';

type Payload = { bot_id?: unknown; chat_id?: unknown; text?: unknown; keyboard?: unknown };

export async function POST(request: NextRequest) {
  const key = request.headers.get('authorization');
  if (!key?.startsWith('Bearer wb_')) return NextResponse.json({ error: { code: 'unauthorized', message: 'Use a WebBot server API key.' } }, { status: 401 });
  const body = await request.json().catch(() => null) as Payload | null;
  if (!body || typeof body.bot_id !== 'string' || typeof body.chat_id !== 'string' || typeof body.text !== 'string' || !body.text.trim()) return NextResponse.json({ error: { code: 'invalid_request', message: 'bot_id, chat_id and non-empty text are required.' } }, { status: 400 });
  return NextResponse.json({ data: { id: `msg_${crypto.randomUUID().slice(0, 12)}`, bot_id: body.bot_id, chat_id: body.chat_id, text: body.text.trim(), status: 'queued', created_at: new Date().toISOString() } }, { status: 202 });
}
