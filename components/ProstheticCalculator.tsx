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
  abutments, bases, crownCounts, crowns, dentureMaterials, estimateFees, estimateLabels, estimateLocale,
  estimatePrice, extractionCounts, implantBrands, implantCounts, jaws, retainedCounts,
  type EstimateSelection, type ImplantParts, type PriceRange,
} from '@/lib/prostheticEstimate';
import EuroToggle, { useEuroRate } from './EuroToggle';
import { prostheticCopy } from './prostheticCopy';
import styles from './ProstheticCalculator.module.css';

type Kind = EstimateSelection['kind'];
type Denture = Extract<EstimateSelection, { kind: 'fogsor' }>;
type Draft = Omit<ImplantParts, 'abutmentCount'> & { abutmentCount: number | null };

// By default the displayed quantity follows the implant count. An explicit
// quantity stays independent even if the patient later changes implant count.
function selectedParts(draft: Draft): ImplantParts {
  return { ...draft, abutmentCount: draft.abutment === 'skip' ? 0 : draft.abutmentCount ?? draft.count };
}

function EstimateRows({ selection, rate, locale }: { selection: EstimateSelection; rate: EuroRate | null; locale: keyof typeof prostheticCopy }) {
  const text = prostheticCopy[locale];
  const fees = estimateFees(selection);
  function row(label: string, range: PriceRange, total = false) {
    return (
      <div className={total ? styles.total : styles.row} key={label}>
        <span>{label}</span>
        <span className={styles.price}>
          <strong>{estimatePrice(range, locale)}</strong>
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
      {row(reline ? text.relineFee : text.denture, fees.total, true)}
      <p>{reline ? text.relineNote : text.dentureNote}</p>
    </>;
  }

  const names = estimateLabels[locale];
  const item = fees.unpricedAbutment;
  const itemized = fees.parts.length > 0;
  return <>
    {itemized && fees.options.map(option => row(fees.count + ' × ' + option.name + ' ' + names.implant, option.base))}
    {fees.parts.map(part => row(part.count + ' × ' + names[part.type], part.cost))}
    {item && <div className={styles.row}>
      <span>{item.count} × {names[item.type]}</span>
      <strong>{names.quote}</strong>
    </div>}
    {fees.options.map(option => {
      const prefix = itemized ? (fees.options.length > 1 ? option.name + ' · ' : '') : fees.count + ' × ' + option.name + ' · ';
      return row(prefix + names.subtotal, option.total, true);
    })}
    <p>{selection.kind === 'fogsor' ? text.planNote : text.implantNote} {text.exclude}</p>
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
  const names = estimateLabels[locale];
  const [base, setBase] = useState<typeof bases[number] | ''>('base' in initial ? initial.base : '');
  const [crown, setCrown] = useState<typeof crowns[number]>('crown' in initial ? initial.crown : 'none');
  const [crownCount, setCrownCount] = useState<number | null>('crownCount' in initial && initial.crownCount > 0 ? initial.crownCount : null);
  const [extractionCount, setExtractionCount] = useState('extractionCount' in initial ? initial.extractionCount ?? 0 : 0);
  const [implant, setImplant] = useState<Draft>({
    brand: initial.kind === 'implantatum' ? initial.brand : 'alpha',
    count: initial.kind === 'implantatum' ? initial.count : 1,
    abutment: initial.kind === 'implantatum' && 'abutment' in initial ? initial.abutment : 'standard',
    abutmentCount: initial.kind === 'implantatum' && 'abutmentCount' in initial && initial.abutmentCount > 0 ? initial.abutmentCount : null,
  });
  const [retained, setRetained] = useState<Draft>({
    brand: 'base' in initial ? initial.brand : 'alpha',
    count: 'base' in initial ? initial.count : 0,
    abutment: 'base' in initial ? initial.abutment : 'standard',
    abutmentCount: 'base' in initial && initial.abutmentCount > 0 ? initial.abutmentCount : null,
  });
  const byJaw = material === 'composite' || material === 'metal';
  const fixed = kind === 'fogsor' && material === 'retained';
  const draft = fixed ? retained : implant;
  const counts = fixed ? retainedCounts : implantCounts;
  const extractions = extractionCount ? { extractionCount } : {};
  const selection: EstimateSelection = kind === 'implantatum'
    ? { kind, ...selectedParts(implant), ...extractions, crown, crownCount: crown === 'none' ? 0 : crownCount ?? implant.count }
    : byJaw ? { kind, material, jaw }
    : material === 'retained' && base && retained.count > 0
      ? { kind, material, base, jaw, ...selectedParts(retained), ...extractions }
      : { kind, material };
  const priced = kind === 'implantatum' || byJaw || material === 'reline' || 'base' in selection;
  const euro = useEuroRate();
  const tracked = useRef(false);

  function trackUse() {
    if (!tracked.current) tracked.current = trackSiteEvent('calculator_use', locale);
  }

  function adjust(change: Partial<Draft>) {
    const update = fixed ? setRetained : setImplant;
    update({ ...draft, ...change });
    if (change.count === 0) setExtractionCount(0);
    trackUse();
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
              <button key={type} type="button" aria-pressed={kind === type} onClick={() => {
                if (kind !== type) setExtractionCount(0);
                setKind(type);
                trackUse();
              }}>
                {kind === type && <Check size={16} aria-hidden="true" />}{text[type]}
              </button>
            ))}
          </div>
          {kind === 'fogsor' && <div className={styles.fields}>
            <Field label={text.material} value={material} options={dentureMaterials} name={material => text[material]}
              change={material => { setMaterial(material); setExtractionCount(0); trackUse(); }} />
            {(byJaw || fixed) && <Field label={text.jaw} value={jaw} options={jaws} name={jaw => text[jaw]}
              change={jaw => { setJaw(jaw); trackUse(); }} />}
          </div>}
          {fixed && <div className={styles.fields}>
            <Field label={text.base} value={base} options={['', ...bases] as const} name={value => value ? names[value] : text.choose}
              change={value => { setBase(value); if (!value) setExtractionCount(0); trackUse(); }} />
          </div>}
          {(kind === 'implantatum' || fixed) && <>
            <div className={styles.fields}>
              <Field label={text.brand} value={draft.brand} options={implantBrands}
                name={brand => brand === 'compare' ? text.compare : brand === 'alpha' ? 'Alpha Bio' : 'DIO'}
                change={brand => adjust({ brand })} />
              <Field label={fixed ? text.totalCount : text.count} value={draft.count} options={fixed ? [0, ...counts] : counts}
                name={value => value ? String(value) : text.choose} change={count => adjust({ count })} />
            </div>
            {draft.count > 0 && <div className={styles.fields}>
              <Field label={text.abutment} value={draft.abutment} options={abutments} name={value => names[value]}
                change={abutment => adjust({ abutment })} />
              {draft.abutment !== 'skip' && <Field label={text.abutmentCount} value={draft.abutmentCount ?? draft.count}
                options={counts} name={String} change={abutmentCount => adjust({ abutmentCount })} />}
            </div>}
          </>}
          {kind === 'implantatum' && <div className={styles.fields}>
            <Field label={text.crown} value={crown} options={crowns} name={value => names[value]}
              change={value => { setCrown(value); trackUse(); }} />
            {crown !== 'none' && <Field label={text.crownCount} value={crownCount ?? implant.count} options={crownCounts} name={String}
              change={value => { setCrownCount(value); trackUse(); }} />}
          </div>}
          {(selection.kind === 'implantatum' || 'base' in selection) && <div className={styles.fields}>
            <Field label={text.extractionCount} value={extractionCount} options={extractionCounts}
              name={value => value ? String(value) : text.noExtraction}
              change={value => { setExtractionCount(value); trackUse(); }} />
          </div>}
          <div className={styles.result} aria-live="polite" aria-atomic="true">
            <EstimateRows selection={selection} rate={euro.rate} locale={locale} />
          </div>
          <div className={styles.links}>
            {priced && <EuroToggle {...euro} />}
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
