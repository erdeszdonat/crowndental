import type { Metadata } from 'next';
import {
  buildBreadcrumbJsonLd,
  buildLocalizedMetadata,
  localizedUrl,
  normalizeLocale,
  safeJsonLd,
  type SupportedLocale,
} from '@/lib/seo';

type BudapestLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const metadataByLocale: Record<
  SupportedLocale,
  { title: string; description: string; keywords: string[] }
> = {
  hu: {
    title: 'Crown Dental Budapest – a Római-parti rendelő nyitása',
    description:
      'A budapesti rendelő még nem fogad pácienseket. A nyitásig két esztergomi fogászatunkon kérhet időpontot, hétvégére is. Címek, telefonszámok és útvonalterv.',
    keywords: ['fogorvos Budapest', 'fogászat Budapest', 'Crown Dental Budapest', 'fogorvos Római-part'],
  },
  en: {
    title: 'Crown Dental Budapest | Római-part dental clinic opening',
    description:
      'Our Budapest dental clinic is not yet open. Find directions, phone numbers and weekend appointments at our two Esztergom clinics.',
    keywords: ['dentist Budapest', 'dental clinic Budapest', 'Crown Dental Budapest'],
  },
  sk: {
    title: 'Crown Dental Budapešť | Otvorenie ambulancie na Római-part',
    description:
      'Ambulancia v Budapešti ešte nie je otvorená. V našich dvoch ambulanciách v Ostrihome si môžete dohodnúť termín aj cez víkend. Kontakty a navigácia.',
    keywords: ['zubár Budapešť', 'zubná klinika Budapešť', 'Crown Dental Budapešť'],
  },
  de: {
    title: 'Crown Dental Budapest | Eröffnung der Praxis am Római-part',
    description: 'Unsere Praxis in Budapest ist noch nicht geöffnet. Hier finden Sie die Anfahrt und Telefonnummern unserer beiden Praxen in Esztergom mit Wochenendterminen.',
    keywords: ['Zahnarzt Budapest', 'Zahnklinik Budapest', 'Crown Dental Budapest'],
  },
};

export async function generateMetadata(props: BudapestLayoutProps): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  return buildLocalizedMetadata({
    locale,
    path: 'budapest',
    image: '/og-budapest.jpg',
    ...metadataByLocale[locale],
  });
}

export default async function BudapestLayout(props: BudapestLayoutProps) {
  const params = await props.params;

  const {
    children
  } = props;

  const locale = normalizeLocale(params.locale);
  const pageUrl = localizedUrl(locale, 'budapest');
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: metadataByLocale[locale].title,
    description: metadataByLocale[locale].description,
    inLanguage: locale,
    isPartOf: { '@id': 'https://www.crowndental.hu/#website' },
    about: {
      '@type': 'Place',
      name: 'Crown Dental Budapest',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Királyok útja 55.',
        addressLocality: 'Budapest',
        addressRegion: 'Budapest III. kerület',
        postalCode: '1039',
        addressCountry: 'HU',
      },
    },
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    locale,
    'budapest',
    locale === 'sk' ? 'Crown Dental Budapešť' : 'Crown Dental Budapest',
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(pageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      {children}
    </>
  );
}
