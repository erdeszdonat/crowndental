import type { Metadata } from 'next';
import { clinicCopy } from '@/lib/clinicLocations';
import { buildLocationSchema } from '@/lib/clinicSchema';
import { getTreatmentImages } from '@/lib/treatmentImages';
import { ClinicImageProvider } from './ClinicImages';
import { clinicFaqs } from './clinicFaqs';
import { buildFaqJsonLd } from '@/lib/faqSchema';
import {
  buildBreadcrumbJsonLd,
  buildLocalizedMetadata,
  localizedUrl,
  normalizeLocale,
  safeJsonLd,
  type SupportedLocale,
} from '@/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const seoContent: Record<SupportedLocale, { title: string; description: string; keywords: string[] }> = {
  hu: {
    title: 'Fogorvos Esztergomban | Crown Dental Belváros',
    description: 'Fogorvos Esztergomban, a Petőfi Sándor utca 11. alatt. A Crown Dental Belvárosban helyben készül a röntgen és a CBCT. Hétvégén is 8–20 óráig rendelünk.',
    keywords: ['fogorvos Esztergom', 'Esztergom fogorvos', 'fogászat Esztergom', 'fogorvos Komárom-Esztergom'],
  },
  en: {
    title: 'Dentist in central Esztergom | Crown Dental Belváros',
    description: 'Visit Crown Dental Belváros at Petőfi Sándor utca 11, Esztergom. On-site dental X-rays, CBCT and laboratory. Open 08:00–20:00 on weekends and holidays.',
    keywords: ['dentist Esztergom', 'dental clinic Esztergom', 'dentist Hungary', 'Crown Dental Esztergom'],
  },
  sk: {
    title: 'Zubár v centre Ostrihomu | Crown Dental Belváros',
    description: 'Crown Dental Belváros v Ostrihome, Petőfi Sándor utca 11, blízko Štúrova. RTG, CBCT a vlastné laboratórium. Cez víkendy a maďarské sviatky 08:00–20:00.',
    keywords: ['zubár Ostrihom', 'zubná klinika Ostrihom', 'zubár Štúrovo', 'zubár Maďarsko', 'zubár pri Štúrove'],
  },
  de: {
    title: 'Zahnarzt im Zentrum von Esztergom | Crown Dental Belváros',
    description: 'Crown Dental Belváros, Petőfi Sándor utca 11, Esztergom. Röntgen, DVT und eigenes Labor vor Ort. Am Wochenende und an ungarischen Feiertagen von 8 bis 20 Uhr.',
    keywords: ['Zahnarzt Esztergom', 'Zahnklinik Esztergom', 'Zahnarzt Ungarn', 'Crown Dental Esztergom'],
  },
};

const clinicDescriptions: Record<SupportedLocale, string> = {
  hu: 'Teljes körű fogászati rendelő és saját fogtechnikai labor Esztergom belvárosában, hétvégi ellátással magyar és szlovák pácienseknek.',
  en: 'Comprehensive dental clinic with an in-house dental laboratory in central Esztergom, offering weekend care for Hungarian and international patients.',
  sk: 'Komplexná zubná klinika s vlastným zubnotechnickým laboratóriom v centre Ostrihomu, dostupná aj cez víkend pre pacientov zo Slovenska.',
  de: 'Umfassende Zahnklinik mit eigenem Dentallabor im Zentrum von Esztergom, mit Wochenendterminen für Patienten aus Ungarn und dem Ausland.',
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  return buildLocalizedMetadata({
    locale,
    path: 'esztergom',
    image: '/og-esztergom.jpg',
    ...seoContent[locale],
  });
}

function buildClinicJsonLd(locale: SupportedLocale) {
  const location = buildLocationSchema(locale, 0);
  return {
    ...location,
    alternateName: ['Crown Dental Ostrihom', 'Crown Dental Esztergomi Rendelő', 'Crown Dental Zahnarztpraxis Esztergom'],
    description: clinicDescriptions[locale],
    foundingDate: '1994',
    priceRange: '$$',
    paymentAccepted: 'Cash, Credit Card',
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 47.79269,
      longitude: 18.74323,
    },
    areaServed: [
      { '@type': 'City', name: 'Esztergom' },
      { '@type': 'AdministrativeArea', name: 'Komárom-Esztergom' },
      { '@type': 'City', name: 'Štúrovo', alternateName: 'Párkány' },
      { '@type': 'City', name: 'Komárno' },
      { '@type': 'Country', name: 'Slovakia', alternateName: 'Szlovákia' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: locale === 'sk' ? 'Zubné ošetrenia' : locale === 'en' ? 'Dental treatments' : locale === 'de' ? 'Zahnbehandlungen' : 'Fogászati kezelések',
      itemListElement: [
        ['kezelesek/allapotfelmeres', { hu: 'Fogászati állapotfelmérés', sk: 'Vstupné vyšetrenie', en: 'Dental examination', de: 'Zahnärztliche Untersuchung' }[locale]],
        ['kezelesek/fogtechnikai-megoldasok', { hu: 'Saját fogtechnikai labor', sk: 'Vlastné zubnotechnické laboratórium', en: 'In-house dental laboratory', de: 'Eigenes Dentallabor' }[locale]],
        ['kezelesek/implantatum', { hu: 'Fogászati implantátum', sk: 'Zubné implantáty', en: 'Dental implants', de: 'Zahnimplantate' }[locale]],
        ['kezelesek/koronak-hidak', { hu: 'Koronák és hidak', sk: 'Korunky a mostíky', en: 'Crowns and bridges', de: 'Kronen und Brücken' }[locale]],
        ['kezelesek/fogszabalyozas', { hu: 'Fogszabályozás', sk: 'Ortodoncia', en: 'Orthodontics', de: 'Kieferorthopädie' }[locale]],
        ['kezelesek/fogsor', { hu: 'Fogsorkészítés', sk: 'Zubné náhrady', en: 'Dentures', de: 'Zahnersatz' }[locale]],
        ['diagnosztika', clinicCopy[locale].imagingLink],
      ].map(([path, name]) => {
        const url = localizedUrl(locale, path);
        return {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            '@id': url + (path === 'diagnosztika' ? '#service' : '#procedure'),
            name, url,
            provider: { '@id': location['@id'] },
          },
        };
      }),
    },
  };
}

export default async function EsztergomLayout(props: Props) {
  const [params, images] = await Promise.all([props.params, getTreatmentImages()]);

  const locale = normalizeLocale(params.locale);
  const clinicJsonLd = buildClinicJsonLd(locale);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    locale,
    'esztergom',
    locale === 'sk' ? 'Crown Dental Ostrihom' : 'Crown Dental Esztergom',
  );
  const faqJsonLd = buildFaqJsonLd(clinicFaqs[locale]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(clinicJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <ClinicImageProvider images={images}>{props.children}</ClinicImageProvider>
    </>
  );
}
