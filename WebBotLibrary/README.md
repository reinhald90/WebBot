# WebBotLibrary

Library resmi untuk memakai WebBot dari service Node.js/TypeScript atau Python di VPS maupun container/panel.

## Konfigurasi bersama

```bash
export WEBBOT_API_KEY=wb_live_xxx
export WEBBOT_API_BASE_URL=https://webbot.zestansoft.my.id/api/v1
```

API key hanya disimpan sebagai environment variable/secret server. Jangan masukkan ke browser, Git, atau log.

## Node.js / TypeScript

```ts
import { WebBotClient } from './index.ts';
const client = new WebBotClient(process.env.WEBBOT_API_KEY!, { baseUrl: process.env.WEBBOT_API_BASE_URL });
const result = await client.sendMessage({ bot_id: 'bot_xxx', chat_id: 'user-42', text: 'Halo dari VPS' });
console.log(result.id, result.status);
```

Node minimal 18 karena memakai `fetch` bawaan.

## Python

```python
import os, sys
sys.path.insert(0, 'WebBotLibrary/python')
from webbot_library import WebBotClient
client = WebBotClient(os.environ['WEBBOT_API_KEY'])
client.send_message('bot_xxx', 'user-42', 'Halo dari Python')
```

Python client tidak membutuhkan dependency eksternal.

## Panel / Ptrecodyl

Library ini dapat dijalankan pada server/container yang menyediakan Node atau Python:

1. Upload source service dan folder `WebBotLibrary`.
2. Set `WEBBOT_API_KEY` dan `WEBBOT_API_BASE_URL` pada environment/secret variable panel.
3. Jalankan service Node atau Python sesuai entrypoint aplikasi.
4. Jangan menaruh token di command line yang tampil pada process list.

Belum ada API panel Ptrecodyl di repository ini. Jika panel yang dimaksud adalah Pterodactyl, integrasi provisioning/startup memerlukan URL panel, versi API, dan format startup yang digunakan; jangan menebak atau memasukkan kredensial ke source.
