# WebBot Python client

Client Python 3.9+ tanpa dependency eksternal untuk mengirim pesan melalui WebBot API.

```python
from webbot_client import WebBotClient, WebBotAPIError

client = WebBotClient("wb_live_xxx", base_url="http://localhost:4000/api/v1")
message = client.send_message("bot_xxx", "customer-42", "Halo dari Python!")
print(message.id, message.status)
```

API key wajib disimpan sebagai secret server, bukan di browser, repository, atau log. Anda juga dapat memakai environment variable:

```bash
export WEBBOT_API_KEY=wb_live_xxx
export WEBBOT_API_BASE_URL=https://webbot.zestansoft.my.id/api/v1
```

```python
import os
from webbot_client import WebBotClient

client = WebBotClient(os.environ["WEBBOT_API_KEY"])
client.send_rich_message(
    "bot_xxx", "customer-42", "Pesan dengan kartu",
    {"title": "Pesanan siap", "description": "Pesanan Anda sedang dikirim."},
)
```

`WebBotAPIError` menyediakan `status` dan `code` untuk penanganan error.
