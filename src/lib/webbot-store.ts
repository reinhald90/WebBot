import { createHash, randomBytes, randomUUID } from 'crypto';
import { mkdir, readFile, rename, writeFile } from 'fs/promises';
import path from 'path';

export type BotStatus = 'online' | 'draft';
export type Bot = { id: string; name: string; handle: string; status: BotStatus; initial: string; apiKeyHash: string; createdAt: string; updatedAt: string };
export type BotConfig = { botId: string; endpointUrl: string; keyboard: string[][]; updatedAt: string };
export type ChatMessage = { id: string; botId: string; chatId: string; from: 'user' | 'bot'; text: string; keyboard?: string[][]; status: 'received' | 'queued'; createdAt: string };
type Store = { bots: Bot[]; configs: BotConfig[]; messages: ChatMessage[] };

const dataDir = process.env.WEBBOT_DATA_DIR || path.join(process.cwd(), '.webbot-data');
const dataFile = path.join(dataDir, 'store.json');
const emptyStore = (): Store => ({ bots: [], configs: [], messages: [] });
const hashKey = (value: string) => createHash('sha256').update(value).digest('hex');

async function load(): Promise<Store> {
  try {
    const parsed = JSON.parse(await readFile(dataFile, 'utf8')) as Partial<Store>;
    return { bots: Array.isArray(parsed.bots) ? parsed.bots : [], configs: Array.isArray(parsed.configs) ? parsed.configs : [], messages: Array.isArray(parsed.messages) ? parsed.messages : [] };
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyStore();
    throw error;
  }
}

async function save(store: Store) {
  await mkdir(dataDir, { recursive: true });
  const temporaryFile = `${dataFile}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  await rename(temporaryFile, dataFile);
}

export function publicBot(bot: Bot) {
  const { apiKeyHash: _apiKeyHash, ...result } = bot;
  return result;
}

export function apiKeyHint(key: string) { return `${key.slice(0, 8)}••••••••`; }

export async function listBots() { return (await load()).bots.map(publicBot); }
export async function getBot(id: string) { const bot = (await load()).bots.find((item) => item.id === id); return bot ? publicBot(bot) : null; }

export async function createBot(name: string, handle: string) {
  const store = await load();
  if (store.bots.some((bot) => bot.handle === handle)) throw new Error('HANDLE_EXISTS');
  const now = new Date().toISOString();
  const apiKey = `wb_live_${randomBytes(24).toString('hex')}`;
  const bot: Bot = { id: `bot_${randomUUID().replace(/-/g, '').slice(0, 12)}`, name, handle, status: 'draft', initial: name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase() || 'WB', apiKeyHash: hashKey(apiKey), createdAt: now, updatedAt: now };
  store.bots.push(bot);
  store.configs.push({ botId: bot.id, endpointUrl: '', keyboard: [], updatedAt: now });
  await save(store);
  return { bot: publicBot(bot), apiKey, apiKeyHint: apiKeyHint(apiKey) };
}

export async function authenticate(apiKey: string) {
  const bot = (await load()).bots.find((item) => item.apiKeyHash === hashKey(apiKey));
  return bot ?? null;
}

export async function getConfig(botId: string) {
  const store = await load();
  return store.configs.find((config) => config.botId === botId) ?? null;
}

export async function updateConfig(botId: string, input: { endpointUrl: string; keyboard: string[][] }) {
  const store = await load();
  const bot = store.bots.find((item) => item.id === botId);
  if (!bot) return null;
  const now = new Date().toISOString();
  const config = { botId, ...input, updatedAt: now };
  const index = store.configs.findIndex((item) => item.botId === botId);
  if (index === -1) store.configs.push(config); else store.configs[index] = config;
  bot.status = input.endpointUrl ? 'online' : 'draft';
  bot.updatedAt = now;
  await save(store);
  return { bot: publicBot(bot), config };
}

export async function listMessages(botId: string, chatId: string) {
  return (await load()).messages.filter((message) => message.botId === botId && message.chatId === chatId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function addMessage(input: Omit<ChatMessage, 'id' | 'createdAt'>) {
  const store = await load();
  const message: ChatMessage = { ...input, id: `msg_${randomUUID().replace(/-/g, '').slice(0, 16)}`, createdAt: new Date().toISOString() };
  store.messages.push(message);
  await save(store);
  return message;
}
