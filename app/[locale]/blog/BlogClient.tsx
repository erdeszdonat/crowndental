'use client';

import type { BlogCard } from '@/lib/blogCatalog';
import { useState } from 'react';
import { Clock, BookOpen, Globe2, Layers3, Search } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import {
  BLOG_CATEGORIES,
  matchesBlogSearch,
  normalizeBlogCategory,
  normalizeBlogLanguage,
  type BlogCategory,
  type BlogLanguage,
} from '@/lib/blogConfig';
import Link from 'next/link';
import Image from 'next/image';
import { INTERNATIONAL_PATIENT_PATHS } from '@/lib/internationalPaths';
import { sanityImageLoader } from '@/lib/sanityImage';

type SelectedCategory = BlogCategory | 'all';

const copyByLocale = {
  hu: {
    languageTitle: 'Nyelv szerint',
    categoryTitle: 'Tartalomtípus',
    search: 'Keresés a cikkekben',
    example: 'Például fogsor, korona vagy fogszabályozás',
    results: 'Találatok',
    emptyTitle: 'Nem találtunk ilyen cikket.',
    emptyText: 'Próbáljon rövidebb keresőkifejezést, vagy válasszon másik kategóriát.',
    languages: {
      hu: 'Magyar',
      sk: 'Szlovák',
      en: 'Angol',
      de: 'Német',
    },
    allCategory: {
      title: 'Összes cikk',
      description: 'Kezelési útmutatók és hírek a rendelőből.',
    },
    categories: {
      professional: {
        title: 'Crown Dental szakmai cikkek',
        description: 'A leggyakrabban keresett fogászati kérdésekre válaszoló, Crown Dental által kiadott szakmai cikkeink.',
      },
      magazine: {
        title: 'Fejlődésünk és érdekességek',
        description: 'Crown Dental hírek, rendelőfejlesztések, kulisszák mögötti történetek és könnyedebb érdekességek.',
      },
    },
  },
  en: {
    languageTitle: 'By language',
    categoryTitle: 'Content type',
    search: 'Search articles',
    example: 'Try dentures, crowns or braces',
    results: 'Results',
    emptyTitle: 'No articles found.',
    emptyText: 'Try a shorter search term or choose another category.',
    languages: {
      hu: 'Hungarian',
      sk: 'Slovak',
      en: 'English',
      de: 'German',
    },
    allCategory: {
      title: 'All articles',
      description: 'Treatment guides and news from our clinics.',
    },
    categories: {
      professional: {
        title: 'Crown Dental guidance',
        description: 'Practical dental articles published by Crown Dental, answering commonly searched treatment questions.',
      },
      magazine: {
        title: 'Our progress and insights',
        description: 'Crown Dental news, clinic updates, behind-the-scenes stories and lighter insights.',
      },
    },
  },
  sk: {
    languageTitle: 'Podľa jazyka',
    categoryTitle: 'Typ obsahu',
    search: 'Hľadať v článkoch',
    example: 'Napríklad protézy, korunky alebo strojček',
    results: 'Výsledky',
    emptyTitle: 'Nenašli sme žiadny článok.',
    emptyText: 'Skúste kratší výraz alebo si vyberte inú kategóriu.',
    languages: {
      hu: 'Maďarčina',
      sk: 'Slovenčina',
      en: 'Angličtina',
      de: 'Nemčina',
    },
    allCategory: {
      title: 'Všetky články',
      description: 'Informácie o ošetreniach a novinky z našich ambulancií.',
    },
    categories: {
      professional: {
        title: 'Odborné články Crown Dental',
        description: 'Praktické články vydané Crown Dental, ktoré odpovedajú na často vyhľadávané otázky o zubnom ošetrení.',
      },
      magazine: {
        title: 'Náš rozvoj a zaujímavosti',
        description: 'Novinky Crown Dental, zlepšenia ambulancie, príbehy zo zákulisia a ľahšie zaujímavosti.',
      },
    },
  },
  de: {
    languageTitle: 'Nach Sprache',
    categoryTitle: 'Inhaltstyp',
    search: 'Artikel durchsuchen',
    example: 'Zum Beispiel Zahnersatz, Kronen oder Zahnspangen',
    results: 'Treffer',
    emptyTitle: 'Keine Artikel gefunden.',
    emptyText: 'Versuchen Sie einen kürzeren Suchbegriff oder wählen Sie eine andere Kategorie.',
    languages: {
      hu: 'Ungarisch',
      sk: 'Slowakisch',
      en: 'Englisch',
      de: 'Deutsch',
    },
    allCategory: {
      title: 'Alle Artikel',
      description: 'Ratgeber zu Behandlungen und Neuigkeiten aus der Praxis.',
    },
    categories: {
      professional: {
        title: 'Crown Dental Ratgeber',
        description: 'Von Crown Dental veröffentlichte Fachinformationen zu häufig gesuchten Fragen rund um Zähne und Behandlungen.',
      },
      magazine: {
        title: 'Neuigkeiten und Einblicke',
        description: 'Neuigkeiten von Crown Dental, Praxisentwicklungen, Geschichten hinter den Kulissen und Wissenswertes.',
      },
    },
  },
} as const;

