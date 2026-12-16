import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import TreatmentSeoScripts from '@/components/TreatmentSeoScripts';
import { bookingHref } from '@/lib/bookingTreatment';
import { CLINIC_LOCATIONS } from '@/lib/clinicLocations';
import { patientGuideLinks } from '@/lib/patientGuideLinks';
import { buildTreatmentMetadata, getTreatmentContent, localePrefix, normalizeLocale } from '@/lib/seo';
import { getSiteCopy } from '@/lib/siteCopy';

const slug = 'fogtomes';
const path = '/kezelesek/fogtomes';
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return buildTreatmentMetadata((await params).locale, slug);
}

export default async function FillingPage({ params }: Props) {
  const locale = normalizeLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'treatmentPages.fogtomes' });
  const prefix = localePrefix(locale);
  const { faqs } = getTreatmentContent(locale, slug);

  return (
    <main className="crown-page">
      <TreatmentSeoScripts locale={locale} slug={slug} />
      <section className="crown-clinical-hero" data-cta-location="treatment_hero">
        <div className="crown-container">
          <Link className="crown-back" href={prefix + '/kezelesek'}>
            <ArrowLeft size={16} aria-hidden="true" />{getSiteCopy(locale).back}
          </Link>
          <div className="crown-hero-grid">
            <div className="crown-hero-copy">
              <h1>{t('heading')}</h1>
              <p className="crown-lead treatment-lead">{t('heroDesc')}</p>
              <dl className="mt-6">
                <dt className="text-sm font-medium">{t('heroPriceLabel')}</dt>
                <dd className="mt-1 text-3xl font-semibold">{t('heroPriceValue')}</dd>
              </dl>
              <p className="mt-3 text-sm leading-relaxed">{t('priceDetail')}</p>
              <Link className="mt-2 inline-block text-sm font-semibold text-sky-800 underline" href={prefix + '/kezelesek#diagnosztika'}>
                {t('pricesLink')}
              </Link>
              <div className="crown-actions">
                <Link className="crown-button" href={bookingHref(prefix, path)}>
                  {t('bookingCta')}<ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <ClinicPhoneLinks />
              </div>
            </div>
            <Image src="/og-esztergom.jpg" width={1200} height={630} sizes="(max-width: 900px) 100vw, 48vw" preload
              className="h-auto w-full rounded-3xl" alt={t('imageAlt')} />
          </div>
        </div>
      </section>
      <div className="crown-container grid gap-10 py-12 lg:grid-cols-[1.4fr_1fr] lg:py-16">
        <section className="faq-section">
          <h2 className="mb-6 text-3xl font-bold">{t('faqTitle')}</h2>
          {faqs?.map(({ q, a }) => (
            <div key={q} className="mb-5">
              <h3 className="mb-2 text-lg font-semibold">{q}</h3>
              <p>{a}</p>
            </div>
          ))}
          {locale === 'hu' && (
            <ul className="space-y-2">
              {[patientGuideLinks.chippedTooth, patientGuideLinks.filling].map(guide => (
                <li key={guide.slug}><Link className="font-semibold text-sky-800 underline" href={'/blog/' + guide.slug}>{guide.label}</Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="self-start rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="mb-4 text-2xl font-bold">{t('clinicsTitle')}</h2>
          <p>{t('clinicNote')}</p>
          <ul className="mt-5 space-y-4">
            {CLINIC_LOCATIONS.map(clinic => (
              <li key={clinic.id}>
                <Link className="font-semibold text-sky-800 underline" href={prefix + '/' + clinic.path}>{clinic.name}</Link>
                <span className="block text-sm">{clinic.address}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
