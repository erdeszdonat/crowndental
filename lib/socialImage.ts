import type { SupportedLocale } from './seo';
import { christmasPhase } from './vouchers/storefront';

type SocialImage = { url: string; alt: string; width?: number; height?: number };

const holidayAlt: Record<SupportedLocale, string> = {
  hu: 'Crown Dental 1994 – karácsonyfadísz a rendelő logójával és egy koronás üvegfog',
  en: 'Crown Dental 1994 Christmas ornament beside a glass tooth with a gold crown',
  sk: 'Vianočná ozdoba s logom Crown Dental 1994 a sklenený zub so zlatou korunkou',
  de: 'Weihnachtskugel mit dem Logo von Crown Dental 1994 und Glaszahn mit goldener Krone',
};

// Only social previews change. Keep the original editorial images in the page and JSON-LD.
export function socialImage(locale: SupportedLocale, fallback: SocialImage, at = new Date()): SocialImage {
  if (christmasPhase(at) === 'off') return fallback;
  return {
    url: 'https://www.crowndental.hu/brand/crown-dental-karacsony-2026.jpg',
    width: 1200, height: 630, alt: holidayAlt[locale],
  };
}