const internationalCtaByLocale = {
  sk: {
    title: 'Plánujete zubné ošetrenie v Maďarsku?',
    text: 'Pozrite si postup vyšetrenia, plánovanie návštev, najčastejšie ošetrenia a informácie pre pacientov zo Slovenska.',
    label: 'Informácie pre pacientov zo Slovenska',
  },
  en: {
    title: 'Considering dental treatment in Hungary?',
    text: 'See how assessment, treatment planning, travel and aftercare work for patients travelling from the UK.',
    label: 'Information for UK patients',
  },
  de: {
    title: 'Planen Sie eine Zahnbehandlung in Ungarn?',
    text: 'Erfahren Sie, wie Untersuchung, Behandlungsplanung, Anreise und Nachsorge für deutschsprachige Patienten ablaufen.',
    label: 'Informationen für deutsche Patienten',
  },
} as const;

function getPostPath(language: BlogLanguage, slug: string) {
  return `${language === 'hu' ? '' : `/${language}`}/blog/${slug}`;
}

function getDateLocale(language: BlogLanguage) {
  if (language === 'sk') return 'sk-SK';
  if (language === 'en') return 'en-GB';
  if (language === 'de') return 'de-DE';
  return 'hu-HU';
}

export default function BlogClient({ posts, languages }: {
  posts: BlogCard[];
  languages: Array<{ id: BlogLanguage; count: number }>;
}) {
  const t = useTranslations('blog');
  const locale = normalizeBlogLanguage(useLocale());
  const localeCopy = copyByLocale[locale];
  const [selectedCategory, setSelectedCategory] = useState<SelectedCategory>('all');
  const [query, setQuery] = useState('');
  const categoryCounts = [
    { id: 'all' as const, ...localeCopy.allCategory, count: posts.length },
    ...BLOG_CATEGORIES.map(category => ({
      ...category,
      count: posts.filter(post => normalizeBlogCategory(post.category) === category.id).length,
    })),
  ];
  const filteredPosts = posts.filter(post =>
    (selectedCategory === 'all' || normalizeBlogCategory(post.category) === selectedCategory)
    && matchesBlogSearch(post, query),
  );

  return (
    <main className="min-h-screen bg-gray-50 pt-24 md:pt-32 flex flex-col">
      <section className="pb-8 text-center container mx-auto px-4">
        <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-100/80 text-sky-700 rounded-full font-bold uppercase text-sm mb-6 border border-sky-200 shadow-sm">
          <BookOpen className="w-4 h-4" /> {t('badge')}
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6 tracking-tight [overflow-wrap:anywhere]">
          {t('mainTitle')} <span className="text-sky-600">{t('mainTitleHighlight')}</span>
        </h1>

        <div className="max-w-3xl mx-auto text-gray-600 text-base md:text-lg leading-relaxed font-medium">
          <p className="mb-3">{t('description1')}</p>
          <p>{t('description2')}</p>
        </div>
      </section>

      {locale !== 'hu' && internationalCtaByLocale[locale as keyof typeof internationalCtaByLocale] && (
        <section className="container mx-auto mb-8 max-w-6xl px-4">
          <div className="flex flex-col gap-5 rounded-[2rem] bg-slate-950 p-7 text-white md:flex-row md:items-center md:justify-between md:p-9">
            <div>
              <h2 className="text-2xl font-black">{internationalCtaByLocale[locale as keyof typeof internationalCtaByLocale].title}</h2>
              <p className="mt-2 max-w-3xl leading-7 text-slate-300">{internationalCtaByLocale[locale as keyof typeof internationalCtaByLocale].text}</p>
            </div>
            <Link href={`/${locale}/${INTERNATIONAL_PATIENT_PATHS[locale as keyof typeof INTERNATIONAL_PATIENT_PATHS]}`} className="max-w-full self-start rounded-full bg-sky-500 [overflow-wrap:anywhere] md:self-center px-6 py-3 text-center font-black transition hover:bg-sky-400">
              {internationalCtaByLocale[locale as keyof typeof internationalCtaByLocale].label}
            </Link>
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 max-w-6xl">
        <div className="bg-white border border-sky-100 rounded-[2rem] shadow-sm p-4 md:p-5">
          <div className="flex flex-col gap-5">
            <div>
              <div className="flex items-center gap-2 text-gray-900 font-black text-sm uppercase tracking-widest mb-3">
                <Globe2 className="w-4 h-4 text-sky-600" />
                {localeCopy.languageTitle}
              </div>
              <div className="flex flex-wrap gap-2">
                {languages.map((language) => {
                  return (
                    <Link
                      key={language.id}
                      prefetch={false}
                      href={language.id === 'hu' ? '/blog' : '/' + language.id + '/blog'}
                      hrefLang={language.id}
                      aria-current={locale === language.id ? 'page' : undefined}
                      className={`rounded-full px-4 py-2 text-sm font-black transition-all border ${
                        locale === language.id
                          ? 'bg-sky-600 text-white border-sky-600 shadow-lg shadow-sky-600/20'
                          : 'bg-sky-50 text-sky-800 border-sky-100 hover:bg-sky-100'
                      }`}
                    >
                      {localeCopy.languages[language.id]}
                      <span className={`ml-2 text-xs ${locale === language.id ? 'text-sky-100' : 'text-sky-500'}`}>
                        {language.count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-gray-900 font-black text-sm uppercase tracking-widest mb-3">
                <Layers3 className="w-4 h-4 text-sky-600" />
                {localeCopy.categoryTitle}
              </div>
              <div className="grid md:grid-cols-3 gap-3 [overflow-wrap:anywhere]">
                {categoryCounts.map((category) => {
                  const categoryText = category.id === 'all' ? category : localeCopy.categories[category.id];
                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={selectedCategory === category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`text-left rounded-3xl p-4 border transition-all ${
                        selectedCategory === category.id
                          ? 'bg-gray-950 text-white border-gray-950 shadow-xl shadow-gray-900/15'
                          : 'bg-gray-50 text-gray-700 border-gray-100 hover:bg-white hover:border-sky-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="font-black text-base">{categoryText.title}</span>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-black ${selectedCategory === category.id ? 'bg-white/10 text-sky-200' : 'bg-sky-100 text-sky-700'}`}>
                          {category.count}
                        </span>
                      </div>
                      <p className={`text-sm leading-relaxed ${selectedCategory === category.id ? 'text-gray-300' : 'text-gray-500'}`}>
                        {categoryText.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-6 pb-12 container mx-auto px-4 max-w-6xl flex-1">
        <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="relative min-w-0 flex-[1_1_28rem]">
            <Search aria-hidden="true" className="absolute left-4 top-4 h-5 w-5 text-sky-800" />
            <span className="sr-only">{localeCopy.search}</span>
            <input
              type="search" autoComplete="off" value={query} onChange={event => setQuery(event.target.value)}
              placeholder={localeCopy.example}
              className="w-full rounded-2xl border border-sky-200 bg-white py-3.5 pl-12 pr-4 text-base text-slate-950 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-sky-700"
            />
          </label>
          <span role="status" className="text-sm font-bold text-slate-700">{localeCopy.results} · {filteredPosts.length}</span>
        </div>
        {filteredPosts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <Link prefetch={false} href={getPostPath(post.language, post.slug)} key={post._id} className="group min-w-0 flex flex-col bg-white rounded-[2rem] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100">
                <div className="relative h-56 w-full overflow-hidden bg-gray-100">
                  {post.imageUrl && (
                    <Image
                      loader={post.imageUrl.startsWith('https://www.crowndental.hu/images/') ? undefined : sanityImageLoader}
                      src={post.imageUrl.replace('https://www.crowndental.hu/images/', '/images/')}
                      alt={post.imageAlt ?? post.title}
                      fill
                      sizes="(max-width: 767px) calc(100vw - 2rem), (max-width: 1023px) calc(50vw - 2.5rem), 352px"
                      quality={post.imageUrl.startsWith('https://www.crowndental.hu/images/') ? 75 : 76}
                      loading="lazy"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  )}
                </div>
                <div className="p-5 sm:p-7 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-sky-600 text-sm font-bold mb-4 bg-sky-50 self-start px-3 py-1 rounded-full">
                    <Clock className="w-4 h-4" />
                    {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString(getDateLocale(post.language), { timeZone: 'Europe/Budapest' }) : t('freshPost')}
                  </div>
                  <h2 className="text-xl font-extrabold text-gray-900 mb-4 leading-tight [overflow-wrap:anywhere] group-hover:text-sky-600 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-gray-500 line-clamp-3 mb-6 font-medium flex-1">{post.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-[2rem] bg-white border border-gray-100 shadow-sm p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 mx-auto mb-5 flex items-center justify-center">
              <BookOpen className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">{localeCopy.emptyTitle}</h2>
            <p className="text-gray-500 font-medium max-w-xl mx-auto">{localeCopy.emptyText}</p>
          </div>
        )}
      </section>
    </main>
  );
}
