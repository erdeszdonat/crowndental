// Studio can reference a Crown Dental-hosted cover in the image source field.
export const blogCoverProjection = 'coalesce(mainImage.asset->url, select(string::startsWith(mainImage.sourceUrl, "https://www.crowndental.hu/images/blog/") => mainImage.sourceUrl))';

export const BLOG_LANGUAGES = [
  { id: 'hu', label: 'Magyar', shortLabel: 'HU' },
  { id: 'sk', label: 'Szlovák', shortLabel: 'SK' },
  { id: 'en', label: 'Angol', shortLabel: 'EN' },
  { id: 'de', label: 'Német', shortLabel: 'DE' },
] as const;

export const BLOG_CATEGORIES = [
  {
    id: 'professional',
    label: 'Orvosi szakmai cikkek',
    shortLabel: 'Szakmai',
    description: 'A leggyakrabban keresett fogászati kérdésekre válaszoló, orvosi szakmai cikkek.',
  },
  {
    id: 'magazine',
    label: 'Fejlődésünk és érdekességek',
    shortLabel: 'Magazin',
    description: 'Crown Dental hírek, rendelőfejlesztések, csapat és kulisszák mögötti tartalmak.',
  },
] as const;

export type BlogLanguage = (typeof BLOG_LANGUAGES)[number]['id'];
export type BlogCategory = (typeof BLOG_CATEGORIES)[number]['id'];

export function normalizeBlogLanguage(language?: string | null): BlogLanguage {
  return BLOG_LANGUAGES.some((item) => item.id === language) ? (language as BlogLanguage) : 'hu';
}

export function normalizeBlogCategory(category?: string | null): BlogCategory {
  return BLOG_CATEGORIES.some((item) => item.id === category) ? (category as BlogCategory) : 'professional';
}

// Keep patient-entered search terms in the browser, including on accented keyboards.
export function matchesBlogSearch(post: { title: string; excerpt?: string | null }, query: string): boolean {
  const clean = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  if (!query.trim()) return true;
  const text = clean(post.title + ' ' + (post.excerpt ?? ''));
  return clean(query.trim()).split(/\s+/).every(word => text.includes(word));
}
