# WebBot Backend

Layanan API mandiri untuk WebBot Platform. Backend ini mempertahankan kontrak `/api/v1` dashboard dan SDK, sementara frontend Next.js berjalan terpisah di folder induk.

## Jalankan lokal

```bash
cd Backend
npm install
cp .env.example .env
npm run dev
```

API tersedia di `http://localhost:4000`, dengan pemeriksaan layanan pada `GET /health`.

## Konfigurasi

| Variabel | Default | Kegunaan |
| --- | --- | --- |
| `PORT` | `4000` | Port HTTP backend. |
| `WEBBOT_DASHBOARD_ORIGIN` | `http://localhost:3000` | Satu origin dashboard yang diizinkan oleh CORS. |
| `WEBBOT_DATA_DIR` | `./.webbot-data` | Lokasi data file lokal untuk pengembangan. |

## Endpoint

- `GET`, `POST /api/v1/bots`
- `GET`, `PUT /api/v1/bots/:botId/config`
- `GET`, `POST /api/v1/bots/:botId/chats/:chatId/messages`
- `POST /api/v1/messages` — membutuhkan `Authorization: Bearer wb_live_...`

API key hanya muncul sekali ketika bot dibuat dan yang disimpan adalah hash SHA-256. File store ditulis atomik dengan izin file `0600`.

## Batasan produksi

Penyimpanan JSON ini hanya cocok untuk pengembangan/satu proses. Sebelum produksi, gunakan database transaksional, autentikasi dashboard, secret manager, rate limiting, audit log, antrean webhook/retry, observability, dan deployment HTTPS melalui reverse proxy.
