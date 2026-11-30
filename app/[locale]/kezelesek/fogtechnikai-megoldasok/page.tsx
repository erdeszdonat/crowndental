import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import DigitalPlanViewer from '@/components/DigitalPlanViewer';
import { getTreatmentImages } from '@/lib/treatmentImages';
import FogtechnikaClient from './FogtechnikaClient';
import TreatmentSeoScripts from '@/components/TreatmentSeoScripts';
import { buildTreatmentMetadata, normalizeLocale } from '@/lib/seo';

const slug = 'fogtechnikai-megoldasok' as const;

type TreatmentPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: TreatmentPageProps): Promise<Metadata> {
  const params = await props.params;
  return buildTreatmentMetadata(params.locale, slug);
}

export default async function FogtechnikaPage(props: TreatmentPageProps) {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  const [images, t] = await Promise.all([
    getTreatmentImages(),
    getTranslations({ locale, namespace: 'treatmentPages.fogtechnikai-megoldasok' }),
  ]);
  return (
    <>
      <TreatmentSeoScripts locale={params.locale} slug={slug} />
      <FogtechnikaClient imageUrl={images[slug] ?? ''}>
        <section id="digitalis-terv" aria-labelledby="lab-plan-title" className="border-y border-[var(--crown-line)] bg-white">
          <div className="crown-container">
            <div className="mb-7 max-w-3xl sm:mb-10">
              <h2 id="lab-plan-title" className="text-4xl leading-tight">{t('planTitle')}</h2>
              <p className="crown-lead mt-4">{t('planIntro')}</p>
            </div>
            <DigitalPlanViewer locale={locale} />
          </div>
        </section>
      </FogtechnikaClient>
    </>
  );
}
