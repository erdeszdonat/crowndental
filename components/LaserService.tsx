import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Clock3 } from 'lucide-react';
import ClinicPhoneLinks from './ClinicPhoneLinks';
import { buildFaqJsonLd } from '@/lib/faqSchema';
import { laserContent } from '@/lib/laserContent';
import { laserGuideSlugs, type LaserGuideKey } from '@/lib/laserGuides';
import { laserBookingPath, laserFee, laserFees, type LaserId, type LaserSlug } from '@/lib/laserPrices';
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, localePrefix, localizedUrl, normalizeLocale, safeJsonLd, SITE_URL } from '@/lib/seo';
import { getSiteCopy } from '@/lib/siteCopy';

export function laserMetadata(language: string, slug: LaserSlug) {
  const locale = normalizeLocale(language);
  const service = laserContent[locale].services[slug];
  return buildLocalizedMetadata({
    locale, path: 'kezelesek/' + slug, title: service.metaTitle + ' | Crown Dental', description: service.description,
  });
}

const serviceGroups = [
  { key: 'serules', anchor: 'serules', ids: ['afta', 'herpesz', 'nyalkahartya', 'fogsor', 'fogszabalyozo'] },
  { key: 'utokezeles', anchor: 'mutet-utan', ids: ['foghuzas', 'bolcsessegfog', 'implantacio', 'csontpotlas', 'mutet-utan'] },
  { key: 'iny', anchor: 'iny', ids: ['inygyulladas', 'fogagy'] },
  { key: 'kiegeszites', anchor: 'rovid', ids: ['rovid'] },
] as const;

