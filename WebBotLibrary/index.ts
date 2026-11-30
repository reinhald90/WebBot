export type NativeButton = { label: string; value: string; url?: string; style?: 'primary' | 'secondary' };
export type RichCard = { title: string; description: string; image_url?: string; action_label?: string; action_url?: string };
export type SendMessage = { bot_id: string; chat_id: string; text: string; keyboard?: string[][]; rich?: RichCard; buttons?: NativeButton[] };
export type SentMessage = { id: string; status: string; botId: string; chatId: string; text: string; keyboard?: string[][]; rich?: unknown; buttons?: NativeButton[]; createdAt: string };

type ErrorPayload = { error?: { code?: string; message?: string } };
export class WebBotError extends Error { constructor(public readonly status: number, public readonly code: string | undefined, message: string) { super(message); this.name = 'WebBotError'; } }

export class WebBotClient {
  private readonly baseUrl: string;
  constructor(private readonly apiKey: string, options: { baseUrl?: string; timeoutMs?: number } = {}) {
    if (!/^wb_(live|test)_[A-Za-z0-9_-]+$/.test(apiKey)) throw new Error('apiKey harus berupa wb_live_... atau wb_test_...');
    this.baseUrl = (options.baseUrl || process.env.WEBBOT_API_BASE_URL || 'https://webbot.zestansoft.my.id/api/v1').replace(/\/$/, '');
    this.timeoutMs = options.timeoutMs ?? 15000;
  }
  private readonly timeoutMs: number;
  async sendMessage(input: SendMessage): Promise<SentMessage> {
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(`${this.baseUrl}/messages`, { method: 'POST', headers: { authorization: `Bearer ${this.apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify(input), signal: controller.signal });
      const payload = await response.json().catch(() => ({})) as ErrorPayload & { data?: SentMessage };
      if (!response.ok) throw new WebBotError(response.status, payload.error?.code, payload.error?.message || 'WebBot API request failed');
      if (!payload.data) throw new WebBotError(response.status, 'invalid_response', 'WebBot API mengembalikan respons tidak valid.');
      return payload.data;
    } finally { clearTimeout(timer); }
  }
  sendNativeMessage(input: Omit<SendMessage, 'rich' | 'buttons'>) { return this.sendMessage(input); }
  sendRichMessage(input: Omit<SendMessage, 'rich'> & { rich: RichCard }) { return this.sendMessage(input); }
  sendButtons(input: Omit<SendMessage, 'buttons'> & { buttons: NativeButton[] }) { return this.sendMessage(input); }
}
