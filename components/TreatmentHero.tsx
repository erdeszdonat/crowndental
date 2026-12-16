'use client';

import { priceSection } from '@/lib/priceSections';
import { bookingHref } from '@/lib/bookingTreatment';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { sanityImageUrl } from '@/lib/sanityImage';
import { getSiteCopy } from '@/lib/siteCopy';

export default function TreatmentHero({ imageUrl, contentKey }: { imageUrl: string; contentKey: string }) {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const t = useTranslations(`treatmentPages.${contentKey}`);
  const copy = getSiteCopy(locale);
  const fees = useTranslations('treatments');
  const section = priceSection(contentKey);
  const category = (fees.raw('priceCategories') as Array<{ id: string; title: string }>).find(row => row.id === section);

  return (
    <section className="crown-clinical-hero" data-cta-location="treatment_hero">
      <div className="crown-container">
        <Link href={`${p}/kezelesek`} className="crown-back"><ArrowLeft size={16} aria-hidden="true" />{copy.back}</Link>
        <div className="crown-hero-grid">
          <div className="crown-hero-copy">
            <p className="crown-eyebrow">{t('heroBadge')}</p>
            <h1>{t('heroTitle').replace(/\n/g, ' ')}</h1>
            <p className="crown-lead">{t('heroDesc')}</p>
            <div className="crown-actions">
              <Link href={bookingHref(p, '/kezelesek/' + contentKey)} className="crown-button">{copy.book}<ArrowUpRight size={19} aria-hidden="true" /></Link>
              <ClinicPhoneLinks tone="light" />
            </div>
            {category && <Link prefetch={false} href={p + '/kezelesek#' + category.id} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-sky-800 underline underline-offset-4">
              {fees('priceListTitle')} · {category.title}
            </Link>}
          </div>
          <div className="crown-hero-visual">
            <div className="crown-hero-photo">
              {imageUrl && <img src={sanityImageUrl(imageUrl, 1000)} alt={t('heroTitle').replace(/\n/g, ' ')} width={1000} height={850} fetchPriority="high" />}
            </div>
            <div className="crown-price-note">
              <span>{t('heroPriceLabel')}</span>
              <strong>{t('heroPriceValue')}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
