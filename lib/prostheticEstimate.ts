import { priceListRange } from './quotePricing';

export type EstimateSelection =
  | { kind: 'fogsor'; material: 'composite' | 'metal'; jaw: 'upper' | 'lower' | 'both' }
  | { kind: 'fogsor'; material: 'reline' | 'retained' | 'unsure' }
  | { kind: 'implantatum'; brand: 'alpha' | 'dio' | 'compare'; count: number };

export const implantCounts = [1, 2, 3, 4] as const;
export const dentureMaterials = ['composite', 'metal', 'reline', 'retained', 'unsure'] as const;
export const jaws = ['upper', 'lower', 'both'] as const;
export const implantBrands = ['alpha', 'dio', 'compare'] as const;

function oneOf<T extends string | number>(options: readonly T[], value: unknown): value is T {
  return options.some(option => option === value);
}

// Accept only the choices a patient can make. All prices are recomputed in HUF.
export function parseEstimate(value: unknown): EstimateSelection | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !Object.hasOwn(value, 'kind')) return null;
  const keys = Object.keys(value);
  const { kind, material, jaw, brand, count } = value as Record<string, unknown>;
  if (kind === 'fogsor' && keys.includes('material') && oneOf(dentureMaterials, material)) {
    if (material === 'composite' || material === 'metal') {
      return keys.length === 3 && keys.includes('jaw') && oneOf(jaws, jaw) ? { kind, material, jaw } : null;
    }
    return keys.length === 2 ? { kind, material } : null;
  }
  if (kind === 'implantatum' && keys.length === 3 && keys.includes('brand') && keys.includes('count')
    && oneOf(implantBrands, brand) && oneOf(implantCounts, count)) return { kind, brand, count };
  return null;
}

const labels = {
  hu: {
    composite: 'Kompozit fogsor', metal: 'Fémlemezes fogsor', reline: 'Fogsor alábélelése',
    retained: 'Implantátumon rögzített fogsor', unsure: 'Fogsor kiválasztása',
    upper: 'felső', lower: 'alsó', both: 'felső és alsó', implant: 'implantátum felépítménnyel',
    excludes: 'korona és más fogpótlás nélkül', quote: 'Egyedi ajánlat', from: (price: string) => price + '-tól',
  },
  en: {
    composite: 'Composite denture', metal: 'Metal-frame denture', reline: 'Denture relining',
    retained: 'Implant-retained denture', unsure: 'Help choosing a denture',
    upper: 'upper', lower: 'lower', both: 'upper and lower', implant: 'implant with abutment',
    excludes: 'excluding crowns and other restorations', quote: 'Individual quote', from: (price: string) => 'from ' + price,
  },
  de: {
    composite: 'Kompositprothese', metal: 'Metallrahmenprothese', reline: 'Prothesenunterfütterung',
    retained: 'Implantatgetragene Prothese', unsure: 'Beratung zur Prothesenwahl',
    upper: 'Oberkiefer', lower: 'Unterkiefer', both: 'Ober- und Unterkiefer', implant: 'Implantat mit Aufbau',
    excludes: 'ohne Krone oder weiteren Zahnersatz', quote: 'Individuelles Angebot', from: (price: string) => 'ab ' + price,
  },
  sk: {
    composite: 'Kompozitná protéza', metal: 'Protéza s kovovou platničkou', reline: 'Podbitie protézy',
    retained: 'Protéza na implantátoch', unsure: 'Pomoc s výberom protézy',
    upper: 'horná', lower: 'dolná', both: 'horná aj dolná', implant: 'implantát s nadstavbou',
    excludes: 'bez korunky a inej zubnej náhrady', quote: 'Individuálna ponuka', from: (price: string) => 'od ' + price,
  },
};

export function estimateLocale(locale: string) {
  return locale === 'sk' || locale === 'de' || locale === 'en' ? locale : 'hu';
}

export type PriceRange = { min: number; max: number };

function multiply(unit: PriceRange, count: number) {
  return { min: unit.min * count, max: unit.max * count };
}

export function estimateFees(selection: EstimateSelection) {
  if (selection.kind === 'fogsor') {
    const { material } = selection;
    if (material === 'retained' || material === 'unsure') return null;
    const unit = priceListRange({
      composite: 'Kivehető fogsor (kompozit)', metal: 'Fémlemezes fogsor', reline: 'Fogsor alábélelés',
    }[material]);
    if (!unit) return null;
    // The clinic lists a single relining fee, without an arch multiplier.
    const count = 'jaw' in selection && selection.jaw === 'both' ? 2 : 1;
    return { kind: 'fogsor' as const, unit, count, total: multiply(unit, count), startingAt: material === 'metal' };
  }

  const { brand, count } = selection;
  const abutment = priceListRange('Implantátumfelépítmény');
  if (!abutment || !oneOf(implantCounts, count)) return null;
  const support = multiply(abutment, count);
  const options = [];
  for (const id of ['alpha', 'dio'] as const) {
    if (brand !== 'compare' && brand !== id) continue;
    const unit = priceListRange(id === 'alpha' ? 'ALPHA BIO Implantátum' : 'DIO Implantátum');
    if (!unit) return null;
    const base = multiply(unit, count);
    options.push({
      name: id === 'alpha' ? 'Alpha Bio' : 'DIO', base,
      total: { min: base.min + support.min, max: base.max + support.max },
    });
  }
  return { kind: 'implantatum' as const, count, support, options };
}

export function estimatePrice(range: PriceRange, locale: string, startingAt = false) {
  const language = estimateLocale(locale);
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 0 });
  const amount = (huf: number) => format.format(huf);
  const numbers = range.min === range.max ? amount(range.min) : amount(range.min) + '–' + amount(range.max);
  const currency = language === 'hu' || language === 'sk' ? 'Ft' : 'HUF';
  const price = numbers + ' ' + currency;
  return startingAt ? labels[language].from(price) : price;
}

export function estimateSummary(selection: EstimateSelection, locale: string): string {
  const text = labels[estimateLocale(locale)];
  const fees = estimateFees(selection);
  if (selection.kind === 'fogsor') {
    const jaw = 'jaw' in selection ? ' · ' + text[selection.jaw] : '';
    const price = fees?.kind === 'fogsor' ? estimatePrice(fees.total, locale, fees.startingAt) : text.quote;
    return text[selection.material] + jaw + ' · ' + price;
  }
  const prices = fees?.kind === 'implantatum'
    ? fees.options.map(option => option.name + ' ' + estimatePrice(option.total, locale)).join(' / ')
    : text.quote;
  return selection.count + ' × ' + text.implant + ' · ' + prices + ' · ' + text.excludes;
}
