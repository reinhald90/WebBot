# WebBot

WebBot adalah fondasi platform bot milik sendiri. Pengguna membuka bot melalui WebBot Web atau widget situs; developer menjalankan logic bot pada server mereka melalui WebBot API dan SDK.

> WebBot bukan integrasi Telegram atau WhatsApp.

## Yang tersedia pada fondasi ini

- WebBot Web: direktori bot, chat sandbox, command/action keyboard, console, dan tutorial.
- REST API demo: `GET/POST /api/v1/bots` dan `POST /api/v1/messages`.
- Format API key WebBot: `wb_live_...`.
- SDK TypeScript dasar di `packages/webbot-sdk`.
- Dokumentasi model platform pada [`docs/PLATFORM.md`](docs/PLATFORM.md).

## Model integrasi

```text
WebBot Web / widget → WebBot Platform → update ke server developer
server developer → WebBot API → balasan ke user
```

API key bot harus disimpan hanya di environment server developer—jangan ditaruh di browser/widget publik.

## Menjalankan

```bash
npm install
npm run dev
```

## Validasi produksi

```bash
npx tsc --noEmit
npm run build
```

## Batasan fondasi saat ini

Route API saat ini adalah demonstrasi tervalidasi dan belum memakai database atau queue delivery. Sebelum produksi perlu ditambah: autentikasi pengguna, PostgreSQL, hashing/enkripsi API key, session chat, rate limit, signature webhook, worker retry, observability, dan audit log.
