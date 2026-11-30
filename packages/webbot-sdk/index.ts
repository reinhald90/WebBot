export type WebBotUpdate = { id: string; type: 'message' | 'command' | 'button'; bot_id: string; chat: { id: string; user_id: string }; message: { text: string }; received_at: string };
export type NativeButton = { label: string; value: string; url?: string; style?: 'primary' | 'secondary' };
export type RichCard = { title: string; description: string; image_url?: string; action_label?: string; action_url?: string };
export type SendMessage = { bot_id: string; chat_id: string; text: string; keyboard?: string[][]; rich?: RichCard; buttons?: NativeButton[] };
export type SentMessage = { id: string; status: string; botId: string; chatId: string; text: string; keyboard?: string[][]; rich?: RichCard; buttons?: NativeButton[]; createdAt: string };
type ErrorResponse = { error?: { code?: string; message?: string } };

export class WebBotApiError extends Error { constructor(public readonly status: number, public readonly code?: string, message = 'WebBot API request failed') { super(message); this.name = 'WebBotApiError'; } }
export class WebBotClient {
  constructor(private readonly apiKey: string, private readonly baseUrl = process.env.WEBBOT_API_BASE_URL || 'https://webbot.zestansoft.my.id/api/v1') {}
  async sendMessage(message: SendMessage): Promise<SentMessage> { const response = await fetch(`${this.baseUrl.replace(/\/$/, '')}/messages`, { method: 'POST', headers: { authorization: `Bearer ${this.apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify(message) }); const payload = await response.json().catch(() => ({})) as ErrorResponse & { data?: SentMessage }; if (!response.ok) throw new WebBotApiError(response.status, payload.error?.code, payload.error?.message); return payload.data as SentMessage; }
  async sendNativeMessage(input: Omit<SendMessage, 'rich' | 'buttons'>) { return this.sendMessage(input); }
  async sendRichMessage(input: Omit<SendMessage, 'rich'> & { rich: RichCard }) { return this.sendMessage(input); }
  async sendButtons(input: Omit<SendMessage, 'buttons'> & { buttons: NativeButton[] }) { return this.sendMessage(input); }
}
export const isWebBotUpdate = (value: unknown): value is WebBotUpdate => { if (!value || typeof value !== 'object') return false; const update = value as Partial<WebBotUpdate>; return typeof update.id === 'string' && typeof update.bot_id === 'string' && !!update.chat && typeof update.chat.id === 'string' && !!update.message && typeof update.message.text === 'string'; };
