'use client';

import QuoteComparison from '@/components/QuoteComparison';
import DigitalPlanViewer from '@/components/DigitalPlanViewer';
import { quoteResultCopy } from '@/lib/quoteCopy';
import type { QuoteResult } from '@/lib/quotePricing';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import { useChristmasPhase } from '@/lib/vouchers/useVoucherSeason';
import type { christmasPhase } from '@/lib/vouchers/storefront';
import { ChristmasVoucherBanner, HomeHygiene } from '@/components/HomeCampaigns';
import HomeLaser from '@/components/HomeLaser';
import OpeningAnnouncement from '@/components/OpeningAnnouncement';
import TreatmentNavigation from '@/components/TreatmentNavigation';
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

import { ArrowRight, CheckCircle2, Upload, FileText, Loader2, Download, ChevronDown } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { getPreferredGreetingName } from '@/lib/names';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import styles from './homeClinics.module.css';
import { normalizeLocale } from '@/lib/seo';
import GoogleReviewsCta from '@/components/GoogleReviewsCta';
import TreatmentCard from '@/components/TreatmentCard';
import SmileTreatmentsSection from '@/components/SmileTreatmentsSection';
import { getSiteCopy } from '@/lib/siteCopy';

export type HomeSanityImages = {
  locations: Record<string, { name?: string; title?: string; address?: string; tag?: string; imageUrl?: string }>;
  services: Record<string, string>;
};

const emptyHomeSanityImages: HomeSanityImages = {
  locations: {},
  services: {},
};

const compressImage = (file: File): Promise<File> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      if (typeof e.target?.result !== 'string') {
        reject(new Error('invalid_image_data'));
        return;
      }
      const img = document.createElement('img');
      img.src = e.target.result;
      img.onerror = () => reject(new Error('image_decode_failed'));
      img.onload = () => {
        if (!img.width || !img.height || img.width * img.height > 40_000_000) {
          reject(new Error('image_dimensions_unsupported'));
          return;
        }
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        const MAX = 1200;
        if (w > h && w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
        else if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; }
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('canvas_unavailable'));
          return;
        }
        ctx.fillStyle = '#FFF'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(blob => blob
          ? resolve(new File([blob], 'c_' + file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }))
          : reject(new Error('blob')), 'image/jpeg', 0.6);
      };
    };
    reader.onerror = reject;
  });

