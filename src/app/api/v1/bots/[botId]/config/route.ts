import { NextRequest, NextResponse } from 'next/server';
import { getConfig, updateConfig } from '@/lib/webbot-store';

const validKeyboard = (value: unknown): value is string[][] => Array.isArray(value) && value.length <= 10 && value.every((row) => Array.isArray(row) && row.length <= 8 && row.every((item) => typeof item === 'string' && item.trim().length > 0 && item.trim().length <= 48));
function validEndpoint(value: string) { if (!value) return true; try { const url = new URL(value); return url.protocol === 'https:' && url.username === '' && url.password === ''; } catch { return false; } }

export const runtime = 'nodejs';
export async function GET(_request: NextRequest, { params }: { params: { botId: string } }) {
  try { const config = await getConfig(params.botId); return config ? NextResponse.json({ data: config }) : NextResponse.json({ error: { code: 'not_found', message: 'Bot tidak ditemukan.' } }, { status: 404 }); }
  catch { return NextResponse.json({ error: { code: 'storage_error', message: 'Konfigurasi tidak dapat dibaca.' } }, { status: 500 }); }
}
export async function PUT(request: NextRequest, { params }: { params: { botId: string } }) {
  const body = await request.json().catch(() => null) as { endpoint_url?: unknown; keyboard?: unknown } | null;
  const endpointUrl = typeof body?.endpoint_url === 'string' ? body.endpoint_url.trim() : '';
  if (!body || !validEndpoint(endpointUrl) || !validKeyboard(body.keyboard)) return NextResponse.json({ error: { code: 'invalid_request', message: 'endpoint_url harus URL HTTPS (atau kosong), dan keyboard harus matriks teks valid.' } }, { status: 400 });
  try { const result = await updateConfig(params.botId, { endpointUrl, keyboard: body.keyboard.map((row) => row.map((item) => item.trim())) }); return result ? NextResponse.json({ data: result }) : NextResponse.json({ error: { code: 'not_found', message: 'Bot tidak ditemukan.' } }, { status: 404 }); }
  catch { return NextResponse.json({ error: { code: 'storage_error', message: 'Konfigurasi tidak dapat disimpan.' } }, { status: 500 }); }
}
