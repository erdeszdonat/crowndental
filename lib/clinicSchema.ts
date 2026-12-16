import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import { PATIENT_EMAIL } from '@/lib/contact';
import { localizedUrl, SITE_URL, type SupportedLocale } from '@/lib/seo';

export function buildLocationSchema(locale: SupportedLocale, index: 0 | 1) {
  const clinic = CLINIC_LOCATIONS[index];
  const copy = clinicCopy[locale];
  const url = localizedUrl(locale, clinic.path);
  return {
    '@context': 'https://schema.org', '@type': 'Dentist',
    '@id': `${SITE_URL}/${clinic.path}#dentist`, name: clinic.name,
    url, telephone: clinic.phone, email: PATIENT_EMAIL,
    mainEntityOfPage: { '@id': url },
    image: `${SITE_URL}/images/clinic/${clinic.path}.webp`,
    logo: `${SITE_URL}/brand/crown-dental.jpg`,
    currenciesAccepted: 'HUF',
    potentialAction: {
      '@type': 'AskAction',
      name: copy.book,
      inLanguage: locale,
      target: { '@type': 'EntryPoint', urlTemplate: localizedUrl(locale, 'idopont') },
    },
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    address: { '@type': 'PostalAddress', streetAddress: clinic.streetAddress, addressLocality: 'Esztergom', addressRegion: 'Komárom-Esztergom', postalCode: '2500', addressCountry: 'HU' },
    hasMap: clinic.mapUrl,
    sameAs: [clinic.mapUrl],
    description: index === 0 ? copy.imaging : copy.description,
    areaServed: [
      { '@type': 'City', name: 'Esztergom', alternateName: 'Ostrihom' },
      { '@type': 'City', name: 'Štúrovo', alternateName: 'Párkány' },
    ],
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: clinic.weekdayOpens, closes: '18:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday', 'PublicHolidays'], opens: '08:00', closes: '20:00' },
    ],
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: copy.accessible, value: true },
      { '@type': 'LocationFeatureSpecification', name: copy.freeParking, value: index === 1 },
    ],
  };
}
