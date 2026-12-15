import { socialImage } from '@/lib/socialImage';
import { blogCoverProjection } from '@/lib/blogConfig';
import { siteBlogPosts } from '@/lib/siteBlogPosts';
import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { laserGuideSlugs } from '@/lib/laserGuides';
import { laserNavigation } from '@/lib/laserNavigation';
import { laserBookingPath } from '@/lib/laserPrices';
import { upperDenturePriceGuideSlug } from '@/lib/patientGuideLinks';
import { notFound, permanentRedirect } from 'next/navigation';
import { createClient } from 'next-sanity';
import { dataset, projectId } from '@/sanity/env';
import BlogPostClient from './BlogPostClient';
import { buildBlogPostingJsonLd } from '@/lib/faqSchema';
import {
  blogLanguageAlternates,
  findBlogTranslation,
} from '@/lib/blogTranslations';
import {
  canonicalBlogSlug,
  mergeArchivedBlogContent,
  mergedBlogSource,
  mergedBlogTarget,
  sanityBlogSlug,
} from '@/lib/blogConsolidation';
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  localePrefix,
  localizedUrl,
  normalizeLocale,
  safeJsonLd,
} from '@/lib/seo';

type BlogPostPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

type BlogPost = {
  slug?: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt?: string;
  _updatedAt?: string;
  excerpt?: string;
  language: string;
  category: string;
  imageUrl?: string;
  mainImage?: {
    alt?: string;
    caption?: string;
    sourceName?: string;
    sourceUrl?: string;
  };
  content?: unknown[];
  authorName?: string;
  authorRole?: string;
  authorProfileUrl?: string;
  medicalReviewerName?: string;
  medicalReviewerRole?: string;
  medicalReviewedAt?: string;
};

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2024-03-08',
  useCdn: false,
});

// Only build slugs returned by Sanity. This prevents bots from creating an
// unbounded number of ISR entries for arbitrary /blog/[slug] URLs.
export const dynamicParams = false;
export const revalidate = 604800;

export async function generateStaticParams(): Promise<Array<{ locale: string; slug: string }>> {
  try {
    const posts = await client.fetch<Array<{ slug?: string; locale?: string }>>(
      `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && defined(title)]{
        "slug": slug.current,
        "locale": coalesce(language, "hu")
      }`,
      {},
      { next: { revalidate } },
    );
    const supportedLocales = new Set(['hu', 'en', 'sk', 'de']);
    const unique = new Map<string, { locale: string; slug: string }>();
    for (const post of posts) {
      if (!post.slug || !post.locale || !supportedLocales.has(post.locale) || mergedBlogTarget(post.slug)) continue;
      const slug = canonicalBlogSlug(post.slug);
      unique.set(`${post.locale}/${slug}`, { locale: post.locale, slug });
    }
    return [...unique.values(), ...siteBlogPosts.map(post => ({ locale: post.language, slug: post.slug }))];
  } catch (error) {
    throw new Error('A publikált cikkek útvonalai nem tölthetők be.', { cause: error });
  }
}

const postFields = `
  title,
  seoTitle,
  seoDescription,
  publishedAt,
  _updatedAt,
  excerpt,
  "language": coalesce(language, "hu"),
  "category": coalesce(category, "professional"),
  "imageUrl": ${blogCoverProjection},
  mainImage { alt, caption, sourceName, sourceUrl },
  content[] {
    ...,
    _type == "image" => {
      "imageUrl": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    }
  },
  authorName,
  authorRole,
  authorProfileUrl,
  medicalReviewerName,
  medicalReviewerRole,
  medicalReviewedAt
`;

const getPost = cache(async (locale: string, slug: string): Promise<BlogPost | null> => {
  const opening = siteBlogPosts.find(post => post.language === locale && post.slug === slug);
  if (opening) return opening;
  const query = `*[_type == "post" && !(_id in path("drafts.**")) && slug.current == $slug && coalesce(language, "hu") == $language][0]{${postFields}}`;
  return client.fetch(
    query,
    { slug: sanityBlogSlug(slug), language: locale },
    { next: { revalidate } },
  );
});

async function getConsolidatedPost(locale: string, slug: string): Promise<BlogPost | null> {
  const sourceSlug = mergedBlogSource(slug);
  if (!sourceSlug) {
    const post = await getPost(locale, slug);
    return post ? { ...post, slug } : null;
  }

  const [post, sourcePost] = await Promise.all([
    getPost(locale, slug),
    getPost(locale, sourceSlug),
  ]);
  if (!post) return null;

  return {
    ...post,
    slug,
    content: mergeArchivedBlogContent(post.content, sourcePost?.content, sourceSlug),
  };
}

const getPostLanguageBySlug = cache(async (slug: string): Promise<{ language: string } | null> => {
  const query = `*[_type == "post" && !(_id in path("drafts.**")) && slug.current == $slug][0]{"language": coalesce(language, "hu")}`;
  return client.fetch(query, { slug }, { next: { revalidate } });
});

