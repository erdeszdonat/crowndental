'use client';

import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CAREER_POSITIONS, getCareerPositionLabel } from '@/lib/career';
import { motion } from 'framer-motion';
import { sanityImageLoader } from '@/lib/sanityImage';
import { getContactCopy, OFFICE_EMAIL } from '@/lib/contact';
import {
  Users,
  TrendingUp,
  Heart,
  CheckCircle2,
  ArrowRight,
  MapPin,
  MessageSquare
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';

const benefitIcons = [
  <MapPin key="locations" className="w-6 h-6" />,
  <Users key="lab" className="w-6 h-6" />,
  <TrendingUp key="development" className="w-6 h-6" />,
  <Heart key="team" className="w-6 h-6" />,
];

type SupportedLocale = 'hu' | 'en' | 'sk' | 'de';

const careerFeedback: Record<SupportedLocale, {
  generic: string;
  invalid: string;
  network: string;
  rateLimited: string;
  pending: string;
  unavailable: string;
}> = {
  hu: {
    generic: 'A jelentkezést most nem sikerült elküldeni. Kérjük, próbálja újra.',
    invalid: 'Kérjük, ellenőrizze a megadott adatokat, majd próbálja újra.',
    network: 'Nincs hálózati kapcsolat. Ellenőrizze az internetkapcsolatot, majd próbálja újra.',
    rateLimited: 'Túl sok kérés érkezett rövid időn belül. Kérjük, várjon néhány percet.',
    pending: 'A jelentkezés feldolgozása még folyamatban van. Kérjük, várjon egy pillanatot, majd próbálja újra.',
    unavailable: 'A jelentkezési rendszer átmenetileg nem érhető el. Kérjük, próbálja újra később.',
  },
  en: {
    generic: 'We could not send your application. Please try again.',
    invalid: 'Please check the information you entered and try again.',
    network: 'You appear to be offline. Check your connection and try again.',
    rateLimited: 'Too many requests were sent in a short time. Please wait a few minutes.',
    pending: 'Your application is still being processed. Please wait a moment and try again.',
    unavailable: 'The application service is temporarily unavailable. Please try again later.',
  },
  sk: {
    generic: 'Žiadosť sa nepodarilo odoslať. Skúste to prosím znova.',
    invalid: 'Skontrolujte zadané údaje a skúste to znova.',
    network: 'Nie ste pripojení k internetu. Skontrolujte pripojenie a skúste to znova.',
    rateLimited: 'Za krátky čas bolo odoslaných priveľa žiadostí. Počkajte prosím niekoľko minút.',
    pending: 'Vaša žiadosť sa ešte spracúva. Chvíľu počkajte a skúste to znova.',
    unavailable: 'Systém žiadostí je dočasne nedostupný. Skúste to prosím neskôr.',
  },
  de: {
    generic: 'Ihre Bewerbung konnte nicht gesendet werden. Bitte versuchen Sie es erneut.',
    invalid: 'Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.',
    network: 'Sie scheinen offline zu sein. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    rateLimited: 'In kurzer Zeit wurden zu viele Anfragen gesendet. Bitte warten Sie einige Minuten.',
    pending: 'Ihre Bewerbung wird noch verarbeitet. Bitte warten Sie einen Moment und versuchen Sie es erneut.',
    unavailable: 'Das Bewerbungssystem ist vorübergehend nicht erreichbar. Bitte versuchen Sie es später erneut.',
  },
};

function normalizeLocale(locale: string): SupportedLocale {
  return locale === 'en' || locale === 'sk' || locale === 'de' ? locale : 'hu';
}

function createIdempotencyKey() {
  const value = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `career-${value}`;
}

function CareerHero({ imageUrl }: { imageUrl: string | null }) {
  const t = useTranslations('career');

  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-gray-50">
      <div className="absolute top-0 inset-x-0 h-full bg-gradient-to-b from-sky-50/50 to-gray-50" />
      <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-sky-100/50 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
      <div className="relative z-10 container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-gray-900 mb-6 leading-tight tracking-tight">
              {t('heroTitle')} <br/> <span className="text-sky-600">{t('heroTitleHighlight')}</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-500 leading-relaxed font-light mb-8 max-w-xl">
              {t('heroSubtitle')}
            </p>
            <a href="#jelentkezes" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-sky-600 text-white font-bold rounded-full hover:bg-sky-700 transition-all shadow-lg">
              {t('heroBtn')} <ArrowRight className="w-5 h-5" />
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }} className="relative">
            <div className="absolute -inset-4 bg-sky-100 rounded-[3rem] -z-10 transform rotate-3"></div>
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl aspect-[4/3] bg-gray-100">
              <Image
                loader={imageUrl ? sanityImageLoader : undefined}
                src={imageUrl || '/images/smile-editorial/atelier.webp'}
                alt={imageUrl ? '' : t('labImageAlt')}
                fill
                preload
                sizes="(max-width: 1023px) calc(100vw - 2rem), 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 to-transparent" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function MissionAndBenefits() {
  const t = useTranslations('career');
  const benefits = t.raw('benefits') as Array<{ title: string; desc: string }>;
  return (
    <section className="py-24 bg-white text-left">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-sky-600 font-bold uppercase tracking-widest mb-3">{t('benefitsTitle')}</h2>
          <h3 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">{t('benefitsSubtitle')}</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {benefits.map((b, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-8 bg-gray-50 rounded-3xl border border-gray-100 flex gap-6 items-start">
              <div className="w-14 h-14 bg-sky-100 text-sky-600 rounded-2xl flex items-center justify-center flex-shrink-0">{benefitIcons[i]}</div>
              <div>
                <h4 className="text-xl font-bold text-gray-900 mb-3">{b.title}</h4>
                <p className="text-gray-600 leading-relaxed">{b.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EmployeeReviews() {
  const t = useTranslations('career');
  const reviews = t.raw('employeeReviews') as Array<{ role: string; text: string }>;
  const extendedReviews = [...reviews, ...reviews, ...reviews];
  return (
    <section className="py-24 bg-sky-900 relative overflow-hidden">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee-career { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee-career { display: flex; width: max-content; animation: marquee-career 40s linear infinite; }
      `}} />
      <div className="container mx-auto px-4 text-center mb-12 relative z-10 text-left">
        <h2 className="text-sky-300 font-bold uppercase tracking-widest mb-3">{t('reviewsLabel')}</h2>
      </div>
      <div className="animate-marquee-career gap-6 px-6">
        {extendedReviews.map((review, i) => (
          <div key={i} className="w-[320px] md:w-[400px] p-8 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 flex-shrink-0 text-left">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-sky-400" />
              <span className="font-bold text-sky-300">{review.role}</span>
            </div>
            <p className="text-gray-200 leading-relaxed font-medium"><q>{review.text}</q></p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CareerForm() {
  const t = useTranslations('career');
  const locale = useLocale();
  const safeLocale = normalizeLocale(locale);
  const feedback = careerFeedback[safeLocale];
  const contactCopy = getContactCopy(safeLocale);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    location: '', position: '', experienceYears: '', name: '', email: '', phone: '', message: '',
    educationInstitution: '', highestEducation: '',
  });
  const idempotencyKeyRef = useRef<string | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isSuccess) successHeadingRef.current?.focus();
  }, [isSuccess]);

  const updateField = (field: keyof typeof formData, value: string) => {
    idempotencyKeyRef.current = null;
    setSubmitError(null);
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const idempotencyKey = idempotencyKeyRef.current ?? createIdempotencyKey();
      idempotencyKeyRef.current = idempotencyKey;
      const response = await fetch('/api/career_applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          ...formData,
          highestEducation: formData.position === 'Pácienskoordinátor' ? formData.highestEducation : undefined,
          locale: safeLocale,
          idempotencyKey,
        }),
      });
      const data = await response.json().catch(() => ({})) as { success?: boolean };
      if (!response.ok || data.success !== true) {
        if (response.status === 409) {
          setSubmitError(feedback.pending);
          return;
        }
        if (response.status === 400 || response.status === 422) setSubmitError(feedback.invalid);
        else if (response.status === 429) setSubmitError(feedback.rateLimited);
        else if (response.status >= 500) setSubmitError(feedback.unavailable);
        else setSubmitError(feedback.generic);
        return;
      }
      setIsSuccess(true);
    } catch {
      setSubmitError(feedback.network);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) return (
    <section id="jelentkezes" className="bg-white py-24 text-center">
      <CheckCircle2 aria-hidden="true" className="mx-auto mb-4 h-16 w-16 text-green-500" />
      <h2 ref={successHeadingRef} tabIndex={-1} className="scroll-mt-32 text-2xl font-bold">{t('formSuccess')}</h2>
    </section>
  );

  return (
    <section id="jelentkezes" className="scroll-mt-20 bg-white py-16 text-left md:py-24">
      <div className="container mx-auto px-4 max-w-3xl">
        <form onSubmit={handleSubmit} className="bg-gray-50 rounded-[2rem] shadow-xl p-6 md:p-10 space-y-8">
          <h2 className="text-2xl font-bold text-gray-950 md:text-3xl">{t('formTitle')}</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <label className="grid gap-2 text-sm font-semibold text-gray-800" htmlFor="career-position">
              {t('formPosition')}
              <select id="career-position" required name="position" value={formData.position} className="min-w-0 rounded-xl border bg-white p-3.5 text-base font-normal" onChange={(e) => updateField('position', e.target.value)}>
                <option value="">{t('formPositionPlaceholder')}</option>
                {CAREER_POSITIONS.map((position) => (
                  <option key={position} value={position}>{getCareerPositionLabel(position, safeLocale)}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-gray-800" htmlFor="career-location">
              {t('formLocation')}
              <select id="career-location" required name="location" value={formData.location} className="min-w-0 rounded-xl border bg-white p-3.5 text-base font-normal" onChange={(e) => updateField('location', e.target.value)}>
                <option value="">{t('formLocationPlaceholder')}</option>
                <option value="Esztergom">Esztergom</option>
                <option value="Budapest">{t('plannedBudapest')}</option>
              </select>
            </label>
            <label htmlFor="career-name" className="sr-only">{t('formName')}</label>
            <input id="career-name" required autoComplete="name" placeholder={t('formName')} name="name" value={formData.name} onChange={(e) => updateField('name', e.target.value)} className="p-3.5 rounded-xl border w-full" />
            <label htmlFor="career-phone" className="sr-only">{t('formPhone')}</label>
            <input id="career-phone" required autoComplete="tel" inputMode="tel" type="tel" placeholder={t('formPhone')} name="phone" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} className="p-3.5 rounded-xl border w-full" />
            <label htmlFor="career-email" className="sr-only">{t('formEmail')}</label>
            <input id="career-email" required autoComplete="email" placeholder={t('formEmail')} type="email" name="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} className="p-3.5 rounded-xl border w-full sm:col-span-2" />
            <label htmlFor="career-experience" className="grid gap-2 text-sm font-semibold text-gray-800 sm:col-span-2">
              {t('formExperience')}
              <input id="career-experience" name="experienceYears" type="number" inputMode="numeric" min={0} max={99} step={1} value={formData.experienceYears} onChange={(e) => updateField('experienceYears', e.target.value)} className="w-full rounded-xl border p-3.5 text-base font-normal sm:max-w-40" />
            </label>
            <label htmlFor="career-school" className="grid gap-2 text-sm font-semibold text-gray-800 sm:col-span-2">
              {formData.position === 'Fogtechnikus tanuló' ? t('formCurrentSchool') : t('formSchool')}
              <input id="career-school" name="educationInstitution" maxLength={160} value={formData.educationInstitution} onChange={(e) => updateField('educationInstitution', e.target.value)} className="w-full rounded-xl border p-3.5 text-base font-normal" />
            </label>
            {formData.position === 'Pácienskoordinátor' && (
              <label htmlFor="career-highest-education" className="grid gap-2 text-sm font-semibold text-gray-800 sm:col-span-2">
                {t('formHighestEducation')}
                <input id="career-highest-education" name="highestEducation" maxLength={160} placeholder={t('formHighestEducationExample')} value={formData.highestEducation} onChange={(e) => updateField('highestEducation', e.target.value)} className="w-full rounded-xl border p-3.5 text-base font-normal" />
              </label>
            )}
          </div>
          <Link href={`${safeLocale === 'hu' ? '' : `/${safeLocale}`}/adatkezeles`} className="inline-block text-sm font-semibold text-sky-800 underline underline-offset-4">
            {t('formPrivacy')}
          </Link>
          {submitError && (
            <p role="alert" aria-live="assertive" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
              {submitError}
            </p>
          )}
          <button type="submit" disabled={isSubmitting} className="w-full py-4 bg-sky-600 text-white rounded-xl font-bold">
            {isSubmitting ? t('formSubmitting') : t('formSubmit')}
          </button>
        </form>
        <div className="mt-10 rounded-[2rem] border border-sky-100 bg-sky-50 p-6 md:p-10">
          <h2 className="text-xl font-bold text-gray-950">{contactCopy.careerTitle}</h2>
          <p className="mt-3 leading-relaxed text-gray-600">{contactCopy.careerDescription}</p>
          <a href={`mailto:${OFFICE_EMAIL}`} className="mt-4 inline-block break-words text-xl font-bold text-sky-700 underline underline-offset-4 hover:text-sky-900">{OFFICE_EMAIL}</a>
          <p className="mt-2 text-sm text-gray-600">{contactCopy.careerAction}</p>
        </div>
      </div>
    </section>
  );
}

export default function CareerClient({ heroImageUrl }: { heroImageUrl: string | null }) {
  return (
    <main className="bg-white min-h-screen">
      <CareerHero imageUrl={heroImageUrl} />
      <CareerForm />
      <MissionAndBenefits />
      <EmployeeReviews />
    </main>
  );
}
