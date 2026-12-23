'use client';

import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import { readCancellationAcceptance, useCancellationSubmit } from '@/components/CancellationPolicyAcceptance';
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { getSiteCopy } from '@/lib/siteCopy';
import { ANALYTICS_READY_EVENT, rememberBookingSource, trackSiteEvent } from '@/lib/siteAnalytics';
import { bookingAnalyticsContext } from '@/lib/firstPartyAnalytics';
import { ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import GoogleReviewsCta from '@/components/GoogleReviewsCta';
import { getVeneerOffer } from '@/lib/veneers.mjs';
import { bookingLabels } from '@/lib/bookingLabels';
import { getHygienist, HYGIENISTS, hygieneTreatmentId, specialistForTreatment } from '@/lib/nfcCards';
import { nfcCopy } from '@/lib/nfcCopy';
import { bookingTreatmentIds, type BookingTreatmentId } from '@/lib/bookingTreatment';
import { getAppointmentClinic } from '@/lib/appointmentClinics';
import { diagnosticClinicId, diagnosticScans, isDiagnosticTreatmentId } from '@/lib/diagnosticBooking';
import { isLaserTreatmentId, laserBookingOptions } from '@/lib/laserBooking';
import { isItopVisit, itopCopy, itopFees } from '@/lib/itop';
import { hygieneFee, hygienePrices } from '@/lib/hygiene';
import { bookingContactErrors, bookingContactFields, invalidBookingContacts, type BookingContactField } from '@/lib/bookingContact';
import { bookingOptionsCopy, callbackLabels, callbackWindows, parseCallbackWindow, type CallbackWindow } from '@/lib/bookingCallback';
import { takeEstimateTransfer } from '@/lib/estimateTransfer';
import { estimateSummary, type EstimateSelection } from '@/lib/prostheticEstimate';
import { isSmileTreatment, onSmileConsultation, smileCountLabel, type SmileSelection } from '@/lib/smileConsultation';
import VeneerOfferCard from '@/components/VeneerOffer';

type VeneerOffer = ReturnType<typeof getVeneerOffer>;

const BOOKING_SUCCESS_STORAGE_KEY = 'crown_booking_success';
const BOOKING_SUCCESS_CONTACT_KEY = 'crown_booking_contact';
const SUPPORTED_LOCALES = new Set(['hu', 'en', 'sk', 'de']);
const subscribeToHydration = () => () => {};

type SupportedLocale = 'hu' | 'en' | 'sk' | 'de';
type BookingResponse = {
  success?: boolean;
  appointmentId?: string;
  consentToken?: string;
  marketingConsentSaved?: boolean;
};

const bookingFeedback: Record<SupportedLocale, {
  generic: string;
  invalid: string;
  network: string;
  rateLimited: string;
  unavailable: string;
}> = {
  hu: {
    generic: 'Az időpontkérést most nem sikerült elküldeni. Kérjük, próbálja újra.',
    invalid: 'Kérjük, ellenőrizze a megadott adatokat, majd próbálja újra.',
    network: 'Nincs hálózati kapcsolat. Ellenőrizze az internetkapcsolatot, majd próbálja újra.',
    rateLimited: 'Túl sok kérés érkezett rövid időn belül. Kérjük, várjon néhány percet.',
    unavailable: 'A foglalási rendszer átmenetileg nem érhető el. Kérjük, próbálja újra később.',
  },
  en: {
    generic: 'We could not send your appointment request. Please try again.',
    invalid: 'Please check the information you entered and try again.',
    network: 'You appear to be offline. Check your connection and try again.',
    rateLimited: 'Too many requests were sent in a short time. Please wait a few minutes.',
    unavailable: 'The booking service is temporarily unavailable. Please try again later.',
  },
  sk: {
    generic: 'Žiadosť o termín sa nepodarilo odoslať. Skúste to prosím znova.',
    invalid: 'Skontrolujte zadané údaje a skúste to znova.',
    network: 'Nie ste pripojení k internetu. Skontrolujte pripojenie a skúste to znova.',
    rateLimited: 'Za krátky čas bolo odoslaných priveľa žiadostí. Počkajte prosím niekoľko minút.',
    unavailable: 'Rezervačný systém je dočasne nedostupný. Skúste to prosím neskôr.',
  },
  de: {
    generic: 'Ihre Terminanfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.',
    invalid: 'Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.',
    network: 'Sie scheinen offline zu sein. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    rateLimited: 'In kurzer Zeit wurden zu viele Anfragen gesendet. Bitte warten Sie einige Minuten.',
    unavailable: 'Das Buchungssystem ist vorübergehend nicht erreichbar. Bitte versuchen Sie es später erneut.',
  },
};

function normalizeLocale(locale: string): SupportedLocale {
  return SUPPORTED_LOCALES.has(locale) ? locale as SupportedLocale : 'hu';
}

function createIdempotencyKey(prefix: string) {
  const value = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${value}`;
}

const veneerBookingNotes: Record<SupportedLocale, { confirmation: string; consultation: string }> = {
  hu: {
    confirmation: 'A pontos időpontot és a személyre szabott kezelési tervet munkatársunk egyezteti Önnel.',
    consultation: 'A konzultáción átbeszéljük a mosollyal kapcsolatos elképzeléseit, és megvizsgáljuk, hogy a direkt vagy a porcelán héj megfelelő-e Önnek.',
  },
  en: {
    confirmation: 'Our team will confirm your appointment and discuss your personalised treatment plan with you.',
    consultation: 'At your consultation, we will discuss your smile goals and assess whether composite or porcelain veneers are suitable for you.',
  },
  de: {
    confirmation: 'Unser Team stimmt den genauen Termin und Ihren individuellen Behandlungsplan mit Ihnen ab.',
    consultation: 'Bei der Beratung besprechen wir Ihre Wünsche für Ihr Lächeln und prüfen, ob Komposit- oder Keramik-Veneers für Sie geeignet sind.',
  },
  sk: {
    confirmation: 'Náš tím s vami dohodne presný termín a individuálny plán ošetrenia.',
    consultation: 'Na konzultácii preberieme vaše predstavy o úsmeve a posúdime, či sú pre vás vhodné kompozitné alebo keramické fazety.',
  },
};

const scanFormCopy = {
  hu: { intro: 'A belvárosi rendelő munkatársa visszahívja az időpont egyeztetéséhez.', change: 'Vizsgálat módosítása' },
  en: { intro: 'Our Belváros clinic will call you to arrange your scan.', change: 'Change scan' },
  de: { intro: 'Unsere Praxis in der Innenstadt ruft Sie an, um den Termin zu vereinbaren.', change: 'Untersuchung ändern' },
  sk: { intro: 'Z našej ambulancie v centre mesta vám zavoláme a dohodneme termín vyšetrenia.', change: 'Zmeniť vyšetrenie' },
} as const;

type BookingFormProps = {
  directOffer: VeneerOffer;
  initialTreatmentSlug?: BookingTreatmentId;
  initialLaserArea?: string;
  startAtContact?: boolean;
};

function hygieneUpgradeFor(treatment: string) {
  if (treatment !== 'fogko' && treatment !== 'air-polishing') return null;
  const target = treatment === 'fogko' ? 'air-polishing' : 'premium-biofilm-terapia';
  return { target, price: hygienePrices[target], difference: hygienePrices[target] - hygienePrices[treatment] } as const;
}

export function BookingForm({ directOffer, initialTreatmentSlug, initialLaserArea, startAtContact = false, onTreatmentChange }: BookingFormProps & { onTreatmentChange?: (id: string) => void }) {
  const t = useTranslations('booking');
  const locale = useLocale();
  const safeLocale = normalizeLocale(locale);
  const cancellation = useCancellationSubmit(safeLocale);
  const hygieneCopy = nfcCopy[safeLocale];
  const router = useRouter();
  const p = safeLocale === 'hu' ? '' : `/${safeLocale}`;
  const [step, setStep] = useState<1 | 2>(startAtContact || isSmileTreatment(initialTreatmentSlug) ? 2 : 1);
  // A native submit before hydration would navigate away from the form.
  const interactive = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const copy = getSiteCopy(safeLocale);
  const busyRef = useRef(false);
  const startedRef = useRef(false);
  const viewedRef = useRef(false);
  const formVisibleRef = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const measuredStepRef = useRef<number | null>(null);
  const previousStepRef = useRef(step);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [invalidFields, setInvalidFields] = useState<BookingContactField[]>([]);
  const [formData, setFormData] = useState({ name: '', nickname: '', email: '', phone: '', treatment: initialTreatmentSlug ?? '' });
  const [smileSelection, setSmileSelection] = useState<SmileSelection | null>(null);
  const [otherNote, setOtherNote] = useState('');
  const [laserArea, setLaserArea] = useState(initialLaserArea ?? '');
  const [upgradeRequested, setUpgradeRequested] = useState(false);
  const [hygienist, setHygienist] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [reviewOptIn, setReviewOptIn] = useState(false);
  const [callbackWindow, setCallbackWindow] = useState<CallbackWindow | null>(null);
  const [estimate, setEstimate] = useState<EstimateSelection | null>(null);
  const [missingEstimate, setMissingEstimate] = useState(false);
  const [resolvingEstimate, setResolvingEstimate] = useState(initialTreatmentSlug === 'fogsor' || initialTreatmentSlug === 'implantatum');
  const idempotencyKeyRef = useRef<string | null>(null);
  const options = bookingOptionsCopy[safeLocale];
  const windows = callbackLabels[safeLocale];
  useEffect(() => {
    // Wait until navigation has committed, including the fragment. Cancelled mounts
    // (including React's development checks) must not consume the one-off transfer.
    const frame = window.requestAnimationFrame(() => {
      const transferred = takeEstimateTransfer(initialTreatmentSlug);
      if (initialTreatmentSlug !== 'fogsor' && initialTreatmentSlug !== 'implantatum') return;
      setResolvingEstimate(false);
      if (!transferred) {
        if (window.location.hash === '#kalkulacio') setMissingEstimate(true);
        return;
      }
      setEstimate(transferred);
      setStep(2);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [initialTreatmentSlug]);
  useEffect(() => {
    if (!isSmileTreatment(initialTreatmentSlug)) return;
    return onSmileConsultation(selection => {
      if (busyRef.current) return;
      idempotencyKeyRef.current = null;
      setSmileSelection(selection);
      setFormData(prev => ({ ...prev, treatment: selection.treatment }));
      onTreatmentChange?.(selection.treatment);
      setHygienist('');
      setLaserArea('');
      setUpgradeRequested(false);
      setSubmitError(null);
      setStep(2);
    });
  }, [initialTreatmentSlug, onTreatmentChange]);
  const otherNotePlaceholders: Record<string, string> = {
    hu: 'Írja le röviden, mi a panasza vagy mit szeretne...',
    en: 'Briefly describe your concern or what you would like...',
    sk: 'Stručne opíšte svoj problém alebo požiadavku...',
    de: 'Beschreiben Sie kurz Ihre Beschwerden oder Ihren Wunsch...',
  };
  const otherNotePlaceholder = otherNotePlaceholders[safeLocale] ?? otherNotePlaceholders.hu;
  const feedback = bookingFeedback[safeLocale];

  const treatmentLabels = bookingLabels(safeLocale, t.raw('treatments'));
  const isOther = formData.treatment === 'egyeb';
  const upgrade = hygieneUpgradeFor(formData.treatment);
  const upgradePractitioner = upgrade ? getHygienist(specialistForTreatment(upgrade.target)) : null;
  const selectedTreatment = upgradeRequested && upgrade ? upgrade.target : formData.treatment;
  const specialist = specialistForTreatment(selectedTreatment);
  const canChooseHygienist = !specialist && !!hygieneTreatmentId(selectedTreatment);
  const practitioner = getHygienist(specialist ?? (canChooseHygienist ? hygienist : null));
  const attachedEstimate = estimate?.kind === selectedTreatment ? estimate : null;
  const diagnosticClinic = isDiagnosticTreatmentId(selectedTreatment) ? getAppointmentClinic(diagnosticClinicId) : null;
  const scan = diagnosticScans.find(scan => scan.id === selectedTreatment);
  const laser = isLaserTreatmentId(selectedTreatment) ? selectedTreatment : null;
  const laserOptions = laser ? laserBookingOptions(safeLocale, laser) : [];
  const laserVisit = laser === 'afta' ? laserOptions[0] : laserOptions.find(row => row.id === laserArea);
  const treatmentLabel = treatmentLabels[selectedTreatment] ?? '';
  const countLabel = smileCountLabel(smileSelection, safeLocale);
  const treatmentDetail = isOther ? otherNote : countLabel;
  const upgradePrice = upgrade ? t('hygieneUpgrade.perArch', { price: hygieneFee(safeLocale, upgrade.price) }) : '';

  useEffect(() => {
    // A transferred selection opens the contact step directly. Do not count
    // the initial server-rendered treatment selector as an extra step view.
    if (resolvingEstimate) return;
    const measure = () => {
      if (!formVisibleRef.current) return;
      rememberBookingSource(window.location.pathname);
      if (!viewedRef.current) viewedRef.current = trackSiteEvent('booking_form_view', safeLocale, { step });
      if (measuredStepRef.current !== step && trackSiteEvent('booking_step_view', safeLocale, { step })) measuredStepRef.current = step;
    };
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      formVisibleRef.current = entries.some(entry => entry.isIntersecting);
      measure();
    });
    if (observer && panelRef.current) observer.observe(panelRef.current);
    else formVisibleRef.current = true;
    measure();
    window.addEventListener(ANALYTICS_READY_EVENT, measure);
    if (previousStepRef.current !== step) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.closest('.crown-booking-panel')?.scrollIntoView({ block: 'start', behavior: 'auto' });
      previousStepRef.current = step;
    }
    return () => {
      observer?.disconnect();
      window.removeEventListener(ANALYTICS_READY_EVENT, measure);
    };
  }, [safeLocale, step, resolvingEstimate]);

  const markStarted = () => {
    if (!startedRef.current) {
      rememberBookingSource(window.location.pathname);
      startedRef.current = trackSiteEvent('booking_start', safeLocale, { step });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    idempotencyKeyRef.current = null;
    setSubmitError(null);
    const { name, value } = e.currentTarget;
    if (invalidFields.length) setInvalidFields(previous => previous.filter(field => field !== name));
    if (name === 'treatment') {
      onTreatmentChange?.(value);
      setEstimate(null);
      setMissingEstimate(false);
      setLaserArea('');
      setHygienist('');
      setUpgradeRequested(false);
      setSmileSelection(null);
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.treatment) return;
    setSubmitError(null);
    markStarted();
    trackSiteEvent('booking_step_complete', safeLocale, { step });
    setStep(2);
  };

  const editTreatment = () => {
    setSubmitError(null);
    setInvalidFields([]);
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step !== 2 || !formData.treatment || busyRef.current) return;
    markStarted();
    const form = e.currentTarget;
    const controls = form.elements;
    const emailInput = controls.namedItem('email');
    const invalid = invalidBookingContacts(formData, emailInput instanceof HTMLInputElement && emailInput.validity.typeMismatch);
    setInvalidFields(invalid);
    if (invalid.length) {
      setSubmitError(null);
      const firstInvalid = controls.namedItem(invalid[0]);
      if (firstInvalid instanceof HTMLInputElement) {
        firstInvalid.focus({ preventScroll: true });
        firstInvalid.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
      trackSiteEvent('booking_validation_error', safeLocale, { step, error: 'validation' });
      return;
    }
    const cancellationPolicyVersion = readCancellationAcceptance(e);
    if (!cancellationPolicyVersion) {
      setSubmitError(null);
      trackSiteEvent('booking_validation_error', safeLocale, { step, error: 'validation' });
      return;
    }
    busyRef.current = true;
    trackSiteEvent('booking_step_complete', safeLocale, { step });
    trackSiteEvent('booking_submit', safeLocale, { step });
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const { name, nickname, email, phone } = formData;
      const idempotencyKey = idempotencyKeyRef.current ?? createIdempotencyKey('booking');
      idempotencyKeyRef.current = idempotencyKey;
      const bookingPayload = {
        name, nickname, email, phone,
        city: 'Esztergom',
        treatmentId: selectedTreatment,
        requestedHygienistId: practitioner?.id,
        cancellationPolicyVersion,
        callbackWindow,
        prostheticEstimate: attachedEstimate,
        reviewOptIn,
        laserArea: laserVisit?.id,
        treatment: treatmentDetail ? `${treatmentLabel}: ${treatmentDetail}` : treatmentLabel,
        analytics: bookingAnalyticsContext(),
        locale: safeLocale,
        idempotencyKey,
        marketingConsent,
        marketingConsentSource: 'booking_form',
        marketingConsentLocale: safeLocale,
      };
      const res = await fetch('/api/book-appointment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(bookingPayload),
      });
      const data = await res.json().catch(() => ({})) as BookingResponse;
      if (!res.ok || data.success !== true) {
        trackSiteEvent('booking_error', safeLocale, { step, error: res.status === 429 ? 'rate_limited' : res.status >= 500 ? 'service' : res.status === 400 || res.status === 422 ? 'validation' : 'unknown' });
        if (res.status === 400 || res.status === 422) setSubmitError(feedback.invalid);
        else if (res.status === 429) setSubmitError(feedback.rateLimited);
        else if (res.status >= 500) setSubmitError(feedback.unavailable);
        else setSubmitError(feedback.generic);
        return;
      }

      try {
        sessionStorage.setItem(BOOKING_SUCCESS_STORAGE_KEY, diagnosticClinic?.id ?? '1');
        sessionStorage.setItem(BOOKING_SUCCESS_CONTACT_KEY, JSON.stringify({
          consentToken: typeof data.consentToken === 'string' ? data.consentToken : undefined,
          marketingConsent: marketingConsent && data.marketingConsentSaved === true,
        }));
      } catch {
        // The booking is already saved; storage is only used to enhance the success page.
      }
      trackSiteEvent('booking_success', safeLocale, { step });
      setEstimate(null);
      setCallbackWindow(null);
      setReviewOptIn(false);
      form.reset();
      router.push(`${p}/idopont/sikeres`);
    } catch {
      trackSiteEvent('booking_error', safeLocale, { step, error: 'network' });
      setSubmitError(feedback.network);
    }
    finally { busyRef.current = false; setIsSubmitting(false); }
  };

  return (
    <div ref={panelRef} id="kalkulacio" className="crown-booking-panel min-w-0">
      <ol className="crown-booking-progress" aria-label={t('title')}>
        {copy.steps.map((label, i) => <li key={label} aria-current={step === i + 1 ? 'step' : undefined}><span>{i + 1}</span>{label}</li>)}
      </ol>
      <h2 ref={headingRef} tabIndex={-1} style={{ scrollMarginTop: '7rem' }}>{t(step === 1 ? 'treatmentHeading' : 'contactHeading')}</h2>
      <p className="crown-booking-note mb-6">{copy.required}</p>
      <form key={step} onSubmit={step === 2 ? handleSubmit : handleNext} onChange={markStarted}
        noValidate={step === 2}
        onInvalidCapture={() => {
          if (step !== 1) return;
          markStarted();
          trackSiteEvent('booking_validation_error', safeLocale, { step, error: 'validation' });
        }}
        aria-busy={isSubmitting}>
        <fieldset disabled={!interactive || resolvingEstimate || isSubmitting} className="min-w-0 space-y-5">
          {missingEstimate && <p role="status" className="crown-booking-note">{options.missing}</p>}
          {attachedEstimate && (
            <section aria-labelledby="booking-estimate" className="rounded-xl border border-[var(--crown-line)] bg-[var(--crown-surface)] px-4 py-3 text-sm [overflow-wrap:anywhere]">
              <h3 id="booking-estimate" className="font-semibold">{options.estimate}</h3>
              <p className="mt-1 whitespace-pre-line">{estimateSummary(attachedEstimate, safeLocale)}</p>
              <button type="button" className="min-h-11 font-semibold text-[var(--crown-accent)] underline" onClick={() => {
                idempotencyKeyRef.current = null;
                setSubmitError(null);
                setEstimate(null);
              }}>{options.remove}</button>
            </section>
          )}
          {step === 1 && <>
              <div>
                <label htmlFor="booking-treatment" className="crown-field-label">{t('treatment')} *</label>
                <select id="booking-treatment" name="treatment" value={formData.treatment} onChange={handleChange} required className="crown-input">
                  <option value="" disabled>{t('selectTreatment')}</option>
                  {bookingTreatmentIds.map(id => <option key={id} value={id}>{treatmentLabels[id]}</option>)}
                </select>
              </div>
              {canChooseHygienist && (
                <div>
                  <label htmlFor="booking-person" className="crown-field-label">{hygieneCopy.person}</label>
                  <select id="booking-person" className="crown-input" value={hygienist}
                    aria-describedby="booking-person-location"
                    onChange={event => {
                      idempotencyKeyRef.current = null;
                      setSubmitError(null);
                      setHygienist(event.currentTarget.value);
                    }}>
                    <option value="">{hygieneCopy.any}</option>
                    {HYGIENISTS.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
                  </select>
                  <p id="booking-person-location" className="crown-booking-note mt-2">{hygieneCopy.personalLocationNote}</p>
                </div>
              )}
              {specialist && !laser && <div className="rounded-xl bg-[var(--crown-surface)] p-4 text-sm" aria-live="polite">
                <p>{hygieneCopy.specialist} · <strong>{practitioner?.name}</strong></p>
                {isItopVisit(selectedTreatment) && <p className="mt-2">
                  <strong>{hygieneFee(safeLocale, itopFees[selectedTreatment])}</strong> · {selectedTreatment === 'itop' ? itopCopy[safeLocale].first : itopCopy[safeLocale].control}
                </p>}
                <p className="crown-booking-note mt-2">{hygieneCopy.personalLocationNote}</p>
              </div>}
              {['fogszabalyozas', 'fogszabalyozo-kezeles', 'implantatum', 'koronak-hidak', 'fogsor'].includes(selectedTreatment) && <p className="text-sm text-slate-700">
                {['fogszabalyozas', 'fogszabalyozo-kezeles'].includes(selectedTreatment) ? itopCopy[safeLocale].braces : itopCopy[safeLocale].restoration} · <Link className="font-semibold text-sky-800 underline" href={p + '/kezelesek/itop'}>{itopCopy[safeLocale].title}</Link>
              </p>}
              {upgrade && (
                <section aria-labelledby="booking-upgrade-title" className="rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:p-5">
                  <h3 id="booking-upgrade-title" className="text-lg font-semibold leading-snug text-slate-950">
                    {t(`hygieneUpgrade.${upgrade.target}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{t(`hygieneUpgrade.${upgrade.target}.detail`)}</p>
                  <p id="booking-upgrade-price" className="mt-3 flex flex-wrap items-baseline gap-x-2 text-sm">
                    <strong className="text-slate-950">{upgradePrice}</strong>
                    <span className="text-slate-700">{t('hygieneUpgrade.difference', { amount: hygieneFee(safeLocale, upgrade.difference) })}</span>
                  </p>
                  {upgradePractitioner && upgradePractitioner.id !== practitioner?.id && (
                    <p id="booking-upgrade-person" className="mt-2 text-sm text-slate-800">
                      {hygieneCopy.role} · <strong>{upgradePractitioner.name}</strong>
                    </p>
                  )}
                  <label className="mt-3 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm font-semibold text-slate-950">
                    <input type="checkbox" checked={upgradeRequested}
                      aria-describedby={upgradePractitioner && upgradePractitioner.id !== practitioner?.id ? 'booking-upgrade-price booking-upgrade-person' : 'booking-upgrade-price'}
                      className="h-5 w-5 shrink-0 accent-sky-700"
                      onChange={event => {
                        idempotencyKeyRef.current = null;
                        setSubmitError(null);
                        setHygienist('');
                        setUpgradeRequested(event.currentTarget.checked);
                      }} />
                    {t(`hygieneUpgrade.${upgrade.target}.choice`)}
                  </label>
                </section>
              )}
              {(['direkt-hej', 'indirekt-hej'] as const).map(slug => formData.treatment === slug && (
                <div key={slug} className="space-y-3 rounded-xl border border-sky-100 bg-sky-50 p-4">
                  <VeneerOfferCard slug={slug} initialOffer={slug === 'direkt-hej' ? directOffer : getVeneerOffer(slug)} locale={safeLocale} compact />
                  <p className="crown-booking-note">{veneerBookingNotes[safeLocale].confirmation}</p>
                </div>
              ))}
              {formData.treatment === 'hollywood-mosoly' && (
                <p className="crown-booking-note">{veneerBookingNotes[safeLocale].consultation} {veneerBookingNotes[safeLocale].confirmation}</p>
              )}
              {isOther && <div>
                <label htmlFor="booking-note" className="crown-field-label">{copy.optional}</label>
                <textarea id="booking-note" value={otherNote} rows={4} maxLength={Math.max(0, 280 - treatmentLabel.length - 2)} className="crown-input" placeholder={otherNotePlaceholder}
                  onChange={event => { idempotencyKeyRef.current = null; setSubmitError(null); setOtherNote(event.target.value); }} />
              </div>}
          </>}
          {laser && <div className="space-y-2 rounded-xl border border-[var(--crown-line)] bg-[var(--crown-surface)] px-4 py-3 text-[var(--crown-ink)]">
            {step === 2 && <div className="flex flex-wrap items-center justify-between gap-x-3 [overflow-wrap:anywhere]">
              <strong>{treatmentLabel}</strong>
              <button type="button" className="min-h-11 text-sm font-semibold text-[var(--crown-accent)] underline" onClick={editTreatment}>{t('laser.change')}</button>
            </div>}
            {practitioner && <p className="text-sm" aria-live="polite">{hygieneCopy.specialist} · <strong>{practitioner.name}</strong></p>}
            {laser !== 'afta' && <>
              <label htmlFor="booking-laser-area" className="crown-field-label">{t(`laser.${laser}`)}</label>
              <select id="booking-laser-area" className="crown-input" value={laserVisit?.id ?? ''}
                onChange={event => {
                  idempotencyKeyRef.current = null;
                  setSubmitError(null);
                  const area = event.currentTarget.value;
                  if (area === 'afta') {
                    // Also let patients arriving via the general laser link jump straight to ulcer care.
                    onTreatmentChange?.('afta');
                    setFormData(previous => ({ ...previous, treatment: 'afta' }));
                  }
                  setLaserArea(area);
                }}>
                <option value="">{t('laser.undecided')}</option>
                {laser === 'lagylezer' && <option value="afta">{treatmentLabels.afta}</option>}
                {laserOptions.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
              </select>
            </>}
            <div aria-live="polite">
              {laserVisit && <>
                {laser !== 'afta' && <p className="mb-1 text-sm">{laserVisit.name}</p>}
                <p><strong>{laserVisit.formattedFee}</strong></p>
                {laser === 'afta' && <p className="mt-1 text-sm">{t('laser.afta')}</p>}
              </>}
            </div>
          </div>}
          {diagnosticClinic && <div className="rounded-xl bg-sky-50 px-4 py-3 text-slate-800">
            <p aria-live="polite">
              <strong>{treatmentLabel}{scan && ' · ' + hygieneFee(safeLocale, scan.fee)}</strong>
              <span className="mt-1 block">{diagnosticClinic.location}</span>
            </p>
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <a className="inline-flex min-h-11 items-center font-semibold text-sky-800 underline" href={'tel:' + diagnosticClinic.phone} data-clinic={diagnosticClinic.id}>{diagnosticClinic.phoneLabel}</a>
              {scan && step === 2 && <button type="button" className="min-h-11 font-semibold text-sky-800 underline" onClick={editTreatment}>{scanFormCopy[safeLocale].change}</button>}
            </div>
          </div>}
          {step === 2 && <>
              {!diagnosticClinic && !laser && (
                <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-xl border border-[var(--crown-line)] bg-[var(--crown-surface)] px-4 py-2 text-sm [overflow-wrap:anywhere]">
                  <p aria-live="polite">
                    <strong>{treatmentLabel}</strong>
                    {practitioner && <span className="mt-1 block">{specialist ? hygieneCopy.specialist : hygieneCopy.selected} · {practitioner.name}</span>}
                    {countLabel && <span className="mt-1 block">{countLabel}</span>}
                    {upgradeRequested && upgrade && <span className="mt-1 block">{upgradePrice}</span>}
                  </p>
                  <button type="button" className="min-h-11 font-semibold text-[var(--crown-accent)] underline" onClick={editTreatment}>{t('laser.change')}</button>
                </div>
              )}
              {bookingContactFields.map(({ name, label, type, autoComplete, maxLength }) => {
                const id = 'booking-' + name;
                const invalid = invalidFields.includes(name);
                return (
                  <div key={name}>
                    <label htmlFor={id} className="crown-field-label">{t(label)} *</label>
                    <input id={id} required maxLength={maxLength} autoComplete={autoComplete} name={name} type={type}
                      inputMode={type === 'tel' ? 'tel' : undefined} value={formData[name]} onChange={handleChange}
                      aria-invalid={invalid || undefined} aria-describedby={invalid ? id + '-error' : undefined}
                      className="crown-input aria-[invalid=true]:border-red-700" />
                    {invalid && <p role="alert" id={id + '-error'} className="mt-2 text-sm text-red-800">{bookingContactErrors[safeLocale][name]}</p>}
                  </div>
                );
              })}
              <div>
                <label htmlFor="booking-callback" className="crown-field-label">{options.callback}</label>
                <select id="booking-callback" className="crown-input" value={callbackWindow ?? ''} aria-describedby="booking-callback-note"
                  onChange={event => {
                    idempotencyKeyRef.current = null;
                    setSubmitError(null);
                    setCallbackWindow(parseCallbackWindow(event.currentTarget.value) ?? null);
                  }}>
                  <option value="">{windows.any}</option>
                  {callbackWindows.map(id => <option key={id} value={id}>{windows[id]}</option>)}
                </select>
                <p id="booking-callback-note" className="crown-booking-note mt-2">{options.note}</p>
              </div>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed text-gray-800">
                <input id="booking-review-opt-in" type="checkbox" checked={reviewOptIn} className="mt-0.5 h-5 w-5 shrink-0 accent-sky-700"
                  onChange={event => { idempotencyKeyRef.current = null; setSubmitError(null); setReviewOptIn(event.target.checked); }} />
                <span>{options.review}</span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <input id="booking-marketing-opt-in" type="checkbox" checked={marketingConsent} className="mt-1 h-5 w-5 shrink-0 accent-sky-700"
                  onChange={event => { idempotencyKeyRef.current = null; setSubmitError(null); setMarketingConsent(event.target.checked); }} />
                <span>
                  <span className="block text-sm font-semibold text-gray-900">{t('marketingOptInTitle')}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-gray-600">{t('marketingOptInText')}</span>
                </span>
              </label>
              {!diagnosticClinic && <p className="crown-booking-note">{copy.location}</p>}
          </>}
          {submitError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p>{submitError}</p>
            <ClinicPhoneLinks tone="light" clinic={diagnosticClinic?.id} showDistrict={Boolean(diagnosticClinic)} />
          </div>}
          {step === 2 && cancellation.notice}
          <div className="flex flex-col-reverse sm:flex-row gap-3">
            {step > 1 && !scan && !laser && <button type="button" onClick={editTreatment} className="crown-button crown-button-secondary"><ArrowLeft size={18} />{isSmileTreatment(selectedTreatment) ? t('treatment') : t('prevStep')}</button>}
            <button type="submit" {...(step === 2 ? cancellation.buttonProps : {})} className="crown-button min-w-0 flex-1" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 size={18} className="animate-spin" aria-hidden="true" />{t('submitting')}</> : <>{step === 2 ? cancellation.label : t('nextStep')}<ArrowRight size={18} aria-hidden="true" /></>}
            </button>
          </div>
        </fieldset>
      </form>
      <p className="crown-booking-note mt-6"><Link href={`${p}/adatkezeles`} className="underline underline-offset-4">{copy.privacy}</Link></p>
    </div>
  );
}

