import { NextRequest, NextResponse } from 'next/server';
import { addMessage, authenticate } from '@/lib/webbot-store';

type Payload = { bot_id?: unknown; chat_id?: unknown; text?: unknown; keyboard?: unknown };
const validKeyboard = (value: unknown): value is string[][] => Array.isArray(value) && value.length <= 10 && value.every((row) => Array.isArray(row) && row.length <= 8 && row.every((item) => typeof item === 'string' && item.trim().length > 0 && item.length <= 48));

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const token = request.headers.get('authorization')?.match(/^Bearer\s+(wb_(?:live|test)_[A-Za-z0-9_-]+)$/)?.[1];
  if (!token) return NextResponse.json({ error: { code: 'unauthorized', message: 'Gunakan Authorization: Bearer wb_live_...' } }, { status: 401 });
  const bot = await authenticate(token);
  if (!bot) return NextResponse.json({ error: { code: 'unauthorized', message: 'WebBot API key tidak valid.' } }, { status: 401 });
  const body = await request.json().catch(() => null) as Payload | null;
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!body || body.bot_id !== bot.id || typeof body.chat_id !== 'string' || !body.chat_id.trim() || !text || text.length > 4000 || (body.keyboard !== undefined && !validKeyboard(body.keyboard))) return NextResponse.json({ error: { code: 'invalid_request', message: 'bot_id harus sesuai API key; chat_id, text (1-4000 karakter), dan keyboard harus valid.' } }, { status: 400 });
  try {
    const message = await addMessage({ botId: bot.id, chatId: body.chat_id.trim(), from: 'bot', text, keyboard: body.keyboard, status: 'queued' });
    return NextResponse.json({ data: message }, { status: 202 });
  } catch { return NextResponse.json({ error: { code: 'storage_error', message: 'Pesan tidak dapat diantrekan.' } }, { status: 500 }); }
}
