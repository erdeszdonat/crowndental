import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import OpeningAnnouncement from '@/components/OpeningAnnouncement';
import opening from '@/lib/openingAnnouncement.json';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Accessibility, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, MapPin, Microscope, ParkingCircle } from 'lucide-react';
import VeneerOffer from '@/components/VeneerOffer';
import ClinicDetails from '@/components/ClinicDetails';
import { clinicCopy, CLINIC_LOCATIONS } from '@/lib/clinicLocations';
import { buildLocationSchema } from '@/lib/clinicSchema';
import { buildFaqJsonLd } from '@/lib/faqSchema';
import { primasPageContent, type PrimasTreatmentSlug } from '@/lib/primasPageContent';
import { getTreatmentImages } from '@/lib/treatmentImages';
import { getVeneerOffer } from '@/lib/veneers.mjs';
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, getTreatmentContent, localePrefix, normalizeLocale, safeJsonLd } from '@/lib/seo';

export const revalidate = 3600;
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const copy = clinicCopy[locale];
  return buildLocalizedMetadata({ locale, path: 'primas-sziget', title: `${copy.title} | Crown Dental`, description: copy.description, image: '/images/clinic/primas-sziget.webp', imageHeight: 800 });
}

const treatments: PrimasTreatmentSlug[] = ['fogszabalyozas', 'allapotfelmeres', 'koronak-hidak', 'fogsor', 'gyokerkezeles', 'fogfeherites', 'implantatum', 'szajsebeszet', 'gyerekfogaszat'];
const benefitIcons = [ParkingCircle, Accessibility, CalendarDays];
const focusRing = 'focus-visible:outline-offset-4';
const primaryButton = 'crown-button';
const textLink = `inline-flex min-h-11 items-center gap-2 rounded font-semibold text-[var(--crown-accent)] underline-offset-4 hover:underline ${focusRing}`;
const sectionTitle = 'font-[Georgia,serif] text-3xl font-normal leading-[1.12] tracking-tight text-[var(--crown-evergreen)] sm:text-4xl lg:text-5xl';
const eyebrow = 'crown-eyebrow';

function imageUrl(url: string, width: number) {
  return url.startsWith('/') ? url : `${url}?auto=format&w=${width}&q=75`;
}

async function getPrimasClinicImage(): Promise<string | undefined> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'h68mmabs';
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
  const query = '*[_type == "location" && name == "primas-sziget" && !(_id in path("drafts.**"))][0]{"url": image.asset->url}';
  const response = await fetch(`https://${projectId}.api.sanity.io/v2024-03-10/data/query/${dataset}?query=${encodeURIComponent(query)}`, { next: { revalidate: 604800, tags: ['clinic-images'] } });
  if (!response.ok) return undefined;
  const data = await response.json() as { result: { url?: string } | null };
  return data.result?.url?.startsWith('https://cdn.sanity.io/') ? data.result.url : undefined;
}

