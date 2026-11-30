export type WebBotUpdate = { id: string; type: 'message' | 'command' | 'button'; bot_id: string; chat: { id: string; user_id: string }; message: { text: string }; received_at: string };
export type SendMessage = { bot_id: string; chat_id: string; text: string; keyboard?: string[][] };

export class WebBotClient {
  constructor(private readonly apiKey: string, private readonly baseUrl = 'https://api.webbot.example/v1') {
    if (!apiKey.startsWith('wb_')) throw new Error('WebBot API key must start with wb_');
  }
  async sendMessage(message: SendMessage) {
    const response = await fetch(`${this.baseUrl}/messages`, { method: 'POST', headers: { authorization: `Bearer ${this.apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify(message) });
    if (!response.ok) throw new Error(`WebBot API error: ${response.status}`);
    return response.json() as Promise<{ data: { id: string; status: string } }>;
  }
}

export function isWebBotUpdate(value: unknown): value is WebBotUpdate {
  if (!value || typeof value !== 'object') return false;
  const update = value as Partial<WebBotUpdate>;
  return typeof update.id === 'string' && typeof update.bot_id === 'string' && !!update.chat && typeof update.chat.id === 'string' && !!update.message && typeof update.message.text === 'string';
}
