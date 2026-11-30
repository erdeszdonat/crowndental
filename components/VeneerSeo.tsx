import type { Metadata } from 'next';
import { SITE_URL, HREFLANG_BY_LOCALE, buildLocalizedMetadata, localizedUrl, safeJsonLd } from '@/lib/seo';
import { buildVeneerOfferSchema, getVeneerOffer, VENEERS } from '@/lib/veneers.mjs';
import { formatLocalizedVeneerPrice, getVeneerLabels, normalizeVeneerLocale } from '@/lib/veneerI18n';
import { getVeneerContent, getVeneerUi, type VeneerFaq, type VeneerSlug } from './VeneerContent';

export function veneerMetadata(description: string, path: string, locale = 'hu'): Metadata {
  const language = normalizeVeneerLocale(locale);
  const slug = path === VENEERS['indirekt-hej'].path ? 'indirekt-hej' : 'direkt-hej';
  const isHollywood = path === '/hollywood-mosoly';
  const price = formatLocalizedVeneerPrice(getVeneerOffer(slug).price, language);
  const labels = getVeneerLabels(language);
  const treatment = isHollywood
    ? { hu: 'Hollywoodi mosoly', en: 'Hollywood smile', sk: 'Hollywoodsky úsmev', de: 'Hollywood Smile' }[language]
    : slug === 'direkt-hej' ? labels.directShortName : labels.indirectShortName;
  const priceTitle = {
    hu: isHollywood ? `${treatment} · foganként ${price}-tól | Crown Dental` : `${treatment} · ${price}/fog | Crown Dental`,
    en: `${treatment} · ${isHollywood ? 'from ' : ''}${price}/tooth | Crown Dental`,
    de: `${treatment} · ${isHollywood ? 'ab ' : ''}${price}/Zahn | Crown Dental`,
    sk: `${treatment} · ${isHollywood ? 'od ' : ''}${price}/zub | Crown Dental`,
  }[language];
  const imageName = isHollywood ? 'portrait' : slug === 'direkt-hej' ? 'natural' : 'ceramic';
  return buildLocalizedMetadata({ locale, path, title: priceTitle, description, image: `/images/smile-editorial/${imageName}-og.jpg` });
}

export default function VeneerSeo({ name, path, faqs, slug, now, locale = 'hu' }: {
  name: string;
  path: string;
  faqs: VeneerFaq[];
  slug?: VeneerSlug;
  now?: string;
  locale?: string;
}) {
  const language = normalizeVeneerLocale(locale);
  const labels = getVeneerLabels(language);
  const ui = getVeneerUi(language);
  const url = localizedUrl(language, path);
  const breadcrumbs = [
    { '@type': 'ListItem', position: 1, name: 'Crown Dental', item: localizedUrl(language) },
    ...(slug ? [{ '@type': 'ListItem', position: 2, name: ui.treatments, item: localizedUrl(language, '/kezelesek') }] : []),
    { '@type': 'ListItem', position: slug ? 3 : 2, name, item: url },
  ];
  const service = (treatmentSlug: VeneerSlug) => {
    const treatmentUrl = localizedUrl(language, VENEERS[treatmentSlug].path);
    const treatmentName = treatmentSlug === 'direkt-hej' ? labels.directName : labels.indirectName;
    const offer = buildVeneerOfferSchema(treatmentSlug, SITE_URL, now);
    return {
      '@type': 'Service', '@id': `${treatmentUrl}#service`, url: treatmentUrl, name: treatmentName,
      description: getVeneerContent(treatmentSlug, language).description, serviceType: treatmentName,
      provider: { '@id': `${SITE_URL}/#organization` }, areaServed: { '@type': 'City', name: 'Esztergom' },
      offers: { ...offer, url: treatmentUrl, priceSpecification: { ...offer.priceSpecification, unitText: labels.perTooth } },
    };
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, name, url, inLanguage: HREFLANG_BY_LOCALE[language],
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: breadcrumbs },
      {
        '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: HREFLANG_BY_LOCALE[language],
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question', name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      slug ? service(slug) : {
        '@type': 'ItemList', name: ui.serviceList,
        itemListElement: (['direkt-hej', 'indirekt-hej'] as const).map((key, index) => ({
          '@type': 'ListItem', position: index + 1, item: service(key),
        })),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />;
}
