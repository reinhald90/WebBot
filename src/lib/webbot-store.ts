import { createHash, randomBytes, randomUUID } from 'crypto';
import { mkdir, readFile, rename, writeFile } from 'fs/promises';
import path from 'path';

export type BotStatus = 'online' | 'draft';
export type NativeButton = { label: string; value: string; url?: string; style?: 'primary' | 'secondary' };
export type RichCard = { title: string; description: string; imageUrl?: string; actionLabel?: string; actionUrl?: string };

export type Bot = {
  id: string;
  name: string;
  handle: string;
  status: BotStatus;
  initial: string;
  apiKeyHash: string;
  createdAt: string;
  updatedAt: string;
  isPublic?: boolean;
  isOfficial?: boolean;
  description?: string;
  category?: string;
  capabilities?: string[];
};

export type BotConfig = { botId: string; endpointUrl: string; keyboard: string[][]; updatedAt: string };
export type ChatMessage = {
  id: string;
  botId: string;
  chatId: string;
  from: 'user' | 'bot';
  text: string;
  keyboard?: string[][];
  buttons?: NativeButton[];
  rich?: RichCard;
  status: 'received' | 'queued';
  createdAt: string;
};
type Store = { bots: Bot[]; configs: BotConfig[]; messages: ChatMessage[] };

const dataDir = process.env.WEBBOT_DATA_DIR || path.join(process.cwd(), '.webbot-data');
const dataFile = path.join(dataDir, 'store.json');
const emptyStore = (): Store => ({ bots: [], configs: [], messages: [] });
const hashKey = (value: string) => createHash('sha256').update(value).digest('hex');
const initials = (name: string) => name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase() || 'WB';