export default function BookingClient({ directOffer, initialTreatmentSlug, initialLaserArea, startAtContact }: BookingFormProps) {
  const t = useTranslations('booking');
  const locale = useLocale();
  const copy = getSiteCopy(locale);
  const [selectedTreatment, setSelectedTreatment] = useState<string>(initialTreatmentSlug ?? '');
  const diagnostic = isDiagnosticTreatmentId(selectedTreatment);
  return (
    <div className="crown-page">
      <main className="crown-booking">
        <div className="crown-container">
          <header className="crown-booking-header">
            <p className="crown-eyebrow">{copy.bookingEyebrow}</p>
            <h1>{t('title')}</h1>
            <p className="crown-lead">{diagnostic ? scanFormCopy[normalizeLocale(locale)].intro : isLaserTreatmentId(selectedTreatment) ? t('laser.intro') : copy.bookingIntro}</p>
          </header>
          <div className="crown-booking-layout">
            <BookingForm directOffer={directOffer} initialTreatmentSlug={initialTreatmentSlug} initialLaserArea={initialLaserArea} startAtContact={startAtContact} onTreatmentChange={setSelectedTreatment} />
            <aside className="crown-booking-help">
              <h2>{copy.nextTitle}</h2>
              <ol>{copy.next.map(item => <li key={item}>{item}</li>)}</ol>
              <p className="crown-booking-note">{copy.note}</p>
              <div className="crown-booking-contact">
                <p className="crown-booking-note">{copy.help}</p>
                <ClinicPhoneLinks tone="light" clinic={diagnostic ? diagnosticClinicId : undefined} showDistrict={diagnostic} />
              </div>
            </aside>
          </div>
        </div>
      </main>
      <GoogleReviewsCta />
    </div>
  );
}
