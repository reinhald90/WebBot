# WebBot

WebBot adalah fondasi platform bot milik sendiri. Dashboard Next.js menyediakan pembuatan bot, konfigurasi endpoint HTTPS, keyboard, serta chat sandbox persisten. Server bot developer mengirim balasan melalui REST API menggunakan API key yang tersimpan hanya di backend mereka.

> WebBot bukan integrasi Telegram atau WhatsApp.

## Jalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Data lokal disimpan pada `.webbot-data/store.json` (diabaikan Git dan berisi hash API key, bukan key mentah). Untuk mengubah lokasi penyimpanan:

```bash
WEBBOT_DATA_DIR=/lokasi/aman npm run dev
```

## Alur integrasi

1. Buat bot melalui dashboard dan **simpan API key yang hanya tampil sekali**.
2. Masukkan endpoint HTTPS server Anda pada tab **Koneksi API**; URL tersebut disimpan sebagai konfigurasi.
3. Kirim pesan dari server developer ke sandbox/platform:

```bash
curl -X POST http://localhost:3000/api/v1/messages \
  -H 'Authorization: Bearer wb_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{"bot_id":"bot_xxx","chat_id":"workspace_sandbox","text":"Halo dari server!"}'
```

4. Pesan akan muncul di tab **Uji bot**. Pesan user di sandbox tersedia dari `GET /api/v1/bots/:botId/chats/:chatId/messages`.

## API tersedia

- `GET /api/v1/bots` — daftar bot dashboard.
- `POST /api/v1/bots` — membuat bot. Respons `201` memuat `api_key` sekali saja.
- `GET` / `PUT /api/v1/bots/:botId/config` — membaca/menyimpan `endpoint_url` HTTPS dan keyboard.
- `GET` / `POST /api/v1/bots/:botId/chats/:chatId/messages` — riwayat dan pesan pengguna sandbox.
- `POST /api/v1/messages` — pesan bot dengan header `Authorization: Bearer wb_live_...`. `bot_id` harus cocok dengan pemilik key.

SDK TypeScript tersedia di `packages/webbot-sdk`. Atur `WEBBOT_API_BASE_URL` pada server bot bila URL API bukan `http://localhost:3000/api/v1`.

## Validasi

```bash
npx tsc --noEmit
npm run build
```

## Batasan sebelum produksi

Implementasi ini ditujukan untuk fondasi/pengembangan lokal. Ia belum menyediakan login dan otorisasi dashboard, PostgreSQL, penguncian transaksi untuk banyak proses, rate limit, queue/retry webhook, delivery webhook terverifikasi signature, observability, atau audit log. Jangan gunakan penyimpanan file lokal ini untuk multi-instance atau data produksi sensitif; pindahkan ke database dan secret manager terlebih dahulu.
# WebBot
