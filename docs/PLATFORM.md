# WebBot Platform

WebBot adalah channel bot milik sendiri: pengguna membuka bot lewat WebBot Web atau widget situs, sedangkan developer menjalankan logic bot di server mereka.

## Arsitektur

```text
WebBot Web / Widget → WebBot API → update HTTPS ke server developer
server developer → WebBot API → pesan muncul di WebBot Web / Widget
```

## API key

Setiap bot menerima API key dengan bentuk `wb_live_...`. Simpan key **hanya** pada environment server developer. WebBot tidak akan menampilkan token lengkap kembali setelah dibuat.

## Mengirim pesan

```bash
curl -X POST https://api-domain-anda/v1/messages \
  -H 'Authorization: Bearer wb_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{"bot_id":"bot_demo_01","chat_id":"chat_123","text":"Halo dari bot!"}'
```

## Menerima update

Daftarkan URL HTTPS server Anda. WebBot akan mengirim JSON update berisi `id`, `type`, `bot_id`, `chat`, dan `message`. Verifikasi signature webhook sebelum memproses update; endpoint demo belum menerapkan delivery worker/database karena itu membutuhkan konfigurasi penyimpanan dan secret produksi.

## Widget

Widget memuat bot berdasarkan handle, misalnya `@tokokelas`. Widget produksi harus meminta session chat singkat dari backend WebBot, bukan memasukkan API key bot di JavaScript publik.
