import { getTranslations } from 'next-intl/server';
import TreatmentsClient from './TreatmentsClient';
import { getTreatmentImages } from '@/lib/treatmentImages';
import { getVeneerOffer } from '@/lib/veneers.mjs';
import { buildBreadcrumbJsonLd, normalizeLocale, safeJsonLd } from '@/lib/seo';

export const revalidate = 3600;

export default async function TreatmentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  const [images, t] = await Promise.all([getTreatmentImages(), getTranslations({ locale, namespace: 'treatments' })]);
  const breadcrumb = buildBreadcrumbJsonLd(locale, 'kezelesek', t('heroTitle1') + ' ' + t('heroTitle2'));
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
    <TreatmentsClient images={images} directOffer={getVeneerOffer('direkt-hej')} />
  </>;
}
