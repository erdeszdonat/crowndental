import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { smileImagePath } from '@/lib/smileEditorial';
import {
  buildBreadcrumbJsonLd,
  buildLocalizedMetadata,
  localizedUrl,
  localePrefix,
  normalizeLocale,
  safeJsonLd,
  type SupportedLocale,
} from '@/lib/seo';

type AboutPageProps = { params: Promise<{ locale: string }> };

const metadataByLocale: Record<SupportedLocale, { title: string; description: string }> = {
  hu: {
    title: 'Rólunk | Crown Dental Esztergom – saját labor 1994 óta',
    description:
      'Ismerje meg a Crown Dental fogorvosait, két esztergomi rendelőjét és saját fogtechnikai laborját. Tudja meg, hogyan dolgozik együtt a fogorvos és a fogtechnikus.',
  },
  en: {
    title: 'About Crown Dental Esztergom | In-house laboratory since 1994',
    description:
      'Meet the team behind Crown Dental, our two Esztergom clinics and our in-house laboratory. Discover how dentists and dental technicians work together on your care.',
  },
  sk: {
    title: 'O Crown Dental Ostrihom | Vlastné laboratórium od roku 1994',
    description:
      'Spoznajte tím Crown Dental, naše dve ambulancie v Ostrihome a vlastné zubnotechnické laboratórium. Zistite, ako váš zubný lekár spolupracuje so zubným technikom.',
  },
  de: {
    title: 'Über Crown Dental Esztergom | Eigenes Dentallabor seit 1994',
    description: 'Lernen Sie unser Team, die beiden Praxen in Esztergom und unser eigenes Dentallabor kennen. Erfahren Sie, wie Zahnärzte und Zahntechniker zusammenarbeiten.',
  },
};

export async function generateMetadata(props: AboutPageProps): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  return buildLocalizedMetadata({ locale, path: 'rolunk', ...metadataByLocale[locale] });
}

export default async function RolunkPage(props: AboutPageProps) {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: 'about' });
  const prefix = localePrefix(locale);
  const url = localizedUrl(locale, 'rolunk');
  const aboutPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${url}#webpage`,
    url,
    name: metadataByLocale[locale].title,
    description: metadataByLocale[locale].description,
    inLanguage: locale,
    mainEntity: { '@id': 'https://www.crowndental.hu/#organization' },
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    locale,
    'rolunk',
    locale === 'sk' ? 'O nás' : locale === 'en' ? 'About us' : locale === 'de' ? 'Über uns' : 'Rólunk',
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(aboutPageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <main className="bg-white text-slate-950">
        <section className="bg-slate-950 pb-12 pt-28 text-white sm:pb-16 lg:pt-36">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">{t('title')}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-200">{t('intro')}</p>
              <Link href={`${prefix}/kollegaink`} className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-6 py-3 font-bold text-slate-950 hover:bg-sky-100 focus-visible:outline-sky-300">
                {t('teamLink')} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
            <Image src="/og-esztergom.jpg" alt={t('clinicImageAlt')} width={1200} height={630} loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 50vw, 100vw" className="h-auto w-full rounded-2xl" />
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl items-center gap-9 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{t('teamTitle')}</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-700">{t('patientCare')}</p>
            <h3 className="mt-8 text-2xl font-bold tracking-tight">{t('labTitle')}</h3>
            <p className="mt-3 text-lg leading-relaxed text-slate-700">{t('labStory')}</p>
            <Link href={`${prefix}/kezelesek/fogtechnikai-megoldasok`} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-sky-800 underline underline-offset-4">
              {t('labLink')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <figure>
            <Image src={smileImagePath('atelier')} width={1440} height={960} sizes="(min-width: 1024px) 50vw, 100vw" alt={t('labAlt')} className="h-auto w-full rounded-2xl" />
            <figcaption className="mt-2 text-sm text-slate-600">{t('labCaption')}</figcaption>
          </figure>
        </section>

        <section className="border-t border-sky-100 bg-sky-50">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight">{t('careerTitle')}</h2>
              <p className="mt-2 leading-relaxed text-slate-700">{t('careerText')}</p>
            </div>
            <Link href={`${prefix}/karrier#jelentkezes`} className="inline-flex min-h-12 shrink-0 items-center gap-3 rounded-full border border-sky-800 px-5 py-3 font-bold text-sky-900 hover:bg-sky-100">
              {t('careerLink')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
