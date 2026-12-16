import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { TreatmentSlug } from '@/lib/seo';

// Native disclosures keep every answer in the initial HTML and work before hydration.
export default function TreatmentFaq({ slug }: { slug: TreatmentSlug }) {
  const t = useTranslations('treatmentPages');
  const items = t.raw(`${slug}.faqs`) as Array<{ q: string; a: string }>;
  const title = slug === 'fogtechnikai-megoldasok' ? t('fogtechnikai-megoldasok.faqTitle') : t('shared.faqTitle');
  const accent = slug === 'foghuzas' ? 'text-orange-600' : slug === 'fogtechnikai-megoldasok' ? 'text-slate-600' : 'text-sky-600';
  const background = slug === 'implantatum' || slug === 'allapotfelmeres' ? 'bg-gray-50' : 'bg-white';

  return (
    <section className={`faq-section py-24 border-t border-gray-100 ${background}`} id="faq" aria-labelledby="faq-title">
      <div className="container mx-auto px-4 max-w-3xl">
        <h2 className={`text-center text-4xl font-bold mb-16 ${accent}`} id="faq-title">{title}</h2>
        <div className="space-y-4">
          {items.map(({ q, a }, index) => (
            <details key={q} name={`${slug}-faq`} open={index === 0} className="group bg-white rounded-2xl border border-gray-200 shadow-sm">
              <summary className="cursor-pointer list-none rounded-2xl px-6 py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-sky-700 [&::-webkit-details-marker]:hidden">
                <span className="font-bold text-gray-900 text-lg">{q}</span>
                <ChevronDown aria-hidden="true" className={`w-5 h-5 shrink-0 transition-transform group-open:rotate-180 ${accent}`} />
              </summary>
              <p className="px-6 pb-6 text-gray-600 text-lg border-t border-gray-50 pt-4">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