export async function generateMetadata(props: BlogPostPageProps): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  const canonicalSlug = canonicalBlogSlug(params.slug);
  const post = await getConsolidatedPost(locale, canonicalSlug);

  if (!post) {
    return {
      title: locale === 'sk' ? 'Článok sa nenašiel | Crown Dental' : locale === 'en' ? 'Article not found | Crown Dental' : locale === 'de' ? 'Artikel nicht gefunden | Crown Dental' : 'Cikk nem található | Crown Dental',
      robots: { index: false, follow: false },
    };
  }

  const canonical = localizedUrl(locale, `blog/${canonicalSlug}`);
  const title = post.seoTitle || `${post.title} | Crown Dental`;
  const description =
    post.seoDescription ||
    post.excerpt ||
    (locale === 'sk'
      ? 'Prečítajte si odborný článok Crown Dental.'
      : locale === 'en'
        ? 'Read this expert article from Crown Dental.'
        : locale === 'de'
          ? 'Lesen Sie diesen Fachartikel von Crown Dental.'
        : 'Olvassa el a Crown Dental szakmai cikkét.');
  const image = socialImage(normalizeLocale(locale), { url: post.imageUrl || `${SITE_URL}/og-image.jpg`, alt: post.mainImage?.alt ?? post.title });

  return {
    title,
    description,
    authors: post.authorName ? [{ name: post.authorName, url: post.authorProfileUrl }] : [{ name: 'Crown Dental' }],
    alternates: {
      canonical,
      languages: blogLanguageAlternates(canonicalSlug),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Crown Dental',
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      authors: post.authorName ? [post.authorName] : ['Crown Dental'],
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

async function DenturePriceSummary() {
  const t = await getTranslations({ locale: 'hu', namespace: 'treatments' });
  const categories = t.raw('priceCategories') as Array<{ id: string; items: Array<{ feeId?: string; price: string }> }>;
  const fees = categories.find(category => category.id === 'fogpotlas')?.items ?? [];
  const denture = fees.find(item => item.feeId === 'composite-denture');
  const reline = fees.find(item => item.feeId === 'denture-reline');

  return (
    <section aria-labelledby="denture-fees" className="mb-8 rounded-2xl border border-[#d4ddd6] bg-[#f2f5ef] p-5 text-[#18372e] sm:p-6" data-cta-location="landing_offer">
      <h2 id="denture-fees" className="text-xl font-semibold">Fogsorárak Esztergomban</h2>
      <dl className="my-3 divide-y divide-[#d4ddd6]">
        {denture && <div className="flex items-baseline justify-between gap-4 py-2">
          <dt>Új, teljes fogsor kompozit fogakkal, egy állcsontra</dt>
          <dd className="shrink-0 font-semibold">{denture.price}</dd>
        </div>}
        {reline && <div className="flex items-baseline justify-between gap-4 py-2">
          <dt>Meglévő fogsor alábélelése</dt>
          <dd className="shrink-0 font-semibold">{reline.price}</dd>
        </div>}
      </dl>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <Link href="/idopont?kezeles=fogsor" className="inline-flex min-h-11 items-center rounded-xl bg-[#214438] px-4 py-2 text-sm font-semibold text-white">Időpontot kérek fogsorkonzultációra</Link>
        <Link prefetch={false} href="/kezelesek/fogsor" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Fogsorkészítés menete</Link>
      </div>
      <p className="mt-3 text-sm leading-relaxed">Puha, szilikonos alábélelésre az <Link prefetch={false} className="underline underline-offset-2" href="/kezelesek#arlista">árlista</Link> külön díjat nem közöl. Vizsgálat után tételes ajánlatot kap.</p>
    </section>
  );
}

export default async function BlogPostPage(props: BlogPostPageProps) {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  const mergeTarget = mergedBlogTarget(params.slug);
  if (mergeTarget) {
    permanentRedirect(localizedUrl(locale, `blog/${mergeTarget}`));
  }

  const canonicalSlug = canonicalBlogSlug(params.slug);
  if (canonicalSlug !== params.slug) {
    permanentRedirect(localizedUrl(locale, `blog/${canonicalSlug}`));
  }

  const post = await getConsolidatedPost(locale, canonicalSlug);
  if (!post) {
    // Historic language-switcher links kept the source-language slug under a
    // different locale prefix. Redirect those URLs to the real translation.
    const translation = findBlogTranslation(params.slug);
    if (translation) {
      const translatedSlug = translation.group[locale];
      if (translatedSlug !== params.slug) {
        permanentRedirect(localizedUrl(locale, `blog/${translatedSlug}`));
      }
    }

    // Future, unmapped cross-locale slugs still consolidate to the document's
    // actual canonical language instead of becoming another persistent 404.
    const sourcePost = await getPostLanguageBySlug(params.slug);
    if (sourcePost) {
      permanentRedirect(localizedUrl(sourcePost.language, `blog/${params.slug}`));
    }

    notFound();
  }

  const aphtha = canonicalSlug === laserGuideSlugs.afta[locale] ? laserNavigation(locale) : null;
  const beforeCover = aphtha ? (
    <aside className="mb-7 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--crown-line)] py-4">
      <strong className="text-[var(--crown-evergreen)]">{aphtha.afta}</strong>
      <Link prefetch={false} href={localePrefix(locale) + laserBookingPath('afta')} className="crown-button">{aphtha.action}</Link>
    </aside>
  ) : locale === 'hu' && canonicalSlug === upperDenturePriceGuideSlug ? <DenturePriceSummary /> : undefined;

  const blogJsonLd = buildBlogPostingJsonLd({ ...post, slug: canonicalSlug, language: locale });
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(locale, `blog/${canonicalSlug}`, post.title);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(blogJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <BlogPostClient post={post} beforeCover={beforeCover} />
    </>
  );
}
