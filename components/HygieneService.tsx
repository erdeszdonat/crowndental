import LaserAftercareLink from '@/components/LaserAftercareLink';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import ClinicPhoneLinks from './ClinicPhoneLinks';
import BookingSpecialist from './BookingSpecialist';
import { hygieneCopy, hygieneFee, hygieneGuides, hygienePrices, type HygieneSlug } from '@/lib/hygiene';
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, localePrefix, localizedUrl, normalizeLocale, safeJsonLd, SITE_URL } from '@/lib/seo';
import { getSiteCopy } from '@/lib/siteCopy';

export function hygieneMetadata(language: string, slug: HygieneSlug) {
  const locale = normalizeLocale(language);
  const { copy, service } = hygieneCopy(locale, slug);
  const fee = hygieneFee(locale, hygienePrices[slug]);
  const rates = slug === 'air-polishing'
    ? copy.base + ' · ' + hygieneFee(locale, hygienePrices.fogko) + ' / ' + copy.unit + '. '
    : '';
  return buildLocalizedMetadata({
    locale, path: 'kezelesek/' + slug, title: service.title + ' | Crown Dental',
    description: rates + service.name + ' · ' + fee + ' / ' + copy.unit + '. ' + service.lead,
    image: '/images/hygiene/' + slug + '.webp', imageHeight: 675,
  });
}

export default function HygieneService({ language, slug }: { language: string; slug: HygieneSlug }) {
  const locale = normalizeLocale(language);
  const p = localePrefix(locale), site = getSiteCopy(locale);
  const { copy, service } = hygieneCopy(locale, slug);
  const price = hygienePrices[slug], fee = (amount: number) => hygieneFee(locale, amount);
  const other = slug === 'air-polishing' ? 'premium-biofilm-terapia' : 'air-polishing';
  const path = 'kezelesek/' + slug, url = localizedUrl(locale, path);
  const cleaningOptions = [['fogko', copy.base], ['air-polishing', copy.air.name]] as const;
  const schema = {
    '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service', url, name: service.name,
    description: service.lead, image: SITE_URL + '/images/hygiene/' + slug + '.webp',
    provider: { '@id': SITE_URL + '/#organization' }, areaServed: 'Esztergom',
    offers: { '@type': 'Offer', url, priceCurrency: 'HUF', price, priceSpecification: {
      '@type': 'UnitPriceSpecification', price, priceCurrency: 'HUF',
      referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: copy.unit },
    } },
  };
  const booking = p + '/idopont?kezeles=' + slug;
  return <main className="crown-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd(locale, path, service.name)) }} />
    <section className="crown-clinical-hero" data-cta-location="treatment_hero">
      <div className="crown-container">
        <Link className="crown-back" href={p + '/kezelesek'}><ArrowLeft size={16} />{site.back}</Link>
        <div className="crown-hero-grid">
          <div>
            <h1>{service.title}</h1>
            <p className="crown-lead">{service.lead}</p>
            {slug === 'air-polishing' ? (
              <div className="mt-5">
                {cleaningOptions.map(([id, name]) => (
                  <div key={id} id={id} className="scroll-mt-24 flex flex-wrap items-center justify-between gap-x-4 border-b border-slate-300 py-3">
                    <div>
                      <h2 className="font-semibold">{name}</h2>
                      <p><strong>{fee(hygienePrices[id])}</strong> / {copy.unit}</p>
                      <p className="text-sm text-slate-600">{copy.both} · {fee(hygienePrices[id] * 2)}</p>
                      {id === 'air-polishing' && <BookingSpecialist locale={locale} treatment={id} />}
                    </div>
                    <Link href={p + '/idopont?kezeles=' + id} className="inline-flex min-h-11 items-center gap-1 font-semibold text-sky-800 underline underline-offset-4" aria-label={site.book + ' – ' + name}>
                      {site.book}<ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                ))}
                <p className="my-4 text-sm text-slate-600">{site.location}</p>
                <ClinicPhoneLinks tone="light" />
              </div>
            ) : (
              <>
                <p className="mt-5 text-2xl font-bold">{fee(price)} / {copy.unit}</p>
                <BookingSpecialist locale={locale} treatment={slug} />
                <div className="crown-actions"><Link className="crown-button" href={booking}>{site.book}<ArrowUpRight size={18} /></Link><ClinicPhoneLinks tone="light" /></div>
              </>
            )}
          </div>
          <figure><img className="w-full rounded-3xl" src={'/images/hygiene/' + slug + '.webp'} width={1200} height={675} fetchPriority="high" alt={service.alt} />
            <figcaption className="mt-2 text-sm text-slate-600">{copy.imageLabel}</figcaption></figure>
        </div>
      </div>
    </section>
    <div className="crown-container grid gap-12 py-12 lg:grid-cols-[1.25fr_1fr] lg:py-20">
      <div className="space-y-8">
        <section><h2 className="mb-4 text-3xl font-bold">{copy.process}</h2><ol className="list-decimal space-y-4 pl-6">{service.steps.map(step => <li key={step}>{step}</li>)}</ol></section>
        <section><h2 className="mb-3 text-2xl font-bold">{service.question}</h2><p>{service.answer}</p></section>
        {locale === 'hu' && (
          <ul className="space-y-3 font-semibold text-sky-800 underline">
            <li><Link href={'/blog/' + hygieneGuides[slug]}>{slug === 'air-polishing' ? 'Kávéfolt vagy fogkő? Így segíthet az air polishing' : 'Mit mutat meg a lepedékfestés fogmosás után?'}</Link></li>
            {slug === 'air-polishing' && <li><Link href="/blog/elso-fogkoeltavolitas-erzekeny-fogakkal">Mire számíthat az első fogkőeltávolításnál, ha érzékenyek a fogai?</Link></li>}
          </ul>
        )}
      </div>
      <section className="self-start rounded-2xl border border-slate-200 bg-slate-50 p-6">
        {slug === 'air-polishing' ? (
          <>
            <h2 className="mb-3 text-2xl font-bold">{copy.bio.name}</h2>
            <p>{copy.bio.lead}</p>
            <p className="my-3 font-semibold">{fee(hygienePrices['premium-biofilm-terapia'])} / {copy.unit}</p>
            <Link className="font-semibold text-sky-800 underline" href={p + '/kezelesek/' + other}>{site.details}<span className="sr-only"> – {copy.bio.name}</span></Link>
          </>
        ) : (
          <>
            <h2 className="mb-5 text-2xl font-bold">{copy.prices}</h2>
            <dl className="space-y-4">{([...cleaningOptions, ['premium-biofilm-terapia', copy.bio.name]] as const).map(([id, name]) =>
              <div key={id}><dt>{name}</dt><dd className="font-semibold">{fee(hygienePrices[id])} / {copy.unit}</dd></div>)}</dl>
            <p className="my-5 border-t border-slate-300 pt-4">{service.name} · {copy.both} · <strong>{fee(2 * price)}</strong></p>
            <Link className="crown-button" href={booking}>{site.book}<ArrowUpRight size={16} /></Link>
            <p className="mt-5"><Link className="font-semibold text-sky-800 underline" href={p + '/kezelesek/' + other}>{hygieneCopy(locale, other).service.name}</Link></p>
          </>
        )}
      </section>
    </div>
    <LaserAftercareLink topic="apdt" />
  </main>;
}
