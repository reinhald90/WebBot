import { NextRequest, NextResponse } from 'next/server';
import { addMessage, authenticate } from '@/lib/webbot-store';

type Payload = { bot_id?: unknown; chat_id?: unknown; text?: unknown; keyboard?: unknown; rich?: unknown; buttons?: unknown };
const validKeyboard = (value: unknown): value is string[][] =>
  Array.isArray(value) && value.length <= 10 && value.every((row) => Array.isArray(row) && row.length <= 8 && row.every((item) => typeof item === 'string' && item.trim().length > 0 && item.length <= 48));
const publicUrlIsValid = (v: unknown) => {
  if (typeof v !== 'string' || v.length > 2048) return false;
  try { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.password; } catch { return false; }
};
const validRich = (v: unknown): v is { title: string; description: string; image_url?: string; action_label?: string; action_url?: string } => {
  if (!v || typeof v !== 'object') return false;
  const x = v as Record<string, unknown>;
  return typeof x.title === 'string' && x.title.trim().length > 0 && x.title.trim().length <= 100
    && typeof x.description === 'string' && x.description.trim().length > 0 && x.description.trim().length <= 500
    && (x.image_url === undefined || publicUrlIsValid(x.image_url))
    && (x.action_label === undefined || (typeof x.action_label === 'string' && x.action_label.trim().length > 0 && x.action_label.trim().length <= 48))
    && (x.action_url === undefined || publicUrlIsValid(x.action_url));
};
const validButtons = (v: unknown): v is { label: string; value: string; url?: string; style?: 'primary' | 'secondary' }[] =>
  Array.isArray(v) && v.length <= 6 && v.every((item) => {
    if (!item || typeof item !== 'object') return false;
    const x = item as Record<string, unknown>;
    return typeof x.label === 'string' && x.label.trim().length > 0 && x.label.trim().length <= 48
      && typeof x.value === 'string' && x.value.trim().length > 0 && x.value.trim().length <= 128
      && (x.url === undefined || publicUrlIsValid(x.url))
      && (x.style === undefined || x.style === 'primary' || x.style === 'secondary');
  });

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const token = request.headers.get('authorization')?.match(/^Bearer\s+(wb_(?:live|test)_[A-Za-z0-9_-]+)$/)?.[1];
  if (!token) return NextResponse.json({ error: { code: 'unauthorized', message: 'Gunakan Authorization: Bearer wb_live_...' } }, { status: 401 });
  const bot = await authenticate(token);
  if (!bot) return NextResponse.json({ error: { code: 'unauthorized', message: 'WebBot API key tidak valid.' } }, { status: 401 });

  const body = await request.json().catch(() => null) as Payload | null;
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!body || body.bot_id !== bot.id || typeof body.chat_id !== 'string' || !body.chat_id.trim() || !text || text.length > 4000
    || (body.keyboard !== undefined && !validKeyboard(body.keyboard))
    || (body.rich !== undefined && !validRich(body.rich))
    || (body.buttons !== undefined && !validButtons(body.buttons))) {
    return NextResponse.json({ error: { code: 'invalid_request', message: 'bot_id harus sesuai API key; chat_id, text (1-4000), keyboard, rich, atau buttons tidak valid.' } }, { status: 400 });
  }

  try {
    const rich = body.rich ? { title: body.rich.title.trim(), description: body.rich.description.trim(), imageUrl: body.rich.image_url, actionLabel: body.rich.action_label?.trim(), actionUrl: body.rich.action_url } : undefined;
    const buttons = body.buttons?.map((b) => ({ label: b.label.trim(), value: b.value.trim(), url: b.url, style: b.style }));
    const message = await addMessage({ botId: bot.id, chatId: body.chat_id.trim(), from: 'bot', text, keyboard: body.keyboard, rich, buttons, status: 'queued' });
    return NextResponse.json({ data: message }, { status: 202 });
  } catch {
    return NextResponse.json({ error: { code: 'storage_error', message: 'Pesan tidak dapat diantrekan.' } }, { status: 500 });
  }
}
