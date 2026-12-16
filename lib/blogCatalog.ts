import { slovakImplantGuide } from '@/lib/slovakImplantGuide';
import skMessages from '@/messages/sk.json';
import { blogCoverProjection, BLOG_LANGUAGES, type BlogLanguage } from './blogConfig';
import { canonicalBlogSlug, isMergedBlogSource } from './blogConsolidation';
import { correctBlogFees } from './blogFeeCorrections';
import { siteBlogPosts } from './siteBlogPosts';

export type BlogCard = {
  _id: string;
  title: string;
  slug: string;
  language: BlogLanguage;
  category: string;
  publishedAt?: string;
  _updatedAt?: string;
  excerpt?: string;
  imageUrl?: string;
  imageAlt?: string;
};

// The index and related links share one cached query. Article bodies stay on the server.
export async function getBlogCards(): Promise<BlogCard[]> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'h68mmabs';
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production';
  const query = encodeURIComponent(`*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && defined(title)] | order(publishedAt desc) {
    _id, title, "slug": slug.current, publishedAt, _updatedAt, excerpt,
    "imageUrl": ${blogCoverProjection}, "imageAlt": mainImage.alt,
    "language": coalesce(language, "hu"), "category": coalesce(category, "professional")
  }`);
  const response = await fetch(`https://${projectId}.api.sanity.io/v2024-03-08/data/query/${dataset}?query=${query}`, {
    next: { revalidate: 604800 },
  });
  // Let ISR keep a complete page on failure instead of caching an incomplete catalogue for a week.
  if (!response.ok) throw new Error(`Blog catalogue request failed (${response.status})`);
  const data = await response.json();
  if (!Array.isArray(data.result)) throw new Error('Missing Sanity blog catalogue');

  const cards = new Map<string, BlogCard>();
  for (const post of data.result as BlogCard[]) {
    if (!post.slug || !post.title || isMergedBlogSource(post.slug) || !BLOG_LANGUAGES.some(lang => lang.id === post.language)) continue;
    const slug = canonicalBlogSlug(post.slug);
    const card = correctBlogFees(slug, { ...post, slug });
    cards.set(post.language + '/' + slug, slovakImplantGuide(card, skMessages.treatments.priceCategories));
  }
  for (const { _id, title, slug, publishedAt, _updatedAt, excerpt, imageUrl, mainImage, language, category } of siteBlogPosts) {
    const locale = BLOG_LANGUAGES.find(lang => lang.id === language);
    if (!locale) continue;
    cards.set(language + '/' + slug, { _id, title, slug, publishedAt, _updatedAt, excerpt, imageUrl, imageAlt: mainImage?.alt, language: locale.id, category });
  }
  return [...cards.values()].sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
}