function escapePdfHtml(value: unknown) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function buildPDF(result: QuoteAnalysisResult, name: string, phone: string, email: string, nickname: string, locale: QuoteLocale) {
  const copy = {
    hu: { title: 'Automatikus előzetes ár-összehasonlítás', difference: 'Becsült megtakarítási tartomány', treatment: 'Kezelés', other: 'Másik árajánlat', crown: 'Crown Dental tájékoztató ártartomány', total: 'Összesen', manual: 'Ár személyes konzultáción pontosítható', noSaving: 'Biztos megtakarítás nem állapítható meg', notice: 'Ez automatikus, tájékoztató becslés; nem diagnózis és nem kötelező érvényű ajánlat. A végleges kezelési tervet és árat személyes vizsgálat után adjuk meg.' },
    en: { title: 'Automated preliminary price comparison', difference: 'Estimated savings range', treatment: 'Treatment', other: 'Other quote', crown: 'Crown Dental guide range', total: 'Total', manual: 'Price to be confirmed at an in-person consultation', noSaving: 'No guaranteed saving can be stated', notice: 'This automated estimate is for guidance only; it is not a diagnosis or a binding quote. A final treatment plan and price require an in-person examination.' },
    sk: { title: 'Automatické predbežné porovnanie cien', difference: 'Odhadované rozpätie úspory', treatment: 'Ošetrenie', other: 'Iná ponuka', crown: 'Orientačné cenové rozpätie Crown Dental', total: 'Celkom', manual: 'Cenu upresníme pri osobnej konzultácii', noSaving: 'Zaručenú úsporu nemožno určiť', notice: 'Ide o automatický orientačný odhad; nejde o diagnózu ani záväznú ponuku. Konečný plán ošetrenia a cenu určíme po osobnom vyšetrení.' },
    de: { title: 'Automatisierter vorläufiger Preisvergleich', difference: 'Geschätzte Ersparnisspanne', treatment: 'Behandlung', other: 'Anderes Angebot', crown: 'Crown Dental Richtpreisspanne', total: 'Gesamt', manual: 'Preis wird bei der persönlichen Beratung geklärt', noSaving: 'Keine sichere Ersparnis feststellbar', notice: 'Diese automatisierte Schätzung dient nur zur Orientierung; sie ist weder Diagnose noch verbindliches Angebot. Behandlungsplan und Endpreis werden nach einer persönlichen Untersuchung festgelegt.' },
  }[locale];
  const resultCopy = quoteResultCopy[locale];
  const number = new Intl.NumberFormat(locale === 'hu' ? 'hu-HU' : locale === 'sk' ? 'sk-SK' : locale === 'de' ? 'de-DE' : 'en-GB');
  const money = (value: number) => `${number.format(value)} HUF`;
  const range = (min: number | null, max: number | null) => min === null || max === null
    ? resultCopy.pending
    : min === 0 && max === 0 ? resultCopy.free : min === max ? money(min) : `${number.format(min)}–${number.format(max)} HUF`;
  const date = new Date().toLocaleDateString(locale === 'hu' ? 'hu-HU' : locale === 'sk' ? 'sk-SK' : locale === 'de' ? 'de-DE' : 'en-GB');
  const patientLine = [nickname || name, phone, email].map(escapePdfHtml).join(' | ');
  const rows = result.items.map((item) => `<tr><td>${escapePdfHtml(item.name)}</td><td class="number">${money(item.competitorPrice)}</td><td class="number crown">${item.includedInPackage ? resultCopy.included : range(item.ourPriceMin, item.ourPriceMax)}</td></tr>`).join('');
  const summary = result.savingsMin !== null && result.savingsMax !== null
    ? range(result.savingsMin, result.savingsMax)
    : result.requiresManualReview ? copy.manual : copy.noSaving;

  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${copy.title}</title><style>@page{size:A4;margin:16mm 18mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#0f172a;margin:0}.header{display:flex;justify-content:space-between;border-bottom:3px solid #0284c7;padding-bottom:14px}.brand{display:block;max-width:175px;height:64px;object-fit:contain;object-position:left center;margin-bottom:6px}.meta{font-size:11px;color:#64748b;text-align:right}h1{font-size:22px;margin:24px 0 6px}.patient{font-size:12px;color:#64748b}.summary{background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:18px;text-align:center;margin:22px 0}.summary strong{display:block;font-size:22px;color:#0369a1;margin-top:5px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left}.number{text-align:right}.crown{color:#0369a1;font-weight:800}tfoot td{border-top:2px solid #0284c7;font-weight:900}.notice{margin-top:24px;padding:14px;border:1px solid #fbbf24;background:#fffbeb;border-radius:10px;font-size:11px;line-height:1.55;color:#78350f}</style></head><body><div class="header"><div><img class="brand" src="/brand/crown-dental.svg" alt="Crown Dental"><div class="meta">Praxis és Labor · Esztergom · Budapest</div></div><div class="meta">${date}<br>Prímás Sziget: +36 70 604 2500<br>Petőfi utca: +36 30 589 2468</div></div><h1>${resultCopy.title}</h1><div class="patient">${patientLine}</div><div class="summary">${resultCopy.saving}<strong>${summary}</strong></div><table><thead><tr><th>${copy.treatment}</th><th class="number">${copy.other}</th><th class="number">${copy.crown}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>${resultCopy.total}</td><td class="number">${money(result.competitorTotal)}</td><td class="number crown">${range(result.ourTotalMin, result.ourTotalMax)}</td></tr></tfoot></table><div class="notice">${resultCopy.disclaimer}<br><br>${resultCopy.details}</div><p><a href="https://www.crowndental.hu${locale === 'hu' ? '' : `/${locale}`}/idopont">${resultCopy.book}</a></p></body></html>`;
}

function LocationSelector({ locations }: { locations: HomeSanityImages['locations'] }) {
  const t = useTranslations('home.locations');
  const locale = normalizeLocale(useLocale());
  const prefix = locale === 'hu' ? '' : `/${locale}`;
  const copy = clinicCopy[locale];

  return (
    <section id="rendeloink" aria-labelledby="clinics-title" className={styles.locations}>
      <div className={`crown-container ${styles.grid}`}>
        <div className={styles.intro}>
          <Image src="/images/clinic/esztergom.svg" alt="" width={276} height={56} unoptimized />
          <h2 id="clinics-title">{t('title')}</h2>
          <p>{t('story')}</p>
          <Link href={`${prefix}/kollegaink`}>{t('team')}<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.directory}>
          {CLINIC_LOCATIONS.map(clinic => (
            <Link key={clinic.id} href={`${prefix}/${clinic.path}`} className={styles.clinic}>
              <span className={styles.thumbnail}>
                <Image src={locations[clinic.path]?.imageUrl || `/images/clinic/${clinic.path}.webp`} alt="" fill unoptimized />
              </span>
              <span>
                <strong>{clinic.name}</strong>
                <span>{clinic.streetAddress}</span>
                <span>{clinic.id === 'primas-sziget' ? copy.freeParking : copy.imagingLink}</span>
              </span>
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
          ))}
          <Link href={`${prefix}/budapest`} className={styles.future}>
            <span>{t('budapestName')} · {t('comingSoon')}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── AI Quote Analyzer ────────────────────────────────────────────────────────
type QuoteLocale = 'hu' | 'en' | 'sk' | 'de';
type QuoteAnalysisResult = QuoteResult;

const quoteFeedback: Record<QuoteLocale, {
  unsupportedFile: string;
  invalid: string;
  duplicate: string;
  network: string;
  rateLimited: string;
  unavailable: string;
  manualReview: string;
  noGuaranteedSaving: string;
  retryEmail: string;
  emailNotSent: string;
  emailRetryFailed: string;
  resultIntro: string;
  total: string;
  imageProcessingFailed: string;
}> = {
  hu: {
    unsupportedFile: 'Csak PDF, JPG, PNG vagy WebP fájl tölthető fel.',
    invalid: 'A dokumentumot nem sikerült biztonságosan elemezni. Ellenőrizze a fájlt és a megadott adatokat.',
    duplicate: 'Ezt az elemzési kérést már feldolgoztuk. Válassza ki újra a fájlt egy új elemzéshez.',
    network: 'Nincs hálózati kapcsolat. Ellenőrizze az internetkapcsolatot, majd próbálja újra.',
    rateLimited: 'Túl sok elemzési kérés érkezett rövid időn belül. Kérjük, várjon néhány percet.',
    unavailable: 'Az elemző szolgáltatás átmenetileg nem érhető el. Kérjük, próbálja újra később.',
    manualReview: 'Ár személyes konzultáción pontosítható', noGuaranteedSaving: 'Az ártartomány alapján biztos megtakarítás nem állapítható meg.',
    retryEmail: 'E-mail újraküldése', emailNotSent: 'Az elemzés elkészült, de az e-mailt most nem sikerült elküldeni.', emailRetryFailed: 'Az e-mail újraküldése most sem sikerült.',
    resultIntro: 'Az előzetes összehasonlítás eredménye:', total: 'Összesen',
    imageProcessingFailed: 'A képet nem sikerült biztonságosan feldolgozni. Kérjük, válasszon másik JPG, PNG vagy WebP fájlt.',
  },
  en: {
    unsupportedFile: 'Only PDF, JPG, PNG or WebP files can be uploaded.',
    invalid: 'We could not safely analyse this document. Check the file and your details.',
    duplicate: 'This analysis request has already been processed. Select the file again to start a new analysis.',
    network: 'You appear to be offline. Check your connection and try again.',
    rateLimited: 'Too many analysis requests were sent in a short time. Please wait a few minutes.',
    unavailable: 'The analysis service is temporarily unavailable. Please try again later.',
    manualReview: 'Price to be confirmed at an in-person consultation', noGuaranteedSaving: 'No guaranteed saving can be stated from the available price range.',
    retryEmail: 'Retry email', emailNotSent: 'The analysis is ready, but the email could not be sent.', emailRetryFailed: 'The email retry was not successful.',
    resultIntro: 'Preliminary comparison result:', total: 'Total',
    imageProcessingFailed: 'The image could not be processed safely. Please choose a different JPG, PNG or WebP file.',
  },
  sk: {
    unsupportedFile: 'Nahrať môžete iba súbor PDF, JPG, PNG alebo WebP.',
    invalid: 'Dokument sa nepodarilo bezpečne analyzovať. Skontrolujte súbor a zadané údaje.',
    duplicate: 'Táto žiadosť o analýzu už bola spracovaná. Pre novú analýzu vyberte súbor znova.',
    network: 'Nie ste pripojení k internetu. Skontrolujte pripojenie a skúste to znova.',
    rateLimited: 'Za krátky čas bolo odoslaných priveľa žiadostí o analýzu. Počkajte prosím niekoľko minút.',
    unavailable: 'Služba analýzy je dočasne nedostupná. Skúste to prosím neskôr.',
    manualReview: 'Cenu upresníme pri osobnej konzultácii', noGuaranteedSaving: 'Z dostupného cenového rozpätia nemožno určiť zaručenú úsporu.',
    retryEmail: 'Znova odoslať e-mail', emailNotSent: 'Analýza je hotová, ale e-mail sa nepodarilo odoslať.', emailRetryFailed: 'E-mail sa nepodarilo odoslať ani opakovane.',
    resultIntro: 'Výsledok predbežného porovnania:', total: 'Celkom',
    imageProcessingFailed: 'Obrázok sa nepodarilo bezpečne spracovať. Vyberte iný súbor JPG, PNG alebo WebP.',
  },
  de: {
    unsupportedFile: 'Es können nur PDF-, JPG-, PNG- oder WebP-Dateien hochgeladen werden.',
    invalid: 'Das Dokument konnte nicht sicher analysiert werden. Prüfen Sie die Datei und Ihre Angaben.',
    duplicate: 'Diese Analyseanfrage wurde bereits verarbeitet. Wählen Sie die Datei für eine neue Analyse erneut aus.',
    network: 'Sie scheinen offline zu sein. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    rateLimited: 'In kurzer Zeit wurden zu viele Analyseanfragen gesendet. Bitte warten Sie einige Minuten.',
    unavailable: 'Der Analysedienst ist vorübergehend nicht erreichbar. Bitte versuchen Sie es später erneut.',
    manualReview: 'Preis wird bei der persönlichen Beratung geklärt', noGuaranteedSaving: 'Aus der verfügbaren Preisspanne lässt sich keine sichere Ersparnis ableiten.',
    retryEmail: 'E-Mail erneut senden', emailNotSent: 'Die Analyse ist fertig, aber die E-Mail konnte nicht gesendet werden.', emailRetryFailed: 'Die E-Mail konnte auch beim erneuten Versuch nicht gesendet werden.',
    resultIntro: 'Ergebnis des vorläufigen Vergleichs:', total: 'Gesamt',
    imageProcessingFailed: 'Das Bild konnte nicht sicher verarbeitet werden. Bitte wählen Sie eine andere JPG-, PNG- oder WebP-Datei.',
  },
};

const quoteDisclosure: Record<QuoteLocale, {
  accept: string;
  terms: string;
  and: string;
  privacy: string;
  aiConsent: string;
}> = {
  hu: {
    accept: 'Elfogadom az',
    terms: 'Általános Szerződési Feltételeket',
    and: 'és az',
    privacy: 'Adatkezelési tájékoztatót',
    aiConsent: 'Kifejezetten hozzájárulok ahhoz, hogy a feltöltött dokumentumot külső AI-szolgáltató dolgozza fel az előzetes összehasonlítás elkészítéséhez.',
  },
  en: {
    accept: 'I accept the',
    terms: 'Terms and Conditions',
    and: 'and the',
    privacy: 'Privacy Policy',
    aiConsent: 'I expressly consent to an external AI provider processing the uploaded document to prepare the preliminary comparison.',
  },
  sk: {
    accept: 'Súhlasím so',
    terms: 'Všeobecnými obchodnými podmienkami',
    and: 'a so',
    privacy: 'Zásadami ochrany osobných údajov',
    aiConsent: 'Výslovne súhlasím so spracovaním nahraného dokumentu externým poskytovateľom AI na prípravu predbežného porovnania.',
  },
  de: {
    accept: 'Ich akzeptiere die',
    terms: 'Allgemeinen Geschäftsbedingungen',
    and: 'und die',
    privacy: 'Datenschutzerklärung',
    aiConsent: 'Ich willige ausdrücklich ein, dass ein externer KI-Anbieter das hochgeladene Dokument für den vorläufigen Vergleich verarbeitet.',
  },
};

function isQuoteAnalysisResult(value: unknown): value is QuoteAnalysisResult {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<QuoteAnalysisResult>;
  const validNumber = (number: unknown) => typeof number === 'number'
    && Number.isSafeInteger(number)
    && number >= 0
    && number <= 100_000_000;
  const validNullablePrice = (number: unknown) => number === null || (
    typeof number === 'number' && validNumber(number)
  );
  const validItems = Array.isArray(candidate.items)
    && candidate.items.length > 0
    && candidate.items.length <= 100
    && candidate.items.every((item) => Boolean(item)
      && typeof item.name === 'string'
      && item.name.trim().length > 0
      && item.name.trim().length <= 240
      && validNumber(item.competitorPrice)
      && validNullablePrice(item.ourPriceMin)
      && validNullablePrice(item.ourPriceMax)
      && (item.ourPriceMin === null) === (item.ourPriceMax === null)
      && (item.ourPriceMin === null || item.ourPriceMax === null || item.ourPriceMin <= item.ourPriceMax)
      && typeof item.manualReview === 'boolean'
      && item.manualReview === (item.ourPriceMin === null));
  if (!validItems || !candidate.items) return false;
  const competitorTotal = candidate.items.reduce((sum, item) => sum + item.competitorPrice, 0);
  const requiresManualReview = candidate.items.some((item) => item.ourPriceMin === null);
  if (!Number.isSafeInteger(competitorTotal) || candidate.competitorTotal !== competitorTotal || candidate.requiresManualReview !== requiresManualReview) return false;
  if (requiresManualReview) {
    return candidate.ourTotalMin === null
      && candidate.ourTotalMax === null
      && candidate.savingsMin === null
      && candidate.savingsMax === null;
  }
  const ourTotalMin = candidate.items.reduce((sum, item) => sum + (item.ourPriceMin || 0), 0);
  const ourTotalMax = candidate.items.reduce((sum, item) => sum + (item.ourPriceMax || 0), 0);
  const hasGuaranteedSaving = competitorTotal > ourTotalMax;
  return Number.isSafeInteger(ourTotalMin)
    && Number.isSafeInteger(ourTotalMax)
    && candidate.ourTotalMin === ourTotalMin
    && candidate.ourTotalMax === ourTotalMax
    && candidate.savingsMin === (hasGuaranteedSaving ? competitorTotal - ourTotalMax : null)
    && candidate.savingsMax === (hasGuaranteedSaving ? competitorTotal - ourTotalMin : null);
}

function createQuoteIdempotencyKey() {
  const value = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `quote-${value}`;
}

function QuoteAnalyzerSection() {
  const t = useTranslations('home.quoteAnalyzer');
  const tC = useTranslations('common');
  const locale = useLocale();
  const safeLocale: QuoteLocale = locale === 'en' || locale === 'sk' || locale === 'de' ? locale : 'hu';
  const p = safeLocale === 'hu' ? '' : `/${safeLocale}`;
  const feedback = quoteFeedback[safeLocale];
  const disclosure = quoteDisclosure[safeLocale];
  const [isDragging, setIsDragging] = useState(false);
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File|null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailRetrying, setIsEmailRetrying] = useState(false);
  const [result, setResult] = useState<QuoteAnalysisResult | null>(null);
  const [emailSent, setEmailSent] = useState<boolean | null>(null);
  const [emailRetryFailed, setEmailRetryFailed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string|null>(null);
  const [formData, setFormData] = useState({ name:'', nickname:'', email:'', phone:'', acceptedTerms:false, aiProcessingConsent:false });
  const idempotencyKeyRef = useRef<string | null>(null);

  const resetQuoteSubmission = () => {
    idempotencyKeyRef.current = null;
    setErrorMsg(null);
    setEmailSent(null);
    setEmailRetryFailed(false);
  };

  const updateQuoteField = (field: keyof typeof formData, value: string | boolean) => {
    resetQuoteSubmission();
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const processFile = async (f: File) => {
    const MAX = 4.2;
    const isPdf = f.type === 'application/pdf';
    const isSupportedImage = f.type === 'image/jpeg' || f.type === 'image/png' || f.type === 'image/webp';
    resetQuoteSubmission();
    if (!isPdf && !isSupportedImage) {
      setFile(null);
      setErrorMsg(feedback.unsupportedFile);
      return;
    }
    if (isSupportedImage) {
      setIsLoading(true);
      try {
        const c = await compressImage(f);
        if (c.size > MAX*1024*1024) { setErrorMsg(t('errors.tooLarge', { size:(c.size/1024/1024).toFixed(1) })); setIsLoading(false); return; }
        setFile(c); setStep(2);
      } catch {
        setFile(null);
        setErrorMsg(feedback.imageProcessingFailed);
      }
      finally { setIsLoading(false); }
    } else {
      if (f.size > MAX*1024*1024) { setErrorMsg(t('errors.pdfTooLarge')); return; }
      setFile(f); setStep(2);
    }
  };

  const analyzeQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !formData.acceptedTerms || !formData.aiProcessingConsent) return;
    setErrorMsg(null);
    setIsLoading(true);
    setStep(3);
    const idempotencyKey = idempotencyKeyRef.current ?? createQuoteIdempotencyKey();
    idempotencyKeyRef.current = idempotencyKey;
    let attempts = 0;
    while (attempts < 2) {
      attempts += 1;
      try {
        const data = new FormData();
        data.append('file', file);
        data.append('name', formData.name);
        data.append('nickname', formData.nickname);
        data.append('email', formData.email);
        data.append('phone', formData.phone);
        data.append('locale', safeLocale);
        data.append('acceptedTerms', 'true');
        data.append('aiProcessingConsent', 'true');
        data.append('idempotencyKey', idempotencyKey);
        const res = await fetch('/api/analyze-quote', {
          method: 'POST',
          headers: { 'Idempotency-Key': idempotencyKey },
          body: data,
        });
        const json = await res.json().catch(() => ({})) as { success?: boolean; result?: unknown; emailSent?: boolean };
        if (res.ok && json.success === true && isQuoteAnalysisResult(json.result)) {
          setResult(json.result);
          setEmailSent(json.emailSent === true);
          setStep(4);
          break;
        }

        if (res.status === 429) {
          setErrorMsg(feedback.rateLimited);
          setStep(2);
          break;
        }
        if (res.status === 409) {
          setErrorMsg(feedback.duplicate);
          setStep(2);
          break;
        }
        if (res.status === 400 || res.status === 413 || res.status === 415 || res.status === 422) {
          setErrorMsg(feedback.invalid);
          setStep(2);
          break;
        }
        if (res.status < 500 && res.status !== 408) {
          setErrorMsg(feedback.invalid);
          setStep(2);
          break;
        }
        if (attempts < 2) await new Promise((resolve) => setTimeout(resolve, 1500));
        else {
          setErrorMsg(feedback.unavailable);
          setStep(2);
        }
      } catch {
        if (attempts < 2) await new Promise((resolve) => setTimeout(resolve, 1500));
        else {
          setErrorMsg(feedback.network);
          setStep(2);
        }
      }
    }
    setIsLoading(false);
  };

  const retryQuoteEmail = async () => {
    const idempotencyKey = idempotencyKeyRef.current;
    if (!file || !idempotencyKey || isEmailRetrying) return;
    setIsEmailRetrying(true);
    setEmailRetryFailed(false);
    try {
      const data = new FormData();
      data.append('file', file);
      data.append('name', formData.name);
      data.append('nickname', formData.nickname);
      data.append('email', formData.email);
      data.append('phone', formData.phone);
      data.append('locale', safeLocale);
      data.append('acceptedTerms', 'true');
      data.append('aiProcessingConsent', 'true');
      data.append('idempotencyKey', idempotencyKey);
      const response = await fetch('/api/analyze-quote', {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: data,
      });
      const payload = await response.json().catch(() => ({})) as { success?: boolean; result?: unknown; emailSent?: boolean };
      if (response.ok && payload.success === true && isQuoteAnalysisResult(payload.result)) {
        setResult(payload.result);
        setEmailSent(payload.emailSent === true);
        setEmailRetryFailed(payload.emailSent !== true);
      } else {
        setEmailRetryFailed(true);
      }
    } catch {
      setEmailRetryFailed(true);
    } finally {
      setIsEmailRetrying(false);
    }
  };

  const downloadPDF = () => {
    if (!result) return;
    const html = buildPDF(result, formData.name, formData.phone, formData.email, formData.nickname, safeLocale);
    const isApple = /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const iframe = isApple ? null : document.createElement('iframe');
    if (iframe) {
      iframe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;border:0;';
      document.body.appendChild(iframe);
    }
    const printWindow = iframe ? iframe.contentWindow : window.open('', '_blank');
    if (!printWindow) {
      iframe?.remove();
      return;
    }
    const doc = printWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    void Promise.allSettled(Array.from(doc.images, image => image.decode())).then(() => {
      printWindow.focus();
      printWindow.print();
      if (iframe) window.setTimeout(() => iframe.remove(), 1000);
    });
  };

  return (
    <section id="arajanlat-elemzo" className={styles.comparison} aria-labelledby="quote-title">
      <div className={`crown-container ${styles.grid}`}>
        <div>
          <h2 id="quote-title">{t('title')}</h2>
          <p>{t('desc')}</p>
          <p className={styles.estimate}>{t('estimate')}</p>
        </div>
        <div className={styles.tool}>
          <AnimatePresence mode="wait" initial={false}>

            {step===1&&(
              <motion.div key="s1" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="text-center">
                <div className={styles.dropzone} data-dragging={isDragging} onDragOver={e=>{e.preventDefault();setIsDragging(true);}} onDragLeave={()=>setIsDragging(false)} onDrop={e=>{e.preventDefault();setIsDragging(false);if(e.dataTransfer.files[0])processFile(e.dataTransfer.files[0]);}}>
                  {isLoading?<div className="flex flex-col items-center py-6"><Loader2 className="w-10 h-10 text-[var(--crown-evergreen)] animate-spin mb-4"/><p className="text-[var(--crown-evergreen)] font-bold">{t('step1.optimizing')}</p></div>
                  :<>
                    <Upload size={30} aria-hidden="true" />
                    <h3>{t('step1.dropzone')}</h3>
                    <p id="quote-file-hint">{t('step1.dropzoneHint')}</p>
                    {errorMsg&&<div role="alert" aria-live="assertive" className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-bold">{errorMsg}</div>}
                    <label htmlFor="quote-file" className={styles.chooseFile}>
                      {t('step1.selectFile')}<input id="quote-file" type="file" className="sr-only" aria-describedby="quote-file-hint" accept=".pdf,image/jpeg,image/png,image/webp" onChange={e=>{if(e.target.files?.[0])processFile(e.target.files[0]);}}/>
                    </label>
                  </>}
                </div>
              </motion.div>
            )}

            {step===2&&(
              <motion.div key="s2" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }} className="p-4 sm:p-8 md:p-10">
                <div className="flex items-center gap-4 mb-6 bg-[var(--crown-surface)] p-4 rounded-xl border border-[var(--crown-line)]">
                  <FileText className="w-8 h-8 text-[var(--crown-evergreen)] flex-shrink-0"/>
                  <div className="overflow-hidden flex-1"><p className="font-bold text-gray-900 text-sm">{t('step2.uploadedFile')}</p><p className="text-[var(--crown-evergreen)] font-medium truncate text-sm">{file?.name}</p></div>
                  <button type="button" onClick={()=>{setStep(1);setFile(null);resetQuoteSubmission();}} className="text-sm text-red-500 hover:text-red-700 font-bold whitespace-nowrap">{tC('cancel')}</button>
                </div>
                {errorMsg&&<div role="alert" aria-live="assertive" className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-bold">{errorMsg}</div>}
                <form onSubmit={analyzeQuote} className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">{t('step2.formTitle')}</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div><label htmlFor="quote-name" className="block text-xs font-bold text-gray-700 mb-1">{t('step2.fullName')}</label><input id="quote-name" required autoComplete="name" type="text" name="name" value={formData.name} onChange={e=>updateQuoteField('name', e.target.value)} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-600 outline-none text-sm"/></div>
                    <div><label htmlFor="quote-nickname" className="block text-xs font-bold text-gray-700 mb-1">{t('step2.salutation')}</label><input id="quote-nickname" type="text" name="nickname" value={formData.nickname} onChange={e=>updateQuoteField('nickname', e.target.value)} placeholder={t('step2.salutationPlaceholder')} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-600 outline-none text-sm"/></div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div><label htmlFor="quote-email" className="block text-xs font-bold text-gray-700 mb-1">{t('step2.email')}</label><input id="quote-email" required autoComplete="email" type="email" name="email" value={formData.email} onChange={e=>updateQuoteField('email', e.target.value)} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-600 outline-none text-sm"/></div>
                    <div><label htmlFor="quote-phone" className="block text-xs font-bold text-gray-700 mb-1">{t('step2.phone')}</label><input id="quote-phone" required autoComplete="tel" inputMode="tel" type="tel" name="phone" value={formData.phone} onChange={e=>updateQuoteField('phone', e.target.value)} placeholder={t('step2.phonePlaceholder')} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-600 outline-none text-sm"/></div>
                  </div>
                  <div className="flex items-start gap-3 mt-4">
                    <input id="quote-terms" required type="checkbox" name="acceptedTerms" checked={formData.acceptedTerms} onChange={e=>updateQuoteField('acceptedTerms', e.target.checked)} className="mt-1 w-5 h-5 text-[var(--crown-evergreen)] rounded"/>
                    <span className="text-xs text-gray-600 leading-relaxed">
                      <label htmlFor="quote-terms" className="cursor-pointer">{disclosure.accept}</label>{' '}
                      <Link href={`${p}/aszf`} className="text-[var(--crown-evergreen)] hover:underline">{disclosure.terms}</Link>{' '}
                      {disclosure.and}{' '}
                      <Link href={`${p}/adatkezeles`} className="text-[var(--crown-evergreen)] hover:underline">{disclosure.privacy}</Link>
                    </span>
                  </div>
                  <div className="flex items-start gap-3 mt-4">
                    <input id="quote-ai-consent" required type="checkbox" name="aiProcessingConsent" checked={formData.aiProcessingConsent} onChange={e=>updateQuoteField('aiProcessingConsent', e.target.checked)} className="mt-1 w-5 h-5 text-[var(--crown-evergreen)] rounded"/>
                    <label htmlFor="quote-ai-consent" className="cursor-pointer text-xs text-gray-600 leading-relaxed">{disclosure.aiConsent}</label>
                  </div>
                  <button type="submit" disabled={!formData.acceptedTerms||!formData.aiProcessingConsent||isLoading} className="w-full mt-4 bg-[var(--crown-evergreen)] hover:bg-[var(--crown-accent)] text-white font-bold py-3.5 px-8 rounded-xl shadow-lg transition-colors disabled:bg-gray-300 flex items-center justify-center gap-2">
                    {isLoading?<Loader2 className="animate-spin w-5 h-5"/>:<><ArrowRight className="w-5 h-5" aria-hidden="true"/>{t('step2.analyzeButton')}</>}
                  </button>
                </form>
              </motion.div>
            )}

            {step===3&&(
              <motion.div key="s3" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="p-6 sm:p-12 text-center flex flex-col items-center justify-center h-full flex-1">
                <div className="relative w-24 h-24 mx-auto mb-8"><div className="absolute inset-0 border-4 border-[var(--crown-line)] rounded-full"/><div className="absolute inset-0 border-4 border-sky-600 rounded-full border-t-transparent animate-spin"/><Loader2 className="absolute inset-0 m-auto w-10 h-10 text-[var(--crown-evergreen)] animate-pulse"/></div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{t('step3.title')}</h3>
                <p className="text-gray-500">{t('step3.subtitle')}</p>
              </motion.div>
            )}

            {step===4&&result&&(
              <motion.div key="s4" initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} className="bg-white flex flex-col h-full">
                <QuoteComparison result={result} locale={safeLocale}
                  heading={t('step4.doneTitle', { name: getPreferredGreetingName(formData.name, formData.nickname) })}
                  treatmentLabel={t('step4.treatment')} originalLabel={t('step4.original')}>
                  <div className="mt-auto space-y-3">
                    <button onClick={downloadPDF} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"><Download className="w-5 h-5"/>{t('step4.downloadPDF')}</button>
                    {emailSent === false && <button type="button" disabled={isEmailRetrying} onClick={retryQuoteEmail} className="w-full py-2.5 text-amber-700 bg-amber-50 hover:bg-amber-100 disabled:opacity-60 text-sm font-bold rounded-xl transition-colors">{isEmailRetrying ? <Loader2 className="w-4 h-4 animate-spin mx-auto"/> : feedback.retryEmail}</button>}
                    <button onClick={()=>{setStep(1);setFile(null);setResult(null);resetQuoteSubmission();}} className="w-full py-2 text-gray-400 hover:text-gray-600 text-xs font-bold uppercase tracking-widest transition-colors mt-2">{t('step4.newAnalysis')}</button>
                    {emailSent === true
                      ? <p className="text-center text-xs text-gray-400 pt-2">{t('step4.emailSent', { email: formData.email })}</p>
                      : <p role="status" className="text-center text-xs text-amber-700 pt-2">{emailRetryFailed ? feedback.emailRetryFailed : feedback.emailNotSent}</p>}
                  </div>
                </QuoteComparison>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

// ─── Lab Showcase ─────────────────────────────────────────────────────────────
function LabShowcase() {
  const t = useTranslations('home.lab');
  const locale = normalizeLocale(useLocale());
  const prefix = locale === 'hu' ? '' : `/${locale}`;
  const features = t.raw('features') as string[];

  return (
    <section id="digitalis-terv" aria-labelledby="lab-plan-title" className="border-t border-[var(--crown-line)] bg-white">
      <div className="crown-container grid items-start gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-x-14">
        <div className="lg:self-end">
          <p className="crown-eyebrow">{t('badge')}</p>
          <h2 id="lab-plan-title" className="text-4xl leading-tight">{t('title')}</h2>
          <p className="crown-lead mt-4">{t('planIntro')}</p>
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
          <DigitalPlanViewer locale={locale} compact />
        </div>
        <div className="lg:col-start-1 lg:row-start-2">
          <Link prefetch={false} href={`${prefix}/kezelesek/fogtechnikai-megoldasok#digitalis-terv`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--crown-accent)] underline underline-offset-4">
            {t('learnMore')} <ArrowRight aria-hidden="true" size={17} />
          </Link>
          <details className="mt-3 max-w-lg border-t border-[var(--crown-line)] pt-3 text-sm">
            <summary className="cursor-pointer py-2 font-semibold">{t('featuresTitle')}</summary>
            <ul className="mt-2 grid gap-2.5 text-[var(--crown-muted)]">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-2"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />{feature}</li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}

// ─── Featured Services (Flip Cards) ──────────────────────────────────────────
function FeaturedPricesSection({ sanityImages }: { sanityImages: Record<string, string> }) {
  const t = useTranslations('home.services');
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const copy = getSiteCopy(locale);
  const cards = t.raw('cards') as Array<{ slug: string; title: string; subtitle: string; price?: string }>;
  return (
    <section className="bg-gray-50 border-t border-gray-100">
      <div className="crown-container">
        <div className="crown-section-heading">
          <p className="crown-eyebrow">{t('label')}</p>
          <h2>{t('title')} {t('titleHighlight')}</h2>
          <p className="crown-lead">{t('subtitle')}</p>
        </div>
        <div className="crown-cards-grid">
          {cards.map((card) => <TreatmentCard key={card.slug} href={`${p}/kezelesek/${card.slug}`} title={card.title} description={card.subtitle} price={card.price} imageUrl={sanityImages[card.slug]} linkLabel={copy.details} />)}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href={`${p}/kezelesek`} className="crown-button">{t('viewAllPrices')}<ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}

// ─── CTA Section ──────────────────────────────────────────────────────────────
function CTASection() {
  const t = useTranslations('home.cta');
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  return (
    <section className={styles.contact}>
      <div className={`crown-container ${styles.grid}`}>
        <div>
          <h2>{t('title')}</h2>
          <p>{t('subtitle')}</p>
          <Link href={`${p}/idopont`} className="crown-button">{t('bookOnline')}<ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ClinicPhoneLinks className={styles.phones} />
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
function FAQSection() {
  const t = useTranslations('home.faq');
  const [openIndex, setOpenIndex] = useState<number|null>(0);
  const faqs = t.raw('items') as Array<{ question:string; answer:string }>;
  return (
    <section className="py-28 bg-gray-50 border-t border-gray-100">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}>
            <span className="text-sky-600 font-bold uppercase tracking-[0.2em] text-sm mb-4 block">{t('label')}</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">{t('title')}</h2>
            <p className="text-xl text-gray-500 font-light">{t('subtitle')}</p>
          </motion.div>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <motion.div key={index} initial={{ opacity:0, y:10 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:index*0.05 }} className={`rounded-2xl border transition-all duration-300 ${openIndex===index?'border-sky-200 shadow-lg shadow-sky-100/50 bg-white':'border-gray-100 bg-white/50 hover:bg-white hover:border-gray-200'}`}>
              <button onClick={()=>setOpenIndex(openIndex===index?null:index)} className="flex items-center justify-between w-full p-6 text-left focus:outline-none">
                <span className={`font-bold text-lg pr-4 transition-colors ${openIndex===index?'text-sky-700':'text-gray-900'}`}>{faq.question}</span>
                <motion.div animate={{ rotate:openIndex===index?180:0 }} transition={{ duration:0.2 }} className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${openIndex===index?'bg-sky-100 text-sky-600':'bg-gray-100 text-gray-400'}`}>
                  <ChevronDown className="w-5 h-5"/>
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex===index&&(
                  <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.3, ease:'easeInOut' }} className="overflow-hidden">
                    <div className="px-6 pb-6">
                      <p className="text-gray-600 leading-relaxed text-base md:text-lg border-t border-gray-100 pt-4" dangerouslySetInnerHTML={{ __html: faq.answer.replace(/\*\*(.*?)\*\*/g,'<strong class="text-gray-900 font-bold">$1</strong>') }}/>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Főoldal export ───────────────────────────────────────────────────────────
export default function HomeClient({ sanityImages = emptyHomeSanityImages, initialChristmasPhase }: {
  sanityImages?: HomeSanityImages;
  initialChristmasPhase: ReturnType<typeof christmasPhase>;
}) {
  const openingLocale = normalizeLocale(useLocale());
  const season = useChristmasPhase(initialChristmasPhase);
  return (
    <div className="bg-white min-h-screen selection:bg-sky-200 selection:text-sky-900">
      <main className="pt-16 sm:pt-20">
        <TreatmentNavigation locale={openingLocale} festive={season !== 'off'} />
        <HomeHygiene locale={openingLocale} />
        <HomeLaser locale={openingLocale} />
        {season === 'advent' && <ChristmasVoucherBanner locale={openingLocale} />}
        <OpeningAnnouncement locale={openingLocale} imageUrl={sanityImages.locations['primas-sziget']?.imageUrl?.split('?')[0]} />
        <div className="crown-page crown-home-sections">
        <FeaturedPricesSection sanityImages={sanityImages.services} />
        <SmileTreatmentsSection />
        <LocationSelector locations={sanityImages.locations} />
        <LabShowcase />
        <QuoteAnalyzerSection />
        <GoogleReviewsCta />
        <CTASection />
        <FAQSection />
        </div>
      </main>
    </div>
  );
}
