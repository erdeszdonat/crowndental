'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { selectSmileConsultation } from '@/lib/smileConsultation';
import { trackSiteEvent } from '@/lib/siteAnalytics';
import { formatLocalizedVeneerPrice, getVeneerLabels, type VeneerLocale } from '@/lib/veneerI18n';
import { smileEditorial } from '@/lib/smileEditorial';
import { veneerEstimate } from '@/lib/veneers.mjs';
import { useVeneerOffer, type VeneerOfferState, type VeneerSlug } from './VeneerOffer';
import styles from './smile.module.css';

const examples = [[6, 0], [8, 0], [6, 6], [8, 8], [10, 10]] as const;
const counts = Array.from({ length: 11 }, (_, index) => index);

export default function SmileCalculator({ locale, initialType, direct, indirect, bookLabel }: {
  locale: VeneerLocale; initialType: VeneerSlug; bookLabel: string; direct: VeneerOfferState; indirect: VeneerOfferState;
}) {
  const copy = smileEditorial[locale];
  const labels = getVeneerLabels(locale);
  const [type, setType] = useState(initialType);
  const [upper, setUpper] = useState(6);
  const [lower, setLower] = useState(0);
  const tracked = useRef(false);
  const currentDirect = useVeneerOffer('direkt-hej', direct);
  const offer = type === 'direkt-hej' ? currentDirect : indirect;
  const estimate = veneerEstimate(offer, upper, lower);
  const money = (amount: number) => formatLocalizedVeneerPrice(amount, locale);
  const percent = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(estimate.percentage);
  function trackUse() {
    if (!tracked.current) tracked.current = trackSiteEvent('calculator_use', locale);
  }

  return (
    <section className={styles.calcSection} id="arak" aria-labelledby="calculator-title" data-cta-location="landing_offer">
      <div className={styles.inner}>
        <h2 id="calculator-title" className={styles.sectionTitle}>{copy.calcTitle}</h2>
        <p className={styles.intro}>{copy.calcIntro}</p>
        <div className={styles.calcGrid}>
          <div className={styles.calcControls}>
            <fieldset><legend>{copy.kind}</legend>
              <div className={styles.switch}>{(['direkt-hej', 'indirekt-hej'] as const).map(slug =>
                <label key={slug}><input type="radio" name="estimate-material" value={slug} checked={type === slug}
                  onChange={() => { setType(slug); trackUse(); }} /><span>{slug === 'direkt-hej' ? labels.directShortName : labels.indirectShortName}</span></label>)}</div>
            </fieldset>
            <div className={styles.counts}>
              <label>{copy.upper}<select value={upper} onChange={event => { setUpper(Number(event.target.value)); trackUse(); }}>
                {counts.map(count => <option key={count}>{count}</option>)}
              </select></label>
              <label>{copy.lower}<select value={lower} onChange={event => { setLower(Number(event.target.value)); trackUse(); }}>
                {counts.map(count => <option key={count}>{count}</option>)}
              </select></label>
            </div>
            <fieldset><legend>{copy.presets}</legend><div className={styles.presets}>
              {examples.map(([top, bottom]) => <button key={top + bottom} type="button"
                aria-pressed={upper === top && lower === bottom}
                onClick={() => { setUpper(top); setLower(bottom); trackUse(); }}>
                <span>{top + bottom} {copy.count}</span><small>{money(veneerEstimate(offer, top, bottom).total)}</small></button>)}
            </div></fieldset>
          </div>
          <div className={styles.totalPanel}>
            <div aria-live="polite" aria-atomic="true">
              <p>{copy.total}</p>
              <strong className={styles.total}>{money(estimate.total)}</strong>
              <p>{estimate.count} × {money(offer.price)} / {labels.perTooth}</p>
              {estimate.saving > 0 && <dl className={styles.summary}>
                <div><dt>{copy.regular}</dt><dd><s>{money(estimate.regular)}</s></dd></div>
                <div><dt>{copy.saving}</dt><dd>{money(estimate.saving)} ({percent}%)</dd></div>
              </dl>}
            </div>
            <a className={styles.lightButton} href="#konzultacio" data-booking-cta="true"
              onClick={() => selectSmileConsultation(estimate.count ? { treatment: type, upper, lower } : { treatment: type })}>
              {bookLabel}<ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <p className={styles.note}>{copy.priceNote}</p>
      </div>
    </section>
  );
}
