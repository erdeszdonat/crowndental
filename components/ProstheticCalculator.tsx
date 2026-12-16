'use client';

import { useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, ChevronDown, Crown } from 'lucide-react';
import { trackSiteEvent } from '@/lib/siteAnalytics';
import { prepareEstimateTransfer } from '@/lib/estimateTransfer';
import { approximateEuro, type EuroRate } from '@/lib/euroEstimate';
import { priceSection } from '@/lib/priceSections';
import {
  dentureMaterials, estimateFees, estimateLocale, estimatePrice, implantBrands, implantCounts, jaws,
  type EstimateSelection, type PriceRange,
} from '@/lib/prostheticEstimate';
import EuroToggle, { useEuroRate } from './EuroToggle';
import { prostheticCopy } from './prostheticCopy';
import styles from './ProstheticCalculator.module.css';

type Kind = EstimateSelection['kind'];
type Denture = Extract<EstimateSelection, { kind: 'fogsor' }>;
type Implant = Extract<EstimateSelection, { kind: 'implantatum' }>;

function EstimateRows({ selection, rate, locale }: { selection: EstimateSelection; rate: EuroRate | null; locale: keyof typeof prostheticCopy }) {
  const text = prostheticCopy[locale];
  const fees = estimateFees(selection);
  function row(label: string, range: PriceRange, total = false, startingAt = false) {
    return (
      <div className={total ? styles.total : styles.row} key={label}>
        <span>{label}</span>
        <span className={styles.price}>
          <strong>{estimatePrice(range, locale, startingAt)}</strong>
          {rate && <small>{approximateEuro(range, locale, rate)}</small>}
        </span>
      </div>
    );
  }

  if (!fees) return <>
    <strong className={styles.quote}>{text.quote}</strong>
    <p>{selection.kind === 'fogsor' && selection.material === 'retained' ? text.retainedNote : text.unsureNote}</p>
  </>;

  if (fees.kind === 'fogsor') {
    const reline = selection.kind === 'fogsor' && selection.material === 'reline';
    return <>
      {!reline && <div className={styles.formula}>{fees.count} × {estimatePrice(fees.unit, locale)}</div>}
      {row(reline ? text.relineFee : fees.startingAt ? text.starting : text.denture, fees.total, true, fees.startingAt)}
      <p>{reline ? text.relineNote : text.dentureNote}</p>
    </>;
  }

  const single = fees.options.length === 1;
  return <>
    {single && row(fees.count + ' × ' + fees.options[0].name + ' ' + text.implant, fees.options[0].base)}
    {row(fees.count + ' × ' + text.abutment + (single ? '' : ' · ' + text.included), fees.support)}
    {fees.options.map(option => row(single ? text.subtotal : fees.count + ' × ' + option.name + ' ' + text.withSupport, option.total, true))}
    <p>{text.implantNote}</p>
  </>;
}

function Field<T extends string | number>({ label, value, options, name, change }: {
  label: string; value: T; options: readonly T[]; name: (value: T) => string; change: (value: T) => void;
}) {
  return (
    <label>
      {label}
      <span>
        <select value={value} onChange={event => {
          const selected = options.find(option => String(option) === event.target.value);
          if (selected !== undefined) change(selected);
        }}>
          {options.map(option => <option key={option} value={option}>{name(option)}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </span>
    </label>
  );
}

export default function ProstheticCalculator({ initial }: { initial: EstimateSelection }) {
  const locale = estimateLocale(useLocale());
  const prefix = locale === 'hu' ? '' : '/' + locale;
  const text = prostheticCopy[locale];
  const [kind, setKind] = useState<Kind>(initial.kind);
  const [material, setMaterial] = useState<Denture['material']>(initial.kind === 'fogsor' ? initial.material : 'composite');
  const [jaw, setJaw] = useState<typeof jaws[number]>('jaw' in initial ? initial.jaw : 'upper');
  const [implant, setImplant] = useState<Implant>(initial.kind === 'implantatum' ? initial : { kind: 'implantatum', brand: 'alpha', count: 1 });
  const byJaw = material === 'composite' || material === 'metal';
  const denture: Denture = byJaw ? { kind: 'fogsor', material, jaw } : { kind: 'fogsor', material };
  const selection = kind === 'fogsor' ? denture : implant;
  const euro = useEuroRate();
  const tracked = useRef(false);

  function trackUse() {
    if (!tracked.current) tracked.current = trackSiteEvent('calculator_use', locale);
  }

  return (
    <div className={styles.wrap}>
      <section id="arkalkulator" aria-labelledby="estimate-heading" className={styles.calculator} data-cta-location="landing_offer">
        <div className={styles.photos}>
          <div><Image src="/images/prosthetics/denture.webp" width={760} height={507} unoptimized alt={text.dentureAlt} /></div>
          <div><Image src="/images/prosthetics/implant-model.webp" width={760} height={507} unoptimized alt={text.implantAlt} /></div>
        </div>
        <div className={styles.body}>
          <div className={styles.brand}><Crown size={20} aria-hidden="true" />Crown Dental</div>
          <h2 id="estimate-heading">{text.title}</h2>
          <div className={styles.choices} role="group" aria-label={text.kind}>
            {(['fogsor', 'implantatum'] as const).map(type => (
              <button key={type} type="button" aria-pressed={kind === type} onClick={() => { setKind(type); trackUse(); }}>
                {kind === type && <Check size={16} aria-hidden="true" />}{text[type]}
              </button>
            ))}
          </div>
          <div className={styles.fields}>
            {kind === 'fogsor' ? <>
              <Field label={text.material} value={material} options={dentureMaterials} name={material => text[material]}
                change={material => { setMaterial(material); trackUse(); }} />
              {byJaw && <Field label={text.jaw} value={jaw} options={jaws} name={jaw => text[jaw]}
                change={jaw => { setJaw(jaw); trackUse(); }} />}
            </> : <>
              <Field label={text.brand} value={implant.brand} options={implantBrands}
                name={brand => brand === 'compare' ? text.compare : brand === 'alpha' ? 'Alpha Bio' : 'DIO'}
                change={brand => { setImplant({ ...implant, brand }); trackUse(); }} />
              <Field label={text.count} value={implant.count} options={implantCounts} name={String}
                change={count => { setImplant({ ...implant, count }); trackUse(); }} />
            </>}
          </div>
          <div className={styles.result} aria-live="polite" aria-atomic="true">
            <EstimateRows selection={selection} rate={euro.rate} locale={locale} />
          </div>
          <div className={styles.links}>
            {(kind === 'implantatum' || byJaw || denture.material === 'reline') && <EuroToggle {...euro} />}
            <Link prefetch={false} href={prefix + '/kezelesek#' + priceSection(kind)}>{text.priceList}</Link>
          </div>
          <Link className={styles.action} prefetch={false} href={prefix + '/idopont?kezeles=' + kind + '#kalkulacio'}
            onNavigate={() => { prepareEstimateTransfer(selection); trackUse(); }}>
            {text.action}<ArrowRight size={18} aria-hidden="true" />
          </Link>
          <p className={styles.privacy}>{text.privacy}</p>
        </div>
      </section>
    </div>
  );
}
