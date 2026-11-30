# WebBot Platform

WebBot adalah fondasi platform bot milik sendiri. Proyek ini dipisahkan menjadi dashboard Next.js dan layanan REST API mandiri agar keduanya dapat dikembangkan maupun dideploy secara independen.

> WebBot bukan integrasi Telegram atau WhatsApp.

## Struktur proyek

```text
WebBot/
├── Backend/                 # REST API Node.js untuk platform
│   ├── src/server.ts        # Server dan routing API v1
│   └── src/store.ts         # Penyimpanan lokal pengembangan
├── src/                     # Dashboard Next.js
├── packages/webbot-sdk/     # SDK TypeScript untuk server bot
└── .env.example             # Konfigurasi URL API frontend
```

## Jalankan lokal

Gunakan dua terminal.

**1. Backend API**

```bash
cd Backend
npm install
cp .env.example .env
npm run dev
```

Backend berjalan pada `http://localhost:4000` dan memiliki health check `GET /health`.

**2. Dashboard frontend**

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Secara default dashboard menggunakan `http://localhost:4000/api/v1`. Atur `NEXT_PUBLIC_WEBBOT_API_URL` bila API berada di URL lain.

## Alur integrasi

1. Buat bot di dashboard dan **simpan API key yang hanya tampil sekali**.
2. Masukkan endpoint HTTPS server Anda pada **Koneksi API**.
3. Kirim pesan dari server developer ke platform menggunakan API key:

```bash
curl -X POST http://localhost:4000/api/v1/messages \
  -H 'Authorization: Bearer wb_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{"bot_id":"bot_xxx","chat_id":"workspace_sandbox","text":"Halo dari server!"}'
```

4. Gunakan **Sandbox** untuk menyimpan pesan pengguna dan memeriksa balasan server.

## API v1

- `GET`, `POST /api/v1/bots`
- `GET`, `PUT /api/v1/bots/:botId/config`
- `GET`, `POST /api/v1/bots/:botId/chats/:chatId/messages`
- `POST /api/v1/messages` — memakai header `Authorization: Bearer wb_live_...`

SDK tersedia untuk Node.js/TypeScript di `packages/webbot-sdk` dan Python di `packages/webbot-python`. Keduanya memakai token yang sama melalui `Authorization: Bearer`.

### Node.js / TypeScript

```ts
import { WebBotClient } from './packages/webbot-sdk/index.js';
const client = new WebBotClient(process.env.WEBBOT_API_KEY!);
await client.sendMessage({ bot_id: 'bot_xxx', chat_id: 'customer-42', text: 'Halo dari Node.js!' });
```

### Python

```python
import os, sys
sys.path.insert(0, 'packages/webbot-python')
from webbot_client import WebBotClient
client = WebBotClient(os.environ['WEBBOT_API_KEY'])
client.send_message('bot_xxx', 'customer-42', 'Halo dari Python!')
```

Atur `WEBBOT_API_BASE_URL=http://localhost:4000/api/v1` pada server bot bila URL API berbeda. API key hanya ditampilkan sekali ketika bot dibuat; simpan sebagai secret server dan jangan masukkan ke frontend, Git, atau log.

## Validasi

```bash
# frontend
npx tsc --noEmit
npm run build

# backend
cd Backend
npm run check
```

## Catatan keamanan dan produksi

API key disimpan dalam bentuk hash SHA-256 dan data file lokal ditulis atomik dengan izin ketat. Namun penyimpanan JSON hanya untuk pengembangan/satu proses. Sebelum produksi, tambahkan database transaksional, login dan otorisasi dashboard, secret manager, rate limit, audit log, antrean/retry webhook, signature delivery, observability, backup, serta deployment HTTPS di belakang reverse proxy.
