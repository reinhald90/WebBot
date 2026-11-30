import { NextRequest, NextResponse } from 'next/server';
import { createBot, listBots } from '@/lib/webbot-store';

export const runtime = 'nodejs';

export async function GET() {
  try { return NextResponse.json({ data: await listBots(), object: 'list' }); }
  catch { return NextResponse.json({ error: { code: 'storage_error', message: 'Data bot tidak dapat dibaca.' } }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { name?: unknown; handle?: unknown } | null;
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const handle = typeof body?.handle === 'string' ? body.handle.trim().toLowerCase() : '';
  if (!name || name.length > 80 || !/^@[a-z0-9_]{3,32}$/.test(handle)) return NextResponse.json({ error: { code: 'invalid_request', message: 'name (1-80 karakter) dan handle (@, 3-32 huruf/angka/_) wajib valid.' } }, { status: 400 });
  try {
    const result = await createBot(name, handle);
    return NextResponse.json({ data: { ...result.bot, api_key: result.apiKey, api_key_hint: result.apiKeyHint } }, { status: 201 });
  } catch (error) {
    if ((error as Error).message === 'HANDLE_EXISTS') return NextResponse.json({ error: { code: 'handle_taken', message: 'Handle bot sudah dipakai.' } }, { status: 409 });
    return NextResponse.json({ error: { code: 'storage_error', message: 'Bot tidak dapat dibuat.' } }, { status: 500 });
  }
}
