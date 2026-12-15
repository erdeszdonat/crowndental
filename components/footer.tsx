'use client';

import { laserNames, laserSlugs } from '@/lib/laserPrices';
import { bookingHref } from '@/lib/bookingTreatment';
import { isNfcCardPath } from '@/lib/nfcCards';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import React from 'react';
import { usePathname } from 'next/navigation';
import { MapPin, Phone, Mail, ChevronRight, Facebook, Instagram, Settings } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { INTERNATIONAL_PATIENT_PATHS } from '@/lib/internationalPaths';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import { GOOGLE_BUSINESS_URL, normalizeLocale } from '@/lib/seo';
import { getContactCopy, OFFICE_EMAIL, PATIENT_EMAIL } from '@/lib/contact';

export default function Footer() {
  const t = useTranslations('footer');
  const locale = useLocale();
  const contactCopy = getContactCopy(locale);
  const pathname = usePathname();

  if (pathname?.includes('/studio') || pathname?.includes('/admin')) {
    return null;
  }

  const isContactPage = pathname === '/kapcsolat' || pathname?.endsWith('/kapcsolat');
  const prefix = locale === 'hu' ? '' : `/${locale}`;
  const contactPageDescription: Record<string, string> = {
    hu: 'Kiváló minőségű fogászat saját fogtechnikai laborral Esztergomban, kompromisszumok nélkül.',
    en: 'High-quality dentistry with an in-house dental laboratory in Esztergom, without compromise.',
    sk: 'Kvalitná stomatológia s vlastným zubotechnickým laboratóriom v Ostrihome, bez kompromisov.',
    de: 'Hochwertige Zahnmedizin mit eigenem Dentallabor in Esztergom – ohne Kompromisse.',
  };
  const travelLinkLabel: Record<string, string> = {
    hu: 'Utazás és szállás',
    en: 'Travel, accommodation and aftercare',
    sk: 'Cesta, ubytovanie a následná starostlivosť',
    de: 'Anreise, Unterkunft und Nachsorge',
  };
  const internationalPatientLabel: Record<string, string> = {
    hu: 'Utazás fogászati kezeléshez',
    en: 'Dental treatment in Hungary',
    sk: 'Zubné ošetrenie v Maďarsku',
    de: 'Zahnbehandlung in Ungarn',
  };

  const openCookieBanner = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open-cookie-banner'));
      if (typeof (window as any).openCookieBannerFunc === 'function') {
        (window as any).openCookieBannerFunc();
      }
    }
  };

  return (
    <footer className="bg-gray-950 pt-20 pb-10 border-t border-gray-900 text-gray-300 relative z-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

          {/* 1. OSZLOP: LOGÓ & BEMUTATKOZÁS */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="inline-flex rounded-full bg-white p-1 mb-8">
              <Image src="/brand/crown-dental.svg" alt="Crown Dental" width={96} height={96} className="size-24 object-contain" />
            </div>

            <div className="mb-8 border-l-0 md:border-l-4 border-[#b1854a] pl-0 md:pl-5 w-full">
              <p className="text-xl md:text-2xl font-light text-white tracking-tight leading-snug">
                {t('tagline').split(' ').slice(0, 3).join(' ')} <br className="hidden md:block" />
                <span className="text-[#ddc18b] font-extrabold drop-shadow-md">
                  {t('tagline').split(' ').slice(3, 5).join(' ')}
                </span>{' '}
                {t('tagline').split(' ').slice(5).join(' ')}
              </p>
            </div>

            <p className="text-gray-400 mb-6 leading-relaxed text-sm max-w-sm md:max-w-none">
              {isContactPage ? contactPageDescription[locale] ?? contactPageDescription.hu : t('description')}
            </p>

            <div className="flex gap-3 justify-center md:justify-start">
              <a href="https://www.facebook.com/koronafogaszatesztergom/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-sky-600 hover:text-white transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/crown_dental93/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://www.tiktok.com/@crowndentalhungary" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-sky-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
          </div>

          {/* 2. OSZLOP: KEZELÉSEK */}
          <div>
            <h2 className="text-white font-bold text-lg mb-6 uppercase tracking-wider">{t('treatments')}</h2>
            <ul className="space-y-3 text-sm">
              <li><Link prefetch={false} href={`${prefix}/diagnosztika`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {clinicCopy[normalizeLocale(locale)].imagingCentre}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/implantatum`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.implant')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/koronak-hidak`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.crowns')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/fogszabalyozas`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.orthodontics')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/fogfeherites`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.whitening')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/fogsor`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.dentures')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/szajsebeszet`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.surgery')}</Link></li>
              {laserSlugs.map(slug => <li key={slug}>
                <Link prefetch={false} href={prefix + '/kezelesek/' + slug} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2">
                  <ChevronRight className="w-3 h-3 shrink-0 text-[#b1854a]" aria-hidden="true" /> {laserNames[normalizeLocale(locale)][slug]}
                </Link>
              </li>)}
              <li><Link prefetch={false} href={`${prefix}/kezelesek/gyokerkezeles`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.rootCanal')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/esztetikai-fogaszat`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.aesthetic')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/direkt-hej`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.directVeneer')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/indirekt-hej`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.indirectVeneer')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/hollywood-mosoly`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.hollywoodSmile')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/allapotfelmeres`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.assessment')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/gockutatas`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.focal')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kezelesek/fogtechnikai-megoldasok`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('treatmentLinks.labTech')}</Link></li>
            </ul>
          </div>

          {/* 3. OSZLOP: HASZNOS LINKEK & JOGI */}
          <div>
            <h2 className="text-white font-bold text-lg mb-6 uppercase tracking-wider">{t('usefulLinks')}</h2>
            <ul className="space-y-3 text-sm mb-10">
              <li><Link prefetch={false} href={`${prefix}/kezelesek`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('fullPriceList')}</Link></li>
              <li><Link prefetch={false} href={isNfcCardPath(pathname) ? '#konzultacio' : bookingHref(prefix, pathname)} data-booking-cta={isNfcCardPath(pathname) ? 'true' : undefined} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('bookingLink')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/rolunk`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('aboutLink')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kapcsolat`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('contactLink')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/blog`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('blogLink')}</Link></li>
              {locale !== 'hu' && (
                <li><Link prefetch={false} href={`${prefix}/${INTERNATIONAL_PATIENT_PATHS[locale as keyof typeof INTERNATIONAL_PATIENT_PATHS] ?? INTERNATIONAL_PATIENT_PATHS.hu}`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {internationalPatientLabel[locale] ?? internationalPatientLabel.hu}</Link></li>
              )}
              <li><Link prefetch={false} href={`${prefix}/utazas-szallas`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {travelLinkLabel[locale] ?? travelLinkLabel.hu}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/kollegaink`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('teamLink')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/karrier`} className="hover:text-[#ddc18b] transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-[#b1854a]" /> {t('careerLink')}</Link></li>
            </ul>

            <h2 className="text-white font-bold text-lg mb-6 uppercase tracking-wider">{t('legalInfo')}</h2>
            <ul className="space-y-3 text-sm">
              <li><Link prefetch={false} href={`${prefix}/aszf`} className="text-gray-400 hover:text-white transition-colors">{t('aszf')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/adatkezeles`} className="text-gray-400 hover:text-white transition-colors">{t('privacy')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/cookie-tajekoztato`} className="text-gray-400 hover:text-white transition-colors">{t('cookie')}</Link></li>
              <li><Link prefetch={false} href={`${prefix}/impresszum`} className="text-gray-400 hover:text-white transition-colors">{t('imprint')}</Link></li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={openCookieBanner}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-sky-700 hover:bg-sky-800 text-white transition-colors rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg"
                >
                  <Settings className="w-4 h-4" /> {t('cookieSettings')}
                </button>
              </li>
            </ul>
          </div>

          {/* 4. OSZLOP: KAPCSOLAT */}
          <div>
            <h2 className="text-white font-bold text-lg mb-6 uppercase tracking-wider">{t('contact')}</h2>
            <ul className="space-y-6 text-sm">
              <li className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-[#ddc18b]" />
                </div>
                <div>
                  <Link prefetch={false} href={`${prefix}/esztergom`} className="block text-white font-bold mb-1 hover:text-[#ddc18b] transition-colors">
                    Crown Dental Belváros
                  </Link>
                  <a href={GOOGLE_BUSINESS_URL} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors leading-relaxed block">
                    2500 Esztergom,<br /> Petőfi Sándor utca 11.
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-800"><MapPin className="h-5 w-5 text-[#ddc18b]" /></div>
                <div>
                  <Link prefetch={false} href={`${prefix}/primas-sziget`} className="mb-1 block font-bold text-white hover:text-[#ddc18b]">Crown Dental Prímás Sziget</Link>
                  <a href={CLINIC_LOCATIONS[1].mapUrl} target="_blank" rel="noopener noreferrer" className="block leading-relaxed text-gray-400 hover:text-white">2500 Esztergom,<br /> Helischer József út 6.</a>
                </div>
              </li>
              {!isContactPage && (
                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <Link prefetch={false} href={`${prefix}/budapest`} className="block text-white font-bold mb-1 hover:text-amber-400 transition-colors">
                      {t('budapestClinic')} · {locale === 'sk' ? 'čoskoro' : locale === 'en' ? 'coming soon' : locale === 'de' ? 'demnächst' : 'hamarosan'}
                    </Link>
                    <a href="https://maps.google.com/?q=1039+Budapest+Királyok+útja+55" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors leading-relaxed block">
                      1039 Budapest,<br /> Királyok útja 55.
                    </a>
                  </div>
                </li>
              )}
              <li className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#ddc18b]" />
                </div>
                <ClinicPhoneLinks tone="dark" />
              </li>
              <li className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-[#ddc18b]" />
                </div>
                <div className="min-w-0">
                  <p className="mb-1 text-sm font-bold text-gray-400">{contactCopy.patientLabel}</p>
                  <a href={`mailto:${PATIENT_EMAIL}`} className="break-words hover:text-white transition-colors text-base">{PATIENT_EMAIL}</a>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-[#ddc18b]" />
                </div>
                <div className="min-w-0">
                  <p className="mb-1 text-sm font-bold text-gray-400">{contactCopy.officeLabel}</p>
                  <a href={`mailto:${OFFICE_EMAIL}`} className="break-words hover:text-white transition-colors text-base">{OFFICE_EMAIL}</a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* LÁBLÉC ALJA */}
        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <p>{t('copyright')}</p>
        </div>
      </div>
    </footer>
  );
}
