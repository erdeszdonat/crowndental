import { laserSlugs } from '@/lib/laserPrices';
import { voucherShopPath } from '@/lib/vouchers/storefront';
import { getBlogCards } from '@/lib/blogCatalog';
import type { MetadataRoute } from 'next';
import { blogLanguageAlternates } from '@/lib/blogTranslations';
import {
  HREFLANG_BY_LOCALE,
  SITE_URL,
  languageAlternates,
  localizedUrl,
  SUPPORTED_LOCALES,
  TREATMENT_SLUGS,
} from '@/lib/seo';

const staticPaths = [
  '',
  'kezelesek',
  'diagnosztika',
  'kezelesek/air-polishing',
  'kezelesek/itop',
  'kezelesek/premium-biofilm-terapia',
  ...[...TREATMENT_SLUGS, ...laserSlugs].map((slug) => `kezelesek/${slug}`),
  'esztergom',
  'primas-sziget',
  'budapest',
  'rolunk',
  'kollegaink',
  'kapcsolat',
  'blog',
  'karrier',
  'idopont',
  'utazas-szallas',
];

// Date of the last substantive content update, independent of rebuilds.
const updatedPages: Partial<Record<string, string>> = {
  'idopont': '2026-12-23',
  'kezelesek/lagylezer-terapia': '2026-12-23',
  'kezelesek/apdt': '2026-12-23',
  'kezelesek/air-polishing': '2026-12-23',
  'kezelesek/premium-biofilm-terapia': '2026-12-23',
  '': '2026-12-18',
  'kezelesek': '2026-12-18',
  'kezelesek/fogsor': '2026-12-18',
  'kezelesek/implantatum': '2026-12-18',
  'kezelesek/foghuzas': '2026-12-18',
  'kezelesek/szajsebeszet': '2026-12-18',
  'esztergom': '2026-12-16',
  'kezelesek/allapotfelmeres': '2026-12-16',
  'kezelesek/fogtechnikai-megoldasok': '2026-12-16',
  'kezelesek/esztetikai-fogaszat': '2026-12-16',
};

const legalPaths = ['aszf', 'adatkezeles', 'cookie-tajekoztato', 'impresszum'];

const internationalPatientRoutes: MetadataRoute.Sitemap = [
  { locale: 'sk', path: 'zubne-osetrenie-madarsko' },
  { locale: 'en', path: 'dental-treatment-hungary' },
  { locale: 'de', path: 'zahnbehandlung-ungarn' },
].map(({ locale, path }) => ({
  url: localizedUrl(locale, path),
  changeFrequency: 'weekly' as const,
  priority: 0.9,
  alternates: {
    languages: {
      [HREFLANG_BY_LOCALE.sk]: localizedUrl('sk', 'zubne-osetrenie-madarsko'),
      [HREFLANG_BY_LOCALE.en]: localizedUrl('en', 'dental-treatment-hungary'),
      [HREFLANG_BY_LOCALE.de]: localizedUrl('de', 'zahnbehandlung-ungarn'),
      'x-default': localizedUrl('en', 'dental-treatment-hungary'),
    },
  },
}));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = staticPaths.flatMap((path) =>
    SUPPORTED_LOCALES.map((locale) => ({
      url: localizedUrl(locale, path),
      lastModified: updatedPages[path],
      changeFrequency: path === '' ? 'daily' : path === 'blog' ? 'daily' : 'weekly',
      priority: path === '' ? 1 : ['esztergom', 'primas-sziget', 'diagnosztika'].includes(path) ? 0.95 : path.startsWith('kezelesek') ? 0.9 : 0.7,
      alternates: { languages: languageAlternates(path) },
    })),
  );
  const legalRoutes: MetadataRoute.Sitemap = legalPaths.flatMap((path) =>
    SUPPORTED_LOCALES.map((locale) => ({
      url: localizedUrl(locale, path),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
      alternates: { languages: languageAlternates(path) },
    })),
  );

  // The article route has dynamicParams=false. Use exactly the same published
  // translations and merged slugs as generateStaticParams and the blog index.
  const cards = await getBlogCards();
  const dynamicBlogRoutes: MetadataRoute.Sitemap = cards.map(({ slug, language, _updatedAt }) => {
    const alternates = blogLanguageAlternates(slug);
    return {
      url: localizedUrl(language, `blog/${slug}`),
      lastModified: _updatedAt ? new Date(_updatedAt) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      ...(alternates ? { alternates: { languages: alternates } } : {}),
    };
  });

  const veneerRoutes: MetadataRoute.Sitemap = ['kezelesek/direkt-hej', 'kezelesek/indirekt-hej', 'hollywood-mosoly'].flatMap((path) =>
    SUPPORTED_LOCALES.map((locale) => ({
      url: localizedUrl(locale, path),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
      alternates: { languages: languageAlternates(path) },
    })),
  );
  const voucherRoutes: MetadataRoute.Sitemap = (['hu', 'sk'] as const).map(locale => ({
    url: SITE_URL + voucherShopPath(locale),
    alternates: { languages: {
      'hu-HU': SITE_URL + voucherShopPath('hu'),
      'sk-SK': SITE_URL + voucherShopPath('sk'),
    } },
  }));
  return [...staticRoutes, ...voucherRoutes, ...veneerRoutes, ...legalRoutes, ...internationalPatientRoutes, ...dynamicBlogRoutes];
}

export const dynamic = 'force-static';
export const revalidate = 3600;