export default async function PrimasSzigetPage({ params }: Props) {
  const [routeParams, images, clinicImage] = await Promise.all([params, getTreatmentImages(), getPrimasClinicImage().catch(() => undefined)]);
  const locale = normalizeLocale(routeParams.locale);
  const copy = clinicCopy[locale];
  const content = primasPageContent[locale];
  const prefix = localePrefix(locale);
  const clinic = CLINIC_LOCATIONS[1];
  const labImage = images.fokep1;
  const veneerCards = [{ slug: 'direkt-hej' as const, title: copy.direct }, { slug: 'indirekt-hej' as const, title: copy.indirect }];

  return (
    <main className="bg-white text-[var(--crown-ink)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(buildLocationSchema(locale, 1)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd(locale, 'primas-sziget', 'Crown Dental Prímás Sziget')) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(buildFaqJsonLd(content.faqs.map(({ question, answer }) => ({ q: question, a: answer })))) }} />

      <OpeningAnnouncement
        locale={locale}
        imageUrl={clinicImage}
        hero={{ title: `${content.heroTitle} ${content.heroAccent}`, description: content.heroDescription }}
      />
      <section className="py-12 sm:py-20">
        <div className="crown-container">
          <div className="grid items-start gap-5 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
            <div>
              <h2 className={sectionTitle}>{content.introTitle}</h2>
              <Link prefetch={false} href={`${prefix}/blog/${opening[locale].slug}`} className={`mt-2 ${textLink}`}>
                {opening[locale].read}<ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <p className="max-w-2xl text-lg leading-relaxed text-[var(--crown-muted)]">{content.introDescription}</p>
          </div>
          <div className="mt-8 grid gap-5 border-t border-[var(--crown-line)] pt-7 md:grid-cols-3 md:gap-9">
            {content.benefits.map((benefit, index) => {
              const Icon = benefitIcons[index];
              return (
                <div key={benefit.title} className="flex items-start gap-3">
                  <Icon className="mt-1 shrink-0 text-[var(--crown-accent)]" size={21} strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-[var(--crown-evergreen)]">{benefit.title}</h3>
                    <p className="mt-1 leading-relaxed text-[var(--crown-muted)]">{benefit.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--crown-surface)] py-12 sm:py-20">
        <div className="crown-container">
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className={eyebrow}>{content.smileEyebrow}</p>
              <h2 className={sectionTitle}>{content.smileTitle}</h2>
              <p className="mt-6 text-lg leading-relaxed text-[var(--crown-muted)]">{content.smileDescription}</p>
              <Link href={`${prefix}/hollywood-mosoly`} className={`mt-6 ${textLink}`}>{copy.smile}<ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {veneerCards.map((item) => <Link key={item.slug} href={`${prefix}/kezelesek/${item.slug}`} className={`group flex flex-col overflow-hidden rounded-xl border border-[var(--crown-line)] bg-white hover:border-[var(--crown-accent)] ${focusRing}`}>
                {images[item.slug] && <div className="relative aspect-[4/3] overflow-hidden bg-[var(--crown-surface-strong)]"><Image src={imageUrl(images[item.slug], 720)} alt={item.title} fill unoptimized sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 30vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" /></div>}
                <div className="flex flex-1 flex-col p-6"><h3 className="mb-5 text-xl font-semibold text-[var(--crown-evergreen)]">{item.title}</h3><VeneerOffer slug={item.slug} initialOffer={getVeneerOffer(item.slug)} locale={locale} /><span className="mt-auto flex items-center justify-between gap-3 pt-6 text-sm font-bold text-[var(--crown-accent)]">{content.treatmentLink}<ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" /></span></div>
              </Link>)}
            </div>
          </div>
          <p className="mt-8 max-w-4xl text-sm leading-relaxed text-[var(--crown-muted)]">{copy.smileNote}</p>
        </div>
      </section>

      <section className="py-12 sm:py-20" id="kezelesek">
        <div className="crown-container">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl"><p className={eyebrow}>{content.treatmentsEyebrow}</p><h2 className={sectionTitle}>{content.treatmentsTitle}</h2><p className="mt-5 text-lg leading-relaxed text-[var(--crown-muted)]">{content.treatmentsDescription}</p></div>
            <Link href={`${prefix}/kezelesek#arlista`} className={`${textLink} shrink-0`}>{content.priceListLabel}<ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Link>
          </div>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {treatments.map((slug) => {
              const treatment = getTreatmentContent(locale, slug);
              return <li key={slug}><Link href={`${prefix}/kezelesek/${slug}`} className={`group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--crown-line)] bg-white hover:border-[var(--crown-accent)] ${focusRing}`}>
                {images[slug] && <div className="relative aspect-[16/9] overflow-hidden bg-slate-100"><Image src={imageUrl(images[slug], 720)} alt="" fill unoptimized sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" /></div>}
                <div className="flex flex-1 flex-col p-6"><h3 className="text-xl font-semibold text-[var(--crown-evergreen)]">{treatment.heroTitle}</h3><p className="mt-3 text-sm leading-relaxed text-[var(--crown-muted)]">{content.treatmentDescriptions[slug]}</p><span className="mt-auto flex items-center justify-between gap-3 pt-6 text-sm font-bold text-[var(--crown-accent)]">{content.treatmentLink}<ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" /></span></div>
              </Link></li>;
            })}
          </ul>
          <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[var(--crown-surface)] p-6 sm:flex-row sm:items-center"><p className="font-semibold">{copy.fillings}</p><Link href={`${prefix}/kezelesek`} className={`${textLink} shrink-0`}>{copy.allTreatments}<ArrowRight className="h-5 w-5" aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="bg-[var(--crown-surface)] py-12 sm:py-20">
        <div className="crown-container grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div className="relative min-h-80 overflow-hidden rounded-xl bg-[var(--crown-surface-strong)] sm:min-h-[28rem]">
            {labImage ? <Image src={imageUrl(labImage, 1000)} alt={content.labEyebrow} fill unoptimized sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover" /> : <div className="absolute inset-0 flex items-center justify-center bg-[var(--crown-surface-strong)]"><Microscope className="h-28 w-28 text-[var(--crown-accent)]" aria-hidden="true" /></div>}
          </div>
          <div><p className={eyebrow}>{content.labEyebrow}</p><h2 className={sectionTitle}>{content.labTitle}</h2><p className="mt-6 text-lg leading-relaxed text-[var(--crown-muted)]">{content.labDescription}</p><ul className="mt-7 space-y-4">{content.labFeatures.map((feature) => <li key={feature} className="flex items-start gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--crown-accent)]" aria-hidden="true" />{feature}</li>)}</ul><Link href={`${prefix}/kezelesek/fogtechnikai-megoldasok`} className={`mt-8 inline-flex items-center gap-3 rounded font-bold text-[var(--crown-accent)] underline-offset-4 hover:underline ${focusRing}`}>{content.labLink}<ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="bg-[var(--crown-surface)] py-12 sm:py-20">
        <div className="crown-container">
          <h2 className={`${sectionTitle} max-w-2xl`}>{content.stepsTitle}</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">{content.steps.map((step, index) => <li key={step.title} className="border-t border-slate-200 pt-6"><span className="font-[Georgia,serif] text-4xl font-normal tracking-tight text-[var(--crown-accent)]" aria-hidden="true">0{index + 1}</span><h3 className="mt-5 text-xl font-semibold text-[var(--crown-evergreen)]">{step.title}</h3><p className="mt-3 leading-relaxed text-[var(--crown-muted)]">{step.description}</p></li>)}</ol>
          <Link href={`${prefix}/idopont`} className={`mt-10 ${primaryButton}`}>{copy.book}<ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="py-12 sm:py-20">
        <div className="crown-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div><p className={eyebrow}>Crown Dental Prímás Sziget</p><h2 className={sectionTitle}>{content.faqTitle}</h2><ClinicPhoneLinks tone="light" className="mt-6" /></div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">{content.faqs.map((faq) => <details key={faq.question} className="group py-1"><summary className={`flex cursor-pointer list-none items-center justify-between gap-5 rounded py-5 text-lg font-bold [&::-webkit-details-marker]:hidden ${focusRing}`}>{faq.question}<ChevronDown className="h-5 w-5 shrink-0 text-[var(--crown-accent)] transition-transform group-open:rotate-180" aria-hidden="true" /></summary><p className="max-w-2xl pb-6 leading-relaxed text-[var(--crown-muted)]">{faq.answer}</p></details>)}</div>
        </div>
      </section>

      <section className="border-t border-[var(--crown-line)] bg-[var(--crown-surface)] py-12 sm:py-20" id="kapcsolat">
        <div className="crown-container">
          <div className="mb-12 max-w-2xl"><p className={eyebrow}>Helischer József út 6. · Esztergom</p><h2 className={sectionTitle}>{content.contactTitle}</h2><p className="mt-5 text-lg leading-relaxed text-[var(--crown-muted)]">{content.contactDescription}</p></div>
          <div className="grid overflow-hidden rounded-xl border border-[var(--crown-line)] bg-white lg:grid-cols-2">
            <div className="p-7 sm:p-10"><MapPin className="mb-5 h-8 w-8 text-[var(--crown-accent)]" aria-hidden="true" /><h3 className="mb-6 text-xl font-semibold text-[var(--crown-evergreen)]">Crown Dental Prímás Sziget</h3><ClinicDetails locale={locale} index={1} showDetails={false} /><div className="mt-7"><Link href={`${prefix}/idopont`} className={primaryButton}>{copy.book}<ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Link></div><p className="mt-5 text-sm leading-relaxed text-slate-500">{copy.bookingNote}</p></div>
            <iframe src={`https://maps.google.com/maps?q=${encodeURIComponent(clinic.address)}&output=embed`} title="Crown Dental Prímás Sziget — Helischer József út 6." loading="lazy" className="h-80 w-full border-0 lg:h-full lg:min-h-[30rem]" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <div className="mt-7 rounded-2xl border border-[var(--crown-line)] bg-white/70 p-6"><p className="max-w-3xl leading-relaxed text-[var(--crown-muted)]">{copy.imaging}</p><div className="mt-3 flex flex-wrap gap-x-7">
            <Link href={`${prefix}/diagnosztika`} className={textLink}>{copy.imagingLink} · {copy.imagingFees}<ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Link>
            <Link href={`${prefix}/esztergom#kapcsolat-rendelo`} className={textLink}>{CLINIC_LOCATIONS[0].name} · {copy.directions}<ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Link>
          </div></div>
        </div>
      </section>
    </main>
  );
}