async function load(): Promise<Store> {
  try {
    const parsed = JSON.parse(await readFile(dataFile, 'utf8')) as Partial<Store>;
    return {
      bots: Array.isArray(parsed.bots) ? parsed.bots : [],
      configs: Array.isArray(parsed.configs) ? parsed.configs : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyStore();
    throw error;
  }
}

async function save(store: Store) {
  await mkdir(dataDir, { recursive: true, mode: 0o700 });
  const temporaryFile = `${dataFile}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  await rename(temporaryFile, dataFile);
}

export function publicBot(bot: Bot) {
  const { apiKeyHash: _apiKeyHash, ...result } = bot;
  return result;
}

export async function listBots() { return (await load()).bots.map(publicBot); }
export async function listPublicBots() { return (await load()).bots.filter((bot) => bot.isPublic).map(publicBot); }
export async function getBot(id: string) { const bot = (await load()).bots.find((item) => item.id === id); return bot ? publicBot(bot) : null; }
export async function getPublicBot(id: string) { const bot = (await load()).bots.find((item) => item.id === id && item.isPublic); return bot ? publicBot(bot) : null; }

export async function createBot(name: string, handle: string, profile: { isPublic?: boolean; description?: string; category?: string; capabilities?: string[] } = {}) {
  const store = await load();
  if (store.bots.some((bot) => bot.handle === handle)) throw new Error('HANDLE_EXISTS');
  const now = new Date().toISOString();
  const apiKey = `wb_live_${randomBytes(24).toString('hex')}`;
  const bot: Bot = {
    id: `bot_${randomUUID().replace(/-/g, '').slice(0, 12)}`,
    name,
    handle,
    status: 'draft',
    initial: initials(name),
    apiKeyHash: hashKey(apiKey),
    createdAt: now,
    updatedAt: now,
    isPublic: profile.isPublic ?? true,
    description: profile.description ?? '',
    category: profile.category ?? 'Umum',
    capabilities: profile.capabilities ?? [],
  };
  store.bots.push(bot);
  store.configs.push({ botId: bot.id, endpointUrl: '', keyboard: [], updatedAt: now });
  await save(store);
  return { bot: publicBot(bot), apiKey, apiKeyHint: `${apiKey.slice(0, 8)}••••••••` };
}

export async function ensureOfficialBot() {
  const store = await load();
  const existing = store.bots.find((bot) => bot.handle === '@webbot_official');
  if (existing) return publicBot(existing);
  const now = new Date().toISOString();
  const bot: Bot = {
    id: `bot_${randomUUID().replace(/-/g, '').slice(0, 12)}`,
    name: 'WebBot Official',
    handle: '@webbot_official',
    status: 'online',
    initial: 'WO',
    apiKeyHash: hashKey(`official_${randomBytes(32).toString('hex')}`),
    createdAt: now,
    updatedAt: now,
    isPublic: true,
    isOfficial: true,
    description: 'Asisten resmi untuk mengenal WebBot Platform, membuat bot, dan memulai percakapan native.',
    category: 'Produktivitas',
    capabilities: ['Panduan platform', 'Membuat bot', 'Chat native', 'Rich messages'],
  };
  store.bots.push(bot);
  store.configs.push({ botId: bot.id, endpointUrl: '', keyboard: [['Mulai', 'Buat bot'], ['Fitur WebBot', 'Bantuan']], updatedAt: now });
  await save(store);
  return publicBot(bot);
}

export async function authenticate(apiKey: string) {
  return (await load()).bots.find((item) => item.apiKeyHash === hashKey(apiKey)) ?? null;
}

export async function getConfig(botId: string) {
  return (await load()).configs.find((config) => config.botId === botId) ?? null;
}

export async function updateConfig(botId: string, input: { endpointUrl: string; keyboard: string[][] }) {
  const store = await load();
  const bot = store.bots.find((item) => item.id === botId);
  if (!bot) return null;
  const now = new Date().toISOString();
  const config: BotConfig = { botId, ...input, updatedAt: now };
  const index = store.configs.findIndex((item) => item.botId === botId);
  if (index === -1) store.configs.push(config); else store.configs[index] = config;
  bot.status = input.endpointUrl || bot.isOfficial ? 'online' : 'draft';
  bot.updatedAt = now;
  await save(store);
  return { bot: publicBot(bot), config };
}

export async function updateProfile(botId: string, profile: { isPublic: boolean; description: string; category: string; capabilities: string[] }) {
  const store = await load();
  const bot = store.bots.find((item) => item.id === botId);
  if (!bot) return null;
  Object.assign(bot, profile, { updatedAt: new Date().toISOString() });
  await save(store);
  return publicBot(bot);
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

export async function officialReply(botId: string, chatId: string, text: string) {
  const bot = await getBot(botId);
  if (!bot?.isOfficial) return null;
  const lower = text.toLowerCase();
  const response = lower.includes('buat') || lower.includes('bot')
    ? { text: 'Untuk membuat bot, buka Dashboard lalu pilih “Buat bot baru”. Isi nama dan handle, simpan API key di server Anda, kemudian aktifkan profil publik.', rich: { title: 'Buat bot Anda', description: 'Bot baru bisa dijadikan publik dan memiliki halaman chat sendiri.', actionLabel: 'Buka dashboard', actionUrl: '/' }, buttons: [{ label: 'Buka Dashboard', value: 'dashboard', url: '/', style: 'primary' as const }] }
    : lower.includes('fitur') || lower.includes('rich')
    ? { text: 'WebBot menyediakan chat native, bot publik, action keyboard, API pesan, rich card, dan native button. Kemampuan AI eksternal perlu dihubungkan dengan provider/model pilihan Anda.', rich: { title: 'Fitur platform', description: 'Native chat · Bot publik · API · Keyboard · Rich message · Native button' } }
    : { text: 'Halo! Saya WebBot Official. Saya bisa membantu Anda memahami platform, membuat bot, atau menjelaskan fitur WebBot. Pilih salah satu tombol di bawah atau kirim pertanyaan.', rich: { title: 'Selamat datang di WebBot', description: 'Mulai percakapan native dengan bot resmi platform.' } };
  return addMessage({ botId, chatId, from: 'bot', text: response.text, rich: response.rich, buttons: response.buttons, keyboard: [['Buat bot', 'Fitur WebBot'], ['Bantuan']], status: 'queued' });
}
