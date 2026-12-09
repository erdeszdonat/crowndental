import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Clock3, MapPin, Phone } from 'lucide-react';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import { buildLocationSchema } from '@/lib/clinicSchema';
import { diagnosticScans } from '@/lib/diagnosticBooking';
import { imagingPatientGuides } from '@/lib/patientGuideLinks';
import { SITE_URL, buildBreadcrumbJsonLd, buildLocalizedMetadata, localePrefix, localizedUrl, normalizeLocale, safeJsonLd } from '@/lib/seo';
import { imagingCopy } from './content';
import styles from './page.module.css';

type Props = { params: Promise<{ locale: string }> };
const path = 'diagnosztika';
const clinic = CLINIC_LOCATIONS[0];
const photo = '/images/diagnostics/imaging-centre.webp';

export async function generateMetadata({ params }: Props) {
  const locale = normalizeLocale((await params).locale);
  const t = imagingCopy[locale];
  return buildLocalizedMetadata({ locale, path, title: t.metaTitle, description: t.description, image: photo, imageHeight: 800 });
}

export default async function DiagnosticsPage({ params }: Props) {
  const locale = normalizeLocale((await params).locale);
  const t = imagingCopy[locale];
  const local = clinicCopy[locale];
  const prefix = localePrefix(locale);
  const url = localizedUrl(locale, path);
  const phoneHref = 'tel:' + clinic.phone;
  const booking = prefix + '/idopont?kezeles=';
  const amount = new Intl.NumberFormat(locale, { style: 'currency', currency: 'HUF', maximumFractionDigits: 0, useGrouping: true });
  const provider = buildLocationSchema(locale, 0);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': url + '#service',
    name: t.heading,
    url,
    description: t.description,
    provider,
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceLocation: { '@id': provider['@id'] },
      servicePhone: { '@type': 'ContactPoint', telephone: clinic.phone },
      serviceUrl: SITE_URL + booking + 'diagnosztika',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t.scansTitle,
      itemListElement: diagnosticScans.map(({ id, fee }) => ({
        '@type': 'Offer',
        price: fee,
        priceCurrency: 'HUF',
        url: SITE_URL + booking + id,
        itemOffered: {
          '@type': 'Service',
          '@id': url + '#' + id,
          name: t.scans[id].name,
          description: t.scans[id].detail,
        },
      })),
    },
  };

  return (
    <main className={styles.main}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd(locale, path, t.heading)) }} />
      <section className={styles.hero} aria-labelledby="diagnostics-title" data-cta-location="landing_hero">
        <div className={styles.heroInner}>
          <div className={styles.intro}>
            <p className={styles.location}>{t.centre}</p>
            <h1 id="diagnostics-title">{t.heading}</h1>
            <p className={styles.sameDay}><Clock3 size={20} aria-hidden="true" />{t.day}</p>
            <p className={styles.arrival}>{t.walkIn} {t.wait}</p>
            <div className={styles.actions}>
              <Link href={booking + 'diagnosztika'} className={styles.request}>{t.book}<ArrowUpRight size={17} aria-hidden="true" /></Link>
              <a href={phoneHref} className={styles.call}><Phone size={16} aria-hidden="true" />{clinic.phoneLabel}</a>
            </div>
            <div className={styles.quickLinks}>
              <a className={styles.jump} href={clinic.mapUrl} aria-label={clinic.address + ' · ' + local.directions}>
                <MapPin size={16} aria-hidden="true" />{clinic.streetAddress}
              </a>
              <a className={styles.jump} href="#vizsgalatok">{t.scansTitle}<ArrowDown size={15} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className={styles.illustration}>
            <picture>
              <source media="(max-width: 700px)" srcSet="/images/diagnostics/imaging-centre-mobile.webp" />
              <img src={photo} alt="" width={1200} height={800} fetchPriority="high" />
            </picture>
            <figcaption>{t.photo}</figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.priceSection} id="vizsgalatok" aria-labelledby="diagnostics-fees">
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <h2 id="diagnostics-fees">{t.scansTitle}</h2>
            <Link href={prefix + '/kezelesek#arlista'} prefetch={false}>{t.feesLink}<ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <ul className={styles.prices} data-cta-location="treatment_card">
            {diagnosticScans.map(({ id, fee }) => (
              <li key={id} id={id}>
                <div>
                  <h3>{t.scans[id].name}</h3>
                  <p>{t.scans[id].detail}</p>
                </div>
                <div className={styles.priceAction}>
                  <span>{amount.format(fee)}</span>
                  <Link href={booking + id} aria-label={t.scans[id].name + ' · ' + t.book}>
                    {t.book}<ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.visit} aria-labelledby="diagnostics-visit">
        <div className={styles.container}>
          <h2 id="diagnostics-visit">{t.practical}</h2>
          <div className={styles.visitGrid}>
            <div>
              <h3>{t.referral}</h3>
              <p>{t.referralDetail}</p>
              <p>{t.report}</p>
            </div>
            <div className={styles.contact}>
              <h3>{t.clinic}</h3>
              <address>
                <strong>{clinic.name}</strong>
                <span>{clinic.address}</span>
              </address>
              <dl className={styles.hours}>
                <div><dt>{local.weekdays}</dt><dd>{clinic.weekdayOpens}–18:00</dd></div>
                <div><dt>{local.weekend}</dt><dd>08:00–20:00</dd></div>
              </dl>
              <div className={styles.contactLinks}>
                <a href={clinic.mapUrl}><MapPin size={16} aria-hidden="true" />{local.directions}</a>
                <a href={phoneHref}><Phone size={15} aria-hidden="true" />{clinic.phoneLabel}</a>
              </div>
            </div>
          </div>
        </div>
      </section>
      {locale === 'hu' && (
        <section className={styles.guideSection} aria-labelledby="diagnostics-guides">
          <div className={styles.container}>
            <h2 id="diagnostics-guides">Fogászati CT és röntgen – páciensútmutatók</h2>
            <ul className={styles.guides}>
              {imagingPatientGuides.map(guide => (
                <li key={guide.slug}>
                  <Link href={'/blog/' + guide.slug}>{guide.shortLabel}<ArrowUpRight size={15} aria-hidden="true" /></Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
