# WebBot

Dashboard web untuk mengatur, mengetes, dan mendokumentasikan bot milik pengguna. WebBot **bukan server bot** dan tidak menggantikan backend Telegram/WhatsApp pengguna.

## Fitur

- Workspace bot bergaya aplikasi pesan, tanpa meniru merek tertentu.
- Daftar beberapa bot dan status koneksi.
- Test chat browser untuk mencoba alur pesan sebelum live.
- Keyboard/action builder untuk quick replies.
- Form endpoint API/webhook server pengguna.
- Tutorial integrasi Telegram dan WhatsApp Cloud API.
- Desain mobile-first.

## Keamanan token

Jangan menaruh token bot Telegram, WhatsApp access token, atau secret produksi di frontend/browser. Simpan token di environment variable server Anda, lalu buat endpoint HTTPS backend sebagai proxy webhook/API.

## Menjalankan

```bash
npm install
npm run dev
```

Lalu buka `http://localhost:3000`.

## Produksi

```bash
npx tsc --noEmit
npm run build
npm start
```
