import type { Metadata } from 'next';
import BookingClient from './BookingClient';
import { isLaserTreatmentId } from '@/lib/laserBooking';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import { diagnosticScans } from '@/lib/diagnosticBooking';
import { getVeneerOffer } from '@/lib/veneers.mjs';

import { createClient } from 'next-sanity';
import { projectId, dataset } from '@/sanity/env';
import { articleBookingTreatment, bookingTreatmentId } from '@/lib/bookingTreatment';
import { canonicalBlogSlug } from '@/lib/blogConsolidation';
import {
  buildLocalizedMetadata,
  localizedUrl,
  normalizeLocale,
  safeJsonLd,
  SITE_URL,
  type SupportedLocale,
} from '@/lib/seo';

type BookingPageProps = { params: Promise<{ locale: string }>; searchParams: Promise<{ kezeles?: string | string[]; terulet?: string | string[]; cikk?: string | string[] }> };

const client = createClient({ projectId, dataset, apiVersion: '2024-03-08', useCdn: true });

async function treatmentFromArticle(locale: string, slug: string) {
  if (!slug || slug.length > 240) return;
  const { siteBlogPosts } = await import('@/lib/siteBlogPosts');
  const localPost = siteBlogPosts.find(post => post.language === locale && post.slug === slug);
  if (localPost) return articleBookingTreatment(slug, localPost.title);
  // Cache one public title list per language, independent of visitor-provided query strings.
  try {
    const posts = await client.fetch<{ slug: string; title: string }[]>(
      '*[_type == "post" && defined(slug.current) && coalesce(language, "hu") == $locale]{"slug":slug.current,title}',
      { locale }, { next: { revalidate: 3600 }, timeout: 2500 },
    );
    const post = posts.find(post => canonicalBlogSlug(post.slug) === slug);
    return articleBookingTreatment(slug, post?.title);
  } catch {
    return articleBookingTreatment(slug);
  }
}

const metadataByLocale: Record<SupportedLocale, { title: string; description: string; keywords: string[] }> = {
  hu: {
    title: 'Online időpontkérés fogorvoshoz Esztergomban | Crown Dental',
    description: 'Kérjen online fogászati időpontot Esztergomban. Munkatársunk egyezteti Önnel az időpontot és a helyszínt a belvárosi vagy a Prímás-szigeti rendelőben.',
    keywords: ['fogorvos időpont Esztergom', 'fogászati időpontkérés', 'Crown Dental időpont'],
  },
  en: {
    title: 'Request a dental appointment in Esztergom | Crown Dental',
    description: 'Request a dental appointment in Esztergom online. Our team will contact you to confirm the time and clinic location, downtown or on Prímás Island.',
    keywords: ['dentist appointment Esztergom', 'book dentist Hungary', 'Crown Dental appointment'],
  },
  sk: {
    title: 'Online žiadosť o termín u zubára v Ostrihome | Crown Dental',
    description: 'Požiadajte online o termín u zubára v Ostrihome. Dohodneme s vami čas a miesto návštevy v ambulancii v centre mesta alebo na ostrove Prímás.',
    keywords: ['zubár Ostrihom termín', 'rezervácia zubár Maďarsko', 'Crown Dental termín'],
  },
  de: {
    title: 'Zahnarzttermin in Esztergom anfragen | Crown Dental',
    description: 'Fragen Sie online einen Zahnarzttermin in Esztergom an. Unser Team stimmt mit Ihnen die Uhrzeit und die Praxis in der Innenstadt oder auf der Prímás-Insel ab.',
    keywords: ['Zahnarzttermin Esztergom', 'Zahnarzt Ungarn buchen', 'Crown Dental Termin'],
  },
};

export async function generateMetadata(props: BookingPageProps): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  return buildLocalizedMetadata({ locale, path: 'idopont', ...metadataByLocale[locale] });
}

export default async function BookingPage(props: BookingPageProps) {
  const params = await props.params;
  const locale = normalizeLocale(params.locale);
  const query = await props.searchParams;
  const article = typeof query.cikk === 'string' ? query.cikk : '';
  const explicit = typeof query.kezeles === 'string' ? query.kezeles : null;
  const treatment = bookingTreatmentId(explicit) ?? await treatmentFromArticle(locale, article);
  const area = typeof query.terulet === 'string' ? query.terulet : undefined;
  const url = localizedUrl(locale, 'idopont');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    name: metadataByLocale[locale].title,
    description: metadataByLocale[locale].description,
    url,
    inLanguage: locale,
    about: CLINIC_LOCATIONS.map(clinic => ({ '@id': `${SITE_URL}/${clinic.path}#dentist` })),
    potentialAction: {
      '@type': 'AskAction',
      name: clinicCopy[locale].book,
      inLanguage: locale,
      target: {
        '@type': 'EntryPoint',
        urlTemplate: url,
        actionPlatform: [
          'https://schema.org/DesktopWebPlatform',
          'https://schema.org/MobileWebPlatform',
        ],
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <BookingClient key={JSON.stringify([locale, explicit, article, area])} directOffer={getVeneerOffer('direkt-hej')}
        initialTreatmentSlug={treatment} initialLaserArea={area}
        startAtContact={isLaserTreatmentId(treatment) || diagnosticScans.some(scan => scan.id === explicit)} />
    </>
  );
}
