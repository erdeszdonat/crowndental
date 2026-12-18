'use client';
import EuroToggle, { useEuroRate } from '@/components/EuroToggle';
import { listPriceInEuro } from '@/lib/euroEstimate';
import { estimateLink } from '@/lib/prostheticLinks';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import SharedTreatmentCard from '@/components/TreatmentCard';
import { laserBookingPath, laserFee, laserFees, laserSlugs } from '@/lib/laserPrices';
import { laserNavigation } from '@/lib/laserNavigation';
import { getSiteCopy } from '@/lib/siteCopy';
import type { DiagnosticTreatmentId } from '@/lib/diagnosticBooking';
import type { BookingTreatmentId } from '@/lib/bookingTreatment';
import { smileEditorial, type SmileImage } from '@/lib/smileEditorial';
import { normalizeVeneerLocale } from '@/lib/veneerI18n';
import { getVeneerOffer } from '@/lib/veneers.mjs';
import { useVeneerOffer } from '@/components/VeneerOffer';
import { getVeneerLabels, getVeneerOfferCopy, veneerPath } from '@/lib/veneerI18n';

type VeneerOffer = ReturnType<typeof getVeneerOffer>;

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, Sparkles, ArrowRight } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';


function HeroSection() {
  const t = useTranslations('treatments');
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const copy = getSiteCopy(locale);
  return (
    <section className="crown-clinical-hero" data-cta-location="treatment_hero">
      <div className="crown-container crown-section-heading" style={{ marginBottom: 0 }}>
        <p className="crown-eyebrow">{t('heroBadge')}</p>
        <h1>{t('heroTitle1')} {t('heroTitle2')}</h1>
        <p className="crown-lead">{t('heroSubtitleStart')} <strong>{t('heroSavings')}</strong> {t('heroSubtitleEnd')}</p>
        <div className="crown-actions justify-center">
          <Link href={`${p}/idopont`} className="crown-button">{copy.book}<ArrowRight size={18} aria-hidden="true" /></Link>
          <a href="#arlista" className="crown-button crown-button-secondary">{t('priceListTitle')}</a>
        </div>
      </div>
    </section>
  );
}

function TreatmentCardsSection({ sanityImages }: { sanityImages: Record<string, string> }) {
  const t = useTranslations('treatments');
  const baseCards = t.raw('cards') as Array<{ id: string; title: string; description: string; href?: string }>;
  const cardImages: Record<string, string> = { 'lagylezer-terapia': '/images/laser/lagylezer.webp', apdt: '/images/laser/apdt.webp', itop: '/images/blog/biofilmfestes-fogmosas-utan.webp', 'air-polishing': '/images/hygiene/air-polishing.webp', 'premium-biofilm-terapia': '/images/hygiene/premium-biofilm-terapia.webp' };
  const language = normalizeVeneerLocale(useLocale());
  const laser = laserNavigation(language);
  const cards: typeof baseCards = baseCards.flatMap(card => card.id === 'premium-biofilm-terapia'
    ? [card, ...laserSlugs.map(id => ({
        id, title: laser.names[id], description: id === 'apdt' ? laser.apdtInfo : laser.laserInfo,
      }))] : [card]);
  const smilePhotos: Record<string, SmileImage> = { 'hollywood-mosoly': 'portrait', 'direkt-hej': 'natural', 'indirekt-hej': 'ceramic', 'esztetikai-fogaszat': 'bright' };
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="sr-only">{t('heroTitle1')} {t('heroTitle2')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {cards.map(card => <SharedTreatmentCard
            key={card.id}
            href={veneerPath(language, card.href || `/kezelesek/${card.id}`)}
            title={card.title}
            description={card.description}
            price={card.id === 'lagylezer-terapia' ? laser.afta : card.id === 'apdt' ? laser.apdt : undefined}
            imageUrl={cardImages[card.id] || sanityImages[card.id] || (card.id === 'fogtomes' ? '/og-esztergom.jpg' : undefined)}
            imageAlt={smilePhotos[card.id] ? smileEditorial[language].image[smilePhotos[card.id]] : ''}
            linkLabel={getSiteCopy(language).details}
          />)}
        </div>
      </div>
    </section>
  );
}

// Preserve bookmarks created before the price sections used shared IDs.
const oldGermanAnchors: Record<string, string> = {
  diagnosztika: 'Diagnose', gyokerkezeles: 'Gyokerkezeles', fogpotlas: 'Nebelpotlas',
};