const evidence = {
  gum: { label: 'EFP · S3, 2.4–2.5', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7891343/' },
  apdt: { label: 'Cochrane · aPDT', href: 'https://doi.org/10.1002/14651858.CD011778.pub2' },
  ulcer: { label: 'Systematic Reviews · 2024', href: 'https://pubmed.ncbi.nlm.nih.gov/39039581/' },
  urgent: { label: 'NHS · Dental care', href: 'https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/' },
};

export default function LaserService({ language, slug }: { language: string; slug: LaserSlug }) {
  const locale = normalizeLocale(language);
  const prefix = localePrefix(locale);
  const copy = laserContent[locale], site = getSiteCopy(locale), service = copy.services[slug];
  const apdt = slug === 'apdt';
  const fees = laserFees(locale, slug);
  const featured = fees[0];
  const groups = apdt ? [{ key: null, anchor: 'teruletek', ids: fees.map(row => row.id) }] : serviceGroups;
  const booking = prefix + '/idopont?kezeles=' + (apdt ? 'apdt' : 'lagylezer');
  const other = prefix + '/kezelesek/' + (apdt ? 'lagylezer-terapia' : 'apdt');
  const guideKeys: LaserGuideKey[] = apdt ? ['apdt'] : ['afta', 'irritation', 'aftercare'];
  const sources = apdt ? [evidence.gum, evidence.apdt] : [evidence.ulcer, evidence.urgent, evidence.gum];
  const photo = '/images/laser/' + (apdt ? 'apdt' : 'lagylezer') + '.webp';
  const path = 'kezelesek/' + slug, url = localizedUrl(locale, path);
  const schema = {
    '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service',
    name: service.title, description: service.description, url, image: SITE_URL + photo,
    provider: { '@id': SITE_URL + '/#organization' }, areaServed: 'Esztergom',
    offers: fees.map(({ id, name, price }) => ({
      '@type': 'Offer', name, price, priceCurrency: 'HUF', url: url + '#' + id,
    })),
  };

  return (
    <main className="crown-page">
      {[schema, buildBreadcrumbJsonLd(locale, path, service.title), buildFaqJsonLd(service.questions)].map(item =>
        <script key={item['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(item) }} />
      )}
      <section className="crown-clinical-hero" data-cta-location="treatment_hero">
        <div className="crown-container">
          <Link className="crown-back" href={prefix + '/kezelesek'}><ArrowLeft size={16} aria-hidden />{site.back}</Link>
          <div className="crown-hero-grid">
            <div className="min-w-0">
              <h1 lang={locale} className="hyphens-manual">{service.title}</h1>
              <p className="crown-lead treatment-lead">{service.introduction}</p>
              <dl className="mt-6 border-l-2 border-[var(--crown-accent)] pl-4">
                <dt className="font-medium">{featured.name}</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <strong className="text-3xl tracking-tight">{laserFee(locale, featured.price)}</strong>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium"><Clock3 size={16} aria-hidden />{featured.minutes} {copy.min}</span>
                </dd>
              </dl>
              <p className="mt-3 text-sm leading-relaxed text-[var(--crown-muted)]">{service.featuredNote}</p>
              <div className="crown-actions">
                <Link className="crown-button" href={apdt ? booking : prefix + laserBookingPath('afta')}>
                  {service.cta}<ArrowUpRight size={18} aria-hidden />
                </Link>
                <a className="crown-button crown-button-secondary" href="#arak">{copy.prices}<ArrowDown size={16} aria-hidden /></a>
              </div>
            </div>
            <figure className="min-w-0">
              <Image className="h-auto w-full rounded-3xl" src={photo} alt={service.imageAlt} width={1200} height={800}
                sizes="(max-width: 767px) 100vw, (max-width: 1248px) 45vw, 525px" preload />
              <figcaption className="mt-2 text-right text-xs text-[var(--crown-muted)]">{copy.illustration}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="crown-container grid items-start gap-12 py-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:py-16">
        <section id="arak" className="min-w-0" data-cta-location="treatment_prices">
          <h2 className="mb-3 text-3xl">{service.priceHeading}</h2>
          <p className="text-sm leading-relaxed text-[var(--crown-muted)]">{copy.timeNote}</p>
          {groups.map(({ key, anchor, ids }) => (
            <section key={anchor} id={anchor} className="mt-7">
              {key && <h3 className="mb-1 text-lg text-[var(--crown-evergreen)]">{copy.sections[key]}</h3>}
              <ul className="divide-y divide-[var(--crown-line)] border-y border-[var(--crown-line)]">
                {fees.filter(row => (ids as readonly LaserId[]).includes(row.id)).map(row => {
                  const content = <>
                    <span className="min-w-0 text-[0.94rem] font-medium leading-snug [overflow-wrap:anywhere]">{row.name}</span>
                    <span className="ml-auto flex shrink-0 items-center gap-2">
                      <span className="text-right">
                        <strong className="block whitespace-nowrap">{laserFee(locale, row.price)}</strong>
                        <span className="block text-xs text-[var(--crown-muted)]">{row.minutes} {copy.min}</span>
                      </span>
                      {row.id !== 'rovid' && <ArrowUpRight className="text-[var(--crown-accent)]" size={18} aria-hidden />}
                    </span>
                  </>;
                  return (
                    <li key={row.id} id={row.id === anchor ? undefined : row.id} className="scroll-mt-28">
                      {row.id === 'rovid' ? <div className="flex items-center gap-3 py-4 pr-[26px]">{content}</div> :
                        <Link className="flex items-center gap-3 py-4 hover:text-[var(--crown-accent)]" prefetch={false}
                          href={prefix + laserBookingPath(row.id)}>
                          <span className="sr-only">{site.book} – </span>{content}
                        </Link>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div className="mt-8 rounded-2xl bg-[var(--crown-surface)] p-5 sm:p-7">
            <p className="mb-5 text-sm leading-relaxed">{site.location}</p>
            <Link className="crown-button" href={booking}>{site.book}<ArrowUpRight size={17} aria-hidden /></Link>
            <div className="mt-5"><ClinicPhoneLinks /></div>
          </div>
        </section>

        <div className="min-w-0 space-y-10">
          <section>
            <h2 className="mb-5 text-2xl">{copy.processTitle}</h2>
            <ol className="space-y-5">
              {service.process.map((step, index) => (
                <li key={step} className="flex items-start gap-4">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--crown-surface-strong)] text-sm font-semibold text-[var(--crown-accent)]">{index + 1}</span>
                  <p className="leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </section>
          <section className="faq-section">
            <h2 className="mb-3 text-2xl">{copy.faq}</h2>
            {service.questions.map(({ q, a }) => (
              <details key={q} className="group border-b border-[var(--crown-line)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold leading-snug focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
                  {q}<ChevronDown size={17} className="shrink-0 group-open:rotate-180" aria-hidden />
                </summary>
                <p className="pb-5 leading-relaxed text-[var(--crown-muted)]">{a}</p>
              </details>
            ))}
          </section>
          <section>
            <h2 className="mb-4 text-2xl">{copy.guidesTitle}</h2>
            <ul className="space-y-4">
              {guideKeys.map(id => (
                <li key={id}><Link className="flex items-start gap-3 font-semibold text-[var(--crown-evergreen)] underline underline-offset-4" href={prefix + '/blog/' + laserGuideSlugs[id][locale]}>
                  <ArrowRight size={17} aria-hidden className="mt-1 shrink-0" />{copy.guides[id]}
                </Link></li>
              ))}
            </ul>
            <Link href={other} className="mt-7 flex items-center justify-between gap-4 rounded-2xl border border-[var(--crown-line)] p-5 font-semibold hover:border-[var(--crown-accent)]">
              {service.other}<ArrowRight size={20} aria-hidden className="shrink-0 text-[var(--crown-accent)]" />
            </Link>
          </section>
          <section className="text-sm text-[var(--crown-muted)]">
            <h2>{copy.sources}</h2>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              {sources.map(source => <li key={source.href}><a className="underline underline-offset-4" href={source.href}>{source.label}</a></li>)}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
