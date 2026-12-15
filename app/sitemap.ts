import { laserSlugs } from '@/lib/laserPrices';
import { voucherShopPath } from '@/lib/vouchers/storefront';
import { siteBlogPosts } from '@/lib/siteBlogPosts';
import type { MetadataRoute } from 'next';
import { normalizeBlogLanguage } from '@/lib/blogConfig';
import { canonicalBlogSlug, isMergedBlogSource } from '@/lib/blogConsolidation';
import { blogLanguageAlternates } from '@/lib/blogTranslations';
import {
  HREFLANG_BY_LOCALE,
  SITE_URL,
  languageAlternates,
  localizedUrl,
  SUPPORTED_LOCALES,
  TREATMENT_SLUGS,
} from '@/lib/seo';

type SanityPost = {
  slug?: string;
  _updatedAt?: string;
  language?: string;
};

const fetchSanityPosts = async (): Promise<SanityPost[]> => {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'h68mmabs';
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
  const query = encodeURIComponent(
    `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && defined(title)]{ "slug": slug.current, _updatedAt, "language": coalesce(language, "hu") }`,
  );
  const url = `https://${projectId}.api.sanity.io/v2024-03-08/data/query/${dataset}?query=${query}`;

  const response = await fetch(url, { next: { revalidate } });
  if (!response.ok) throw new Error(`Sanity sitemap request failed (${response.status})`);
  const data = await response.json();
  if (!Array.isArray(data.result)) throw new Error('Missing Sanity sitemap result');
  return data.result;
};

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

  const sanityPosts = [...siteBlogPosts, ...(await fetchSanityPosts()).filter(post => !siteBlogPosts.some(opening => opening.slug === post.slug))];
  const dynamicBlogRoutes: MetadataRoute.Sitemap = sanityPosts
    .filter((post) => post.slug)
    .filter((post) => !isMergedBlogSource(post.slug!))
    .filter((post) => SUPPORTED_LOCALES.includes(normalizeBlogLanguage(post.language)))
    .map((post) => {
      const language = normalizeBlogLanguage(post.language);
      const slug = canonicalBlogSlug(post.slug!);
      const alternates = blogLanguageAlternates(slug);
      return {
        url: localizedUrl(language, `blog/${slug}`),
        lastModified: post._updatedAt ? new Date(post._updatedAt) : undefined,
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
