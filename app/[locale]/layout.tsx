import { socialImage } from '@/lib/socialImage';
import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import '../globals.css';
import ClientLayout from "./ClientLayout";
import ConsentScripts from '@/components/ConsentScripts';
import { GOOGLE_BUSINESS_URL, SITE_URL, normalizeLocale, safeJsonLd } from '@/lib/seo';
import { OFFICE_EMAIL, PATIENT_EMAIL } from '@/lib/contact';

const locales = ['hu', 'en', 'sk', 'de'];

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

// Dinamikus metadata localenként
export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);

  const titles: Record<string, string> = {
    hu: 'Crown Dental Esztergom | Fogászat saját laborral',
    en: 'Crown Dental Esztergom | Dentistry with an in-house laboratory',
    sk: 'Crown Dental Ostrihom | Zubná klinika s vlastným laboratóriom',
    de: 'Crown Dental Esztergom | Zahnarztpraxis mit eigenem Dentallabor',
  };
  const descriptions: Record<string, string> = {
    hu: 'Modern fogászati ellátás Esztergomban saját fogtechnikai laborral, hétvégi rendelés és online időpontkérés magyar és szlovák pácienseknek.',
    en: 'Modern dental care in Esztergom with an in-house laboratory, weekend appointments and online booking.',
    sk: 'Moderná zubná klinika v Ostrihome s vlastným laboratóriom, víkendovými termínmi a online rezerváciou.',
    de: 'Moderne Zahnmedizin in Esztergom mit eigenem Dentallabor, Wochenendterminen und Online-Terminbuchung.',
  };

  const localeMap: Record<string, string> = { hu: 'hu_HU', en: 'en_GB', sk: 'sk_SK', de: 'de_DE' };

  const share = socialImage(locale, { url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: 'Crown Dental Esztergom' });
  return {
    metadataBase: new URL(SITE_URL),
    title: titles[locale] ?? titles.hu,
    description: descriptions[locale] ?? descriptions.hu,
    robots: { index: true, follow: true },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION
        ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
        : undefined,
    },
    openGraph: { siteName: 'Crown Dental', locale: localeMap[locale] ?? 'hu_HU', type: 'website', images: [share] },
    twitter: { card: 'summary_large_image', images: [share] },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Crown Dental',
      legalName: 'Crown Dental Praxis és Labor Fogászati Kft.',
      alternateName: ['Crown Dental Esztergom', 'Crown Dental Ostrihom', 'Crown Dental Zahnarztpraxis Esztergom'],
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/crown-dental.jpg` },
      image: `${SITE_URL}/og-image.jpg`,
      telephone: ['+36706042500', '+36305892468'],
      email: PATIENT_EMAIL,
      foundingDate: '1994',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Petőfi Sándor utca 11.',
        addressLocality: 'Esztergom',
        addressRegion: 'Komárom-Esztergom',
        postalCode: '2500',
        addressCountry: 'HU',
      },
      department: [{ '@id': `${SITE_URL}/esztergom#dentist` }, { '@id': `${SITE_URL}/primas-sziget#dentist` }],
      contactPoint: [{
        '@type': 'ContactPoint',
        name: 'Crown Dental Prímás Sziget',
        telephone: '+36706042500',
        email: PATIENT_EMAIL,
        contactType: 'appointments',
        availableLanguage: ['hu', 'sk', 'en', 'de'],
        areaServed: ['HU', 'SK'],
      }, {
        '@type': 'ContactPoint',
        name: 'Crown Dental Belváros — Petőfi utca',
        telephone: '+36305892468',
        email: PATIENT_EMAIL,
        contactType: 'appointments',
        availableLanguage: ['hu', 'sk', 'en', 'de'],
        areaServed: ['HU', 'SK'],
      }, {
        '@type': 'ContactPoint',
        email: OFFICE_EMAIL,
        contactType: 'business enquiries and careers',
        availableLanguage: ['hu', 'sk', 'en', 'de'],
      }],
      sameAs: [
        'https://www.facebook.com/koronafogaszatesztergom/',
        'https://www.instagram.com/crown_dental93/',
        'https://www.tiktok.com/@crowndentalhungary',
        GOOGLE_BUSINESS_URL,
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Crown Dental',
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: ['hu', 'sk', 'en', 'de'],
    },
  ],
};

export default async function LocaleLayout(props: Props) {
  const params = await props.params;

  const {
    children
  } = props;

  const { locale } = params;

  if (!locales.includes(locale)) notFound();

  // The locale is a static root parameter. Avoid request-scoped locale APIs,
  // otherwise every public route becomes private/no-store on the CDN.
  setRequestLocale(locale);
  const messages = (await import(`../../messages/${locale}.json`)).default;

  return (
    <html lang={locale}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(organizationJsonLd) }}
        />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ConsentScripts />
          <ClientLayout>{children}</ClientLayout>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
