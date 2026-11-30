"""Small dependency-free WebBot API client for Python 3.9+."""
from __future__ import annotations

import json
import os
from dataclasses import dataclass
from typing import Any, Dict, List, Optional
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


@dataclass
class SentMessage:
    id: str
    status: str
    bot_id: str
    chat_id: str
    text: str
    created_at: str
    raw: Dict[str, Any]


class WebBotAPIError(RuntimeError):
    def __init__(self, status: int, code: Optional[str], message: str):
        super().__init__(message)
        self.status = status
        self.code = code


class WebBotClient:
    def __init__(self, api_key: str, base_url: Optional[str] = None, timeout: float = 15.0):
        if not api_key or not api_key.startswith(("wb_live_", "wb_test_")):
            raise ValueError("api_key harus berupa wb_live_... atau wb_test_...")
        self.api_key = api_key
        self.base_url = (base_url or os.getenv("WEBBOT_API_BASE_URL", "https://webbot.zestansoft.my.id/api/v1")).rstrip("/")
        self.timeout = timeout

    def send_message(
        self,
        bot_id: str,
        chat_id: str,
        text: str,
        *,
        keyboard: Optional[List[List[str]]] = None,
        rich: Optional[Dict[str, Any]] = None,
        buttons: Optional[List[Dict[str, Any]]] = None,
    ) -> SentMessage:
        payload: Dict[str, Any] = {"bot_id": bot_id, "chat_id": chat_id, "text": text}
        if keyboard is not None:
            payload["keyboard"] = keyboard
        if rich is not None:
            payload["rich"] = rich
        if buttons is not None:
            payload["buttons"] = buttons
        request = Request(
            f"{self.base_url}/messages",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urlopen(request, timeout=self.timeout) as response:
                body = json.loads(response.read().decode("utf-8"))
        except HTTPError as error:
            try:
                body = json.loads(error.read().decode("utf-8"))
            except (ValueError, UnicodeDecodeError):
                body = {}
            detail = body.get("error", {})
            raise WebBotAPIError(error.code, detail.get("code"), detail.get("message", "WebBot API request failed")) from error
        except URLError as error:
            raise WebBotAPIError(0, "network_error", str(error.reason)) from error
        message = body.get("data", {})
        return SentMessage(
            id=message.get("id", ""), status=message.get("status", ""), bot_id=message.get("botId", bot_id),
            chat_id=message.get("chatId", chat_id), text=message.get("text", text),
            created_at=message.get("createdAt", ""), raw=message,
        )

    def send_native_message(self, bot_id: str, chat_id: str, text: str, **kwargs: Any) -> SentMessage:
        return self.send_message(bot_id, chat_id, text, **kwargs)

    def send_rich_message(self, bot_id: str, chat_id: str, text: str, rich: Dict[str, Any], **kwargs: Any) -> SentMessage:
        return self.send_message(bot_id, chat_id, text, rich=rich, **kwargs)

    def send_buttons(self, bot_id: str, chat_id: str, text: str, buttons: List[Dict[str, Any]], **kwargs: Any) -> SentMessage:
        return self.send_message(bot_id, chat_id, text, buttons=buttons, **kwargs)
