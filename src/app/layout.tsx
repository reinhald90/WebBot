import type { Metadata } from 'next';
import './globals.css';
import './ui-overrides.css';
import './chat-directory-refresh.css';
import './whatsapp-chat.css';
import './wa-interactions.css';
import './dashboard-upgrade.css';
import './canvas-premium.css';

export const metadata: Metadata = { title: 'WebBot Platform', description: 'Platform untuk membangun, menghubungkan, dan menguji bot dari server Anda sendiri.' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="id"><body>{children}</body></html>; }
