import type { Metadata } from 'next';
import { createClient } from 'next-sanity';
import CareerClient from './CareerClient';
import { apiVersion, dataset, projectId } from '@/sanity/env';
import {
  buildBreadcrumbJsonLd,
  buildLocalizedMetadata,
  localizedUrl,
  normalizeLocale,
  safeJsonLd,
  type SupportedLocale,
} from '@/lib/seo';

type CareerPageProps = { params: Promise<{ locale: string }> };

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
});

const careerHeroImageQuery = `*[_type == "treatment" && slug.current == "karrier"][0]{
  "url": coalesce(mainImage.asset->url, heroImage.asset->url)
}`;

async function getCareerHeroImageUrl(): Promise<string | null> {
  try {
    const result = await client.fetch<{ url?: string } | null>(
      careerHeroImageQuery,
      {},
      { next: { revalidate } },
    );

    if (!result?.url) return null;

    const url = new URL(result.url);
    return url.protocol === 'https:' && url.hostname === 'cdn.sanity.io' ? url.toString() : null;
  } catch (error) {
    console.error('Karrier hero Sanity kép betöltési hiba:', error);
    return null;
  }
}

export const revalidate = 604800;

const metadataByLocale: Record<SupportedLocale, { title: string; description: string }> = {
  hu: {
    title: 'Fogászati állások Esztergomban | Karrier a Crown Dentalnál',
    description: 'Fogtechnikust, fogtechnikus tanulót és pácienskoordinátort keresünk Esztergomban. Fogorvosok és asszisztensek jelentkezését is várjuk. Jelentkezzen online.',
  },
  en: {
    title: 'Dental careers in Esztergom | Join Crown Dental',
    description: 'Apply for a dental technician, trainee dental technician or patient coordinator role in Esztergom. We also welcome applications from dentists and dental assistants.',
  },
  sk: {
    title: 'Práca v zubnej klinike v Ostrihome | Crown Dental',
    description: 'V Ostrihome hľadáme zubného technika, študenta zubnej techniky a koordinátora starostlivosti o pacientov. Prihlásiť sa môžu aj zubní lekári a asistenti.',
  },
  de: {
    title: 'Karriere in der Zahnmedizin in Esztergom | Crown Dental',
    description: 'Bewerben Sie sich für Zahntechnik, Ausbildung oder Patientenkoordination in Esztergom. Auch Bewerbungen aus Zahnmedizin und Assistenz sind willkommen.',
  },
};

export async function generateMetadata(props: CareerPageProps): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  return buildLocalizedMetadata({ locale, path: 'karrier', ...metadataByLocale[locale] });
}

export default async function CareerPage(props: CareerPageProps) {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  const heroImageUrl = await getCareerHeroImageUrl();
  const url = localizedUrl(locale, 'karrier');
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    name: metadataByLocale[locale].title,
    description: metadataByLocale[locale].description,
    url,
    inLanguage: locale,
    about: { '@id': 'https://www.crowndental.hu/#organization' },
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    locale,
    'karrier',
    locale === 'sk' ? 'Kariéra' : locale === 'en' ? 'Careers' : locale === 'de' ? 'Karriere' : 'Karrier',
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(pageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <CareerClient heroImageUrl={heroImageUrl} />
    </>
  );
}
