import { BLOG_LANGUAGES } from '@/lib/blogConfig';
import { getBlogCards } from '@/lib/blogCatalog';
import type { Metadata } from 'next';
import { buildLocalizedMetadata, normalizeLocale } from '@/lib/seo';
import BlogClient from './BlogClient';

// Blog content changes far less often than it is read. A weekly refresh keeps
// routine reads cheap; newly published slugs are included by the next deploy.
export const revalidate = 604800;

const blogMetadata: Record<'hu' | 'en' | 'sk' | 'de', { title: string; description: string; keywords: string[] }> = {
  hu: {
    title: "Fogászati Tudástár & Blog | Crown Dental",
    description: "Olvassa a Crown Dental közérthető cikkeit a helyes szájápolásról, a fogászati problémák megelőzéséről és a kezelések megértéséről.",
    keywords: ['fogászati blog', 'szájápolási tanácsok', 'fogbeültetés információk', 'fogszabályozás tippek', 'Crown Dental tudástár'],
  },
  en: {
    title: "Dental Knowledge Base & Blog | Crown Dental",
    description: "Read expert dental articles from Crown Dental about oral care, treatment options, prices, prevention and confident treatment decisions.",
    keywords: ['dental blog', 'oral care tips', 'dental implants information', 'orthodontics tips', 'Crown Dental blog'],
  },
  sk: {
    title: "Dentálna poradňa a blog | Crown Dental",
    description: "Prečítajte si odborné články Crown Dental o starostlivosti o zuby, prevencii, možnostiach ošetrenia a cenách.",
    keywords: ['zubný blog', 'starostlivosť o zuby', 'zubné implantáty', 'ortodoncia', 'Crown Dental blog'],
  },
  de: {
    title: 'Zahnmedizinischer Ratgeber & Blog | Crown Dental',
    description: 'Lesen Sie verständliche Fachartikel von Crown Dental über Zahnpflege, Vorsorge, Behandlungsmöglichkeiten, Preise und sichere Therapieentscheidungen.',
    keywords: ['Zahnarzt Blog', 'Zahnpflege Tipps', 'Zahnimplantate Informationen', 'Kieferorthopädie Ratgeber', 'Crown Dental Blog'],
  },
};

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  return buildLocalizedMetadata({ locale, path: 'blog', ...blogMetadata[locale] });
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  const cards = await getBlogCards();
  const languages = BLOG_LANGUAGES.map(({ id }) => ({
    id, count: cards.filter(post => post.language === id).length,
  }));
  return <BlogClient posts={cards.filter(post => post.language === locale)} languages={languages} />;
}