const priceBookingTreatments: Partial<Record<string, BookingTreatmentId>> = {
  allapotfelmeres: 'allapotfelmeres',
  fogtomes: 'fogtomes',
  foghuzas: 'szajsebeszet',
  szajsebeszet: 'szajsebeszet',
  gyokerkezeles: 'gyokerkezeles',
  gyerekfogaszat: 'gyerekfogaszat',
  fogszabalyozas: 'fogszabalyozas',
  fogfeherites: 'fogfeherites',
  itop: 'itop',
  'itop#itop-kontroll': 'itop-kontroll',
  'premium-biofilm-terapia': 'premium-biofilm-terapia',
  'air-polishing#fogko': 'fogko',
  'air-polishing': 'air-polishing',
  'koronak-hidak': 'koronak-hidak',
  fogsor: 'fogsor',
  implantatum: 'implantatum',
};

function PriceListSection({ directOffer: initialDirectOffer }: { directOffer: VeneerOffer }) {
  const directOffer = useVeneerOffer('direkt-hej', initialDirectOffer);
  const t = useTranslations('treatments');
  const locale = useLocale();
  const euro = useEuroRate();
  const site = getSiteCopy(locale);
  const language = normalizeVeneerLocale(locale);
  const laser = laserNavigation(language);
  const basePrices = t.raw('priceCategories') as Array<{ id: string; title: string; items: Array<{
    name: string; price: string; highlight?: boolean; slug?: string; diagnostic?: DiagnosticTreatmentId; bookingPath?: string;
  }> }>;
  const laserPrices = laserSlugs.map(slug => ({
    id: slug, title: laser.names[slug],
    items: laserFees(language, slug).map(({ id, name, price }) => ({
      name, price: laserFee(language, price), slug: slug + '#' + id,
      bookingPath: id === 'rovid' ? undefined : laserBookingPath(id),
    })),
  }));
  const priceCategories: typeof basePrices = basePrices.flatMap(category =>
    category.id === 'esztetika' ? [category, ...laserPrices] : [category]);
  const labels = getVeneerLabels(locale);
  const veneerOffers = [
    { slug: 'direkt-hej' as const, title: labels.directName, offer: directOffer },
    { slug: 'indirekt-hej' as const, title: labels.indirectName, offer: getVeneerOffer('indirekt-hej') },
  ].map((item) => ({ ...item, copy: getVeneerOfferCopy(locale, item.slug, item.offer) }));
  return (
    <section id="arlista" className="scroll-mt-24 py-16 sm:py-24 bg-gray-50 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-100/50 rounded-full blur-[100px]" />
      <div className="relative z-10 container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight leading-tight">
            {t('priceListTitle')}
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-slate-600 text-lg leading-relaxed font-normal">
            {t('priceListSubtitle')}
          </motion.p>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">{site.location}</p>
          <div className="mt-4 flex justify-center"><ClinicPhoneLinks compact /></div>
          <div className="mt-3 flex justify-center"><EuroToggle {...euro} /></div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            {priceCategories.map(({ id, title }) => <a key={id} href={'#' + id} className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-800 underline underline-offset-4">
              {title}
            </a>)}
            <a href="#hejak" className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-800 underline underline-offset-4">{t('veneerPricesTitle')}</a>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-8 sm:space-y-12">
          {priceCategories.map(category => (
            <div id={category.id} key={category.id} className="scroll-mt-28 bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl shadow-gray-200/50 border border-gray-100">
              <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-6 sm:px-8 py-5 sm:py-6">
                <h3 id={locale === 'de' ? oldGermanAnchors[category.id] : undefined} className="scroll-mt-28 text-xl sm:text-2xl font-bold text-white">{category.title}</h3>
              </div>
              {(category.id === 'fogpotlas' || category.id === 'szajsebeszet') && (
                <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-[var(--crown-line)] bg-[var(--crown-surface)] px-6 py-2 sm:px-8">
                  <Link prefetch={false} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sky-800 underline underline-offset-4"
                    href={veneerPath(locale, category.id === 'fogpotlas' ? '/kezelesek/fogsor#arkalkulator' : '/kezelesek/implantatum#arkalkulator')}>
                    {estimateLink(locale, category.id === 'fogpotlas' ? 'fogsor' : 'implantatum')}<ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <EuroToggle {...euro} />
                </div>
              )}
              {category.id === 'lagylezer-terapia' && <p className="border-b border-[var(--crown-line)] bg-[var(--crown-surface)] px-6 py-4 text-sm leading-relaxed sm:px-8">
                {laser.lead}
              </p>}
              <div className="divide-y divide-gray-100">
                {category.items.map((item, itemIndex) => {
                  const converted = euro.rate && listPriceInEuro(item.price, locale, euro.rate);
                  const bookingId = item.diagnostic ?? (item.slug && priceBookingTreatments[item.slug]);
                  const bookingPath = item.bookingPath ?? (bookingId ? '/idopont?kezeles=' + bookingId : undefined);
                  const detailsPath = item.diagnostic ? '/diagnosztika#vizsgalatok' : item.slug && '/kezelesek/' + item.slug;
                  return (
                    <div key={itemIndex} className={`flex flex-col sm:flex-row sm:items-center justify-between px-6 sm:px-8 py-4 sm:py-5 transition-colors ${item.highlight ? 'bg-gradient-to-r from-sky-50 to-sky-50' : 'bg-white hover:bg-gray-50'}`}>
                      <span className={`min-w-0 hyphens-auto [overflow-wrap:anywhere] text-base sm:text-lg mb-2 sm:mb-0 sm:pr-4 ${item.highlight ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                        {detailsPath ? <Link className="underline underline-offset-4" href={veneerPath(locale, detailsPath)}>{item.name}</Link> : item.name}
                      </span>
                      <div className="flex flex-col items-end gap-0.5">
                        <span className={`text-lg sm:text-xl font-bold whitespace-nowrap ${item.highlight ? 'bg-gradient-to-r from-sky-600 to-sky-600 bg-clip-text text-transparent' : 'text-gray-900'}`}>
                          {item.price}
                        </span>
                        {converted && (
                          <span className="text-sm font-medium text-emerald-600 whitespace-nowrap">
                            {converted}
                          </span>
                        )}
                        {bookingPath && (
                          <Link className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-sky-800 underline underline-offset-4" href={veneerPath(locale, bookingPath)} prefetch={false} aria-label={site.book + ' – ' + item.name}>
                            {site.book}<ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div id="hejak" className="scroll-mt-28 bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl shadow-gray-200/50 border border-gray-100">
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-6 sm:px-8 py-5 sm:py-6">
              <h3 className="text-xl sm:text-2xl font-bold text-white">{t('veneerPricesTitle')}</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {veneerOffers.map(({ slug, title, offer, copy }) => (
                <div key={slug} className="flex flex-col sm:flex-row sm:items-center justify-between px-6 sm:px-8 py-4 sm:py-5 bg-sky-50">
                  <div className="pr-4 mb-2 sm:mb-0">
                    <Link href={veneerPath(locale, `/kezelesek/${slug}`)} prefetch={false} className="text-base sm:text-lg font-semibold text-gray-900 underline underline-offset-4">{title}</Link>
                    <p className="text-sm text-gray-600 mt-1">{copy.availabilityCopy}</p>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <strong className="text-lg sm:text-xl text-sky-700 whitespace-nowrap">{copy.formattedPrice} / {copy.perTooth}</strong>
                    {offer.isPromotion && <span className="text-sm text-gray-600">{copy.insteadPrefix}<s>{copy.formattedRegularPrice}</s>{copy.insteadSuffix}</span>}
                  </div>
                </div>
              ))}
            </div>
            <p className="px-6 sm:px-8 py-4 text-sm text-gray-600"><Link href={veneerPath(locale, "/hollywood-mosoly")} prefetch={false} className="underline underline-offset-4">{t('veneerComparison')}</Link> {t('veneerPriceNote')}</p>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-4xl mx-auto mt-10 sm:mt-12">
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/50 rounded-2xl p-6 sm:p-8 flex gap-4 sm:gap-5 items-start">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white flex-shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{t('disclaimerTitle')}</h4>
              <p className="text-gray-600 leading-relaxed text-base">{t('disclaimerText')}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CTASection() {
  const t = useTranslations('treatments');
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-sky-600 via-sky-500 to-sky-600 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/10 rounded-full blur-[60px] translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-white/10 rounded-full blur-[60px] -translate-x-1/2 translate-y-1/2" />
      <div className="relative z-10 container mx-auto px-4 text-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-4 sm:mb-6 tracking-tight leading-tight">{t('ctaTitle')}</h2>
        <p className="text-lg sm:text-xl text-sky-100 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed font-normal">{t('ctaSubtitle')}</p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-5">
          <ClinicPhoneLinks tone="dark" />
          <Link href={`${p}/idopont`} className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white hover:bg-gray-50 text-sky-700 font-bold rounded-full transition-all shadow-xl shadow-sky-900/20 text-base md:text-lg">
            <Calendar className="w-5 h-5" /> {t('ctaBtn')}
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function TreatmentsClient({ images, directOffer }: { images: Record<string, string>; directOffer: VeneerOffer }) {
  return (
    <main className="crown-page min-h-screen bg-white">
      <HeroSection />
      <TreatmentCardsSection sanityImages={images} />
      <PriceListSection directOffer={directOffer} />
      <CTASection />
    </main>
  );
}
