import type { Metadata } from 'next';
import { socialImage } from '@/lib/socialImage';
import '../globals.css';

export function generateMetadata(): Metadata {
  const share = socialImage('hu', { url: 'https://www.crowndental.hu/og-image.jpg', width: 1200, height: 630, alt: 'Crown Dental Esztergom' });
  return { openGraph: { siteName: 'Crown Dental', images: [share] }, twitter: { card: 'summary_large_image', images: [share] } };
}

export default function HidfutasLayout({ children }: { children: React.ReactNode }) {
  return <html lang="hu"><body>{children}</body></html>;
}
