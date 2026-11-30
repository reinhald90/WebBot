'use client';

import { useEffect, useMemo, useState } from 'react';

type Bot = { id: string; name: string; handle: string; initial: string; description?: string; category?: string; capabilities?: string[]; isOfficial?: boolean };
const base = (process.env.NEXT_PUBLIC_WEBBOT_API_URL || '/api/v1').replace(/\/$/, '');

export default function PublicBotsPage() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [category, setCategory] = useState('Semua');
  const [error, setError] = useState('');
  useEffect(() => {
    fetch(`${base}/public/bots`).then(async (response) => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error?.message || 'Katalog tidak dapat dimuat.');
      return payload.data as Bot[];
    }).then(setBots).catch((cause: Error) => setError(cause.message));
  }, []);
  const categories = useMemo(() => ['Semua', ...Array.from(new Set(bots.map((bot) => bot.category || 'Umum')))], [bots]);
  const visibleBots = category === 'Semua' ? bots : bots.filter((bot) => (bot.category || 'Umum') === category);

  return <main className="bot-directory">
    <header className="directory-header"><a className="directory-brand" href="/"><b>W</b><span>Web</span>Bot</a><nav><a href="/bots" className="directory-nav-link active">Discover</a><a href="/" className="directory-nav-link">Dashboard</a></nav><a className="directory-create" href="/">＋ Buat bot</a></header>
    <section className="directory-hero"><div><p className="directory-kicker">WEBBOT DISCOVER</p><h1>Temukan bot yang siap membantu.</h1><span>Jelajahi bot publik, lihat kemampuannya, lalu mulai percakapan langsung dari browser.</span></div><div className="directory-hero-card"><strong>{bots.length}</strong><span>bot publik tersedia</span><small>Native chat · Aman · Terbuka</small></div></section>
    {error ? <p className="directory-error">⚠ {error}</p> : <>
      <div className="directory-toolbar"><div><strong>Bot publik</strong><span>{visibleBots.length} hasil</span></div><div className="directory-filters" aria-label="Filter kategori">{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
      <section className="directory-grid">{visibleBots.map((bot) => <article key={bot.id} className={`directory-card ${bot.isOfficial ? 'official-card' : ''}`}><div className="directory-card-head"><span>{bot.initial}</span>{bot.isOfficial && <i>✓ Resmi</i>}</div><p className="directory-category">{bot.category || 'Umum'}</p><h2>{bot.name}</h2><small>{bot.handle}</small><div className="directory-description">{bot.description || 'Bot publik di WebBot Platform.'}</div><div className="directory-tags">{bot.capabilities?.slice(0, 3).map((item) => <em key={item}>{item}</em>)}</div><a href={`/c/${bot.id}/chat`}>Mulai chat <b>→</b></a></article>)}{visibleBots.length === 0 && <div className="directory-empty"><h2>Belum ada bot di kategori ini</h2><p>Coba kategori lain atau buat bot publik Anda sendiri.</p></div>}</section>
    </>}
    <footer>WebBot Platform <span>·</span> Native conversations for the open web</footer>
  </main>;
}
