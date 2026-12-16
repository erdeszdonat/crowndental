import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { buildFaqJsonLd } from '@/lib/faqSchema';
import { localePrefix, localizedUrl, safeJsonLd, type SupportedLocale } from '@/lib/seo';

type Question = { question: string; answer: string; path: string; link: string };

export default async function HomeQuestions({ locale }: { locale: SupportedLocale }) {
  const t = await getTranslations({ locale, namespace: 'home.faq' });
  const items = t.raw('items') as Question[];
  const schema = {
    ...buildFaqJsonLd(items.map(({ question: q, answer: a }) => ({ q, a }))),
    '@id': localizedUrl(locale, '') + '#gyakori-kerdesek',
    inLanguage: locale,
  };

  return (
    <section id="gyakori-kerdesek" aria-labelledby="questions-title" className="scroll-mt-24 border-t border-gray-100 bg-gray-50 py-16 md:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <div className="mx-auto max-w-4xl px-4">
        <div className="mb-10 text-center">
          <p className="crown-eyebrow">{t('label')}</p>
          <h2 id="questions-title" className="my-4 text-3xl font-black tracking-tight text-slate-950 md:text-5xl">{t('title')}</h2>
          <p className="text-lg text-slate-600">{t('subtitle')}</p>
        </div>
        <div className="space-y-3">
          {items.map(({ question, answer, path, link }, index) => (
            <details key={question} open={index === 0} className="group rounded-2xl border border-slate-200 bg-white open:border-sky-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-5 text-lg font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-700 group-open:text-sky-800 sm:p-6 [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown className="h-5 w-5 shrink-0 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="px-5 pb-6 sm:px-6">
                <p className="max-w-prose leading-relaxed text-slate-700 md:text-lg">{answer}</p>
                <Link href={path.startsWith('/') ? localePrefix(locale) + path : path} className="mt-4 inline-flex items-center gap-2 font-semibold text-sky-800 underline-offset-4 hover:underline">
                  {link}<ArrowRight size={16} aria-hidden="true" className="shrink-0" />
                </Link>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
