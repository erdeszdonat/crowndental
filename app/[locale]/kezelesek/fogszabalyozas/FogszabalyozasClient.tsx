'use client';
import LaserAftercareLink from '@/components/LaserAftercareLink';
import { itopCopy } from '@/lib/itop';
import { normalizeLocale } from '@/lib/seo';
import { patientGuideLinks } from '@/lib/patientGuideLinks';
import TreatmentHero from '@/components/TreatmentHero';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ChevronDown, Sparkles, Shield, Clock, Banknote, Heart, ArrowRight, Plus, Minus, Smile } from 'lucide-react';


function ServiceHero({ imageUrl }: { imageUrl: string }) {
  return <TreatmentHero imageUrl={imageUrl} contentKey="fogszabalyozas" />;
}

function PricesAndPlanning() {
  const locale = useLocale();
  const prefix = locale === 'hu' ? '' : `/${locale}`;
  const t = useTranslations('treatmentPages.fogszabalyozas');
  const treatments = useTranslations('treatments');
  const categories = treatments.raw('priceCategories') as Array<{
    items: Array<{ name: string; price: string; slug?: string }>;
  }>;
  const prices = categories.flatMap(category => category.items).filter(item => item.slug === 'fogszabalyozas');
  return (
    <section className="bg-sky-50 py-12 sm:py-16">
      <div className="crown-container max-w-4xl">
        <h2 className="text-3xl font-bold">{t('pricesTitle')}</h2>
        <dl className="mt-6 divide-y divide-sky-200">
          {prices.map(item => (
            <div key={item.name} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
              <dt>{item.name}</dt>
              <dd className="font-semibold">{item.price}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-slate-700">{t('priceNote')}</p>
        <aside className="mt-7 rounded-2xl border border-sky-200 bg-white p-5">
          <h3 className="text-xl font-semibold">{itopCopy[normalizeLocale(locale)].braces}</h3>
          <p className="my-3 text-slate-700">{itopCopy[normalizeLocale(locale)].bracesText}</p>
          <Link className="font-semibold text-sky-800 underline" href={prefix + '/kezelesek/itop'}>{itopCopy[normalizeLocale(locale)].title}</Link>
          {locale === 'hu' && <p className="mt-3"><Link className="text-sky-800 underline" href={'/blog/' + patientGuideLinks.itop.slug}>{patientGuideLinks.itop.label}</Link></p>}
        </aside>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sky-800 underline underline-offset-4">
          <Link href={`${prefix}/blog/${t('guideSlug')}`}>{t('guideLink')}</Link>
          {locale === 'hu' && <Link href={'/blog/' + patientGuideLinks.orthodontics.slug}>{patientGuideLinks.orthodontics.label}</Link>}
          <Link href={`${prefix}/kollegaink`}>{t('teamLink')}</Link>
          <Link href={`${prefix}/primas-sziget`}>Crown Dental Prímás Sziget</Link>
          <Link href={`${prefix}/esztergom`}>Crown Dental Belváros</Link>
        </div>
      </div>
    </section>
  );
}

function ProblemSolution() {
  const t = useTranslations('treatmentPages.fogszabalyozas');
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          <div className="p-8 md:p-10 bg-gray-50 rounded-3xl border border-gray-100">
            <div className="w-14 h-14 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-6"><Minus className="w-8 h-8" /></div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('problemTitle')}</h2>
            <p className="text-gray-600 leading-relaxed text-lg">{t('problemDesc')}</p>
          </div>
          <div className="p-8 md:p-10 bg-sky-50 rounded-3xl border border-sky-100 shadow-[0_8px_30px_rgb(139,92,246,0.1)]">
            <div className="w-14 h-14 bg-sky-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-md"><Plus className="w-8 h-8" /></div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('solutionTitle')}</h2>
            <p className="text-gray-700 leading-relaxed text-lg">{t('solutionDesc')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Benefits() {
  const t = useTranslations('treatmentPages.fogszabalyozas');
  const ts = useTranslations('treatmentPages.shared');
  const icons = [<Shield className="w-6 h-6" />, <Smile className="w-6 h-6" />, <Banknote className="w-6 h-6" />, <Clock className="w-6 h-6" />, <Heart className="w-6 h-6" />, <Sparkles className="w-6 h-6" />];
  const benefitItems = t.raw('benefitItems') as Array<{ title: string; desc: string }>;
  return (
    <section className="py-24 bg-gray-50 border-t border-gray-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-sky-600 font-bold uppercase tracking-widest mb-3">{ts('whyCrownBadge')}</h2>
          <h3 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">{t('benefitsTitle')}</h3>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {benefitItems.map((b, i) => (
            <div key={i} className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center mb-6">{icons[i]}</div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">{b.title}</h4>
              <p className="text-slate-600 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  const t = useTranslations('treatmentPages.fogszabalyozas');
  const ts = useTranslations('treatmentPages.shared');
  const steps = t.raw('processSteps') as Array<{ title: string; desc: string; time: string }>;
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="text-sky-600 font-bold uppercase tracking-widest mb-3">{ts('processBadge')}</h2>
          <h3 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">{t('processTitle')}</h3>
        </div>
        <div className="space-y-8">
          {steps.map((s, i) => (
            <div key={i} className="flex flex-col md:flex-row gap-6 bg-gray-50 p-6 md:p-8 rounded-3xl border border-gray-100 items-start md:items-center">
              <div className="flex-shrink-0 w-16 h-16 bg-white border-2 border-sky-100 text-sky-600 font-black text-2xl rounded-2xl flex items-center justify-center shadow-sm">{i + 1}.</div>
              <div className="flex-1">
                <h4 className="text-2xl font-bold text-gray-900 mb-2">{s.title}</h4>
                <p className="text-gray-600 text-lg leading-relaxed">{s.desc}</p>
              </div>
              <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-gray-200 text-gray-600 font-medium shadow-sm">
                <Clock className="w-4 h-4 text-sky-500" /> {s.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppointmentCTASection() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const t = useTranslations('treatmentPages.fogszabalyozas');
  const ts = useTranslations('treatmentPages.shared');
  return (
    <section className="py-24 bg-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-sky-50/50" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-200/40 rounded-full blur-[100px]" />
      <div className="relative z-10 container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-4xl mx-auto">
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="bg-gradient-to-br from-sky-600 to-fuchsia-600 rounded-[2.5rem] p-10 md:p-16 text-center shadow-2xl shadow-sky-600/20 border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl text-white mb-8 border border-white/20">
              <Calendar className="w-10 h-10" />
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">{t('ctaTitle')}</h2>
            <p className="text-lg md:text-xl text-sky-100 mb-10 max-w-2xl mx-auto font-normal">{t('ctaDesc')}</p>
            <Link href={`${p}/idopont?kezeles=fogszabalyozas`} className="crown-button crown-button-secondary">
              <span className="text-lg">{ts('consultationBtn')}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const t = useTranslations('treatmentPages.fogszabalyozas');
  const ts = useTranslations('treatmentPages.shared');
  const faqs = t.raw('faqs') as Array<{ q: string; a: string }>;
  return (
    <section className="py-24 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-16"><h2 className="text-sky-600 font-bold text-4xl mb-4">{ts('faqTitle')}</h2></div>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <button className="w-full px-6 py-5 text-left flex items-center justify-between" onClick={() => setOpenIndex(openIndex === index ? null : index)} aria-expanded={openIndex === index}>
                <span className="font-bold text-gray-900 text-lg pr-4">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-sky-600 transition-transform ${openIndex === index ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <div className="px-6 pb-6 text-gray-600 text-lg border-t border-gray-50 pt-4">{faq.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function FogszabalyozasClient({ imageUrl }: { imageUrl: string }) {
  return (
    <div className="crown-page bg-white min-h-screen selection:bg-sky-200 selection:text-sky-900">
      <main>
        <ServiceHero imageUrl={imageUrl} />
        <PricesAndPlanning />
        <ProblemSolution />
        <Benefits />
        <ProcessSection />
        <LaserAftercareLink topic="irritation" />
        <AppointmentCTASection />
        <FAQSection />
      </main>
    </div>
  );
}
