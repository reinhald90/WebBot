import { NextRequest, NextResponse } from 'next/server';
import { addMessage, getBot, listMessages } from '@/lib/webbot-store';

export const runtime = 'nodejs';
export async function GET(_request: NextRequest, { params }: { params: { botId: string; chatId: string } }) {
  try { if (!await getBot(params.botId)) return NextResponse.json({ error: { code: 'not_found', message: 'Bot tidak ditemukan.' } }, { status: 404 }); return NextResponse.json({ data: await listMessages(params.botId, params.chatId), object: 'list' }); }
  catch { return NextResponse.json({ error: { code: 'storage_error', message: 'Riwayat chat tidak dapat dibaca.' } }, { status: 500 }); }
}
export async function POST(request: NextRequest, { params }: { params: { botId: string; chatId: string } }) {
  const body = await request.json().catch(() => null) as { text?: unknown } | null;
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > 4000) return NextResponse.json({ error: { code: 'invalid_request', message: 'text wajib berisi 1-4000 karakter.' } }, { status: 400 });
  try { if (!await getBot(params.botId)) return NextResponse.json({ error: { code: 'not_found', message: 'Bot tidak ditemukan.' } }, { status: 404 }); return NextResponse.json({ data: await addMessage({ botId: params.botId, chatId: params.chatId, from: 'user', text, status: 'received' }) }, { status: 201 }); }
  catch { return NextResponse.json({ error: { code: 'storage_error', message: 'Pesan tidak dapat disimpan.' } }, { status: 500 }); }
}
