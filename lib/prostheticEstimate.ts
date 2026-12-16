import { priceListRange } from './quotePricing';

export const implantCounts = [1, 2, 3, 4] as const;
export const retainedCounts = [...implantCounts, 5, 6, 7, 8] as const;
export const crownCounts = [...retainedCounts, 9, 10, 11, 12, 13, 14, 15, 16] as const;
export const bases = ['composite', 'metal'] as const;
export const dentureMaterials = [...bases, 'reline', 'retained', 'unsure'] as const;
export const jaws = ['upper', 'lower', 'both'] as const;
export const implantBrands = ['alpha', 'dio', 'compare'] as const;
export const abutments = ['standard', 'multi', 'skip'] as const;
export const crowns = ['none', 'ceramic', 'zirconia'] as const;

type Jaw = typeof jaws[number];
type Base = typeof bases[number];
type Implants = { brand: typeof implantBrands[number]; count: number };
export type ImplantParts = Implants & { abutment: typeof abutments[number]; abutmentCount: number };
export type EstimateSelection =
  | { kind: 'fogsor'; material: Base; jaw: Jaw }
  | { kind: 'fogsor'; material: 'reline' | 'retained' | 'unsure' }
  | ({ kind: 'fogsor'; material: 'retained'; base: Base; jaw: Jaw } & ImplantParts)
  | ({ kind: 'implantatum' } & Implants)
  | ({ kind: 'implantatum'; crown: typeof crowns[number]; crownCount: number } & ImplantParts);

function oneOf<T extends string | number>(options: readonly T[], value: unknown): value is T {
  return options.some(option => option === value);
}

// Accept only the choices a patient can make. All prices are recomputed in HUF.
export function parseEstimate(value: unknown): EstimateSelection | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  const exact = (...fields: string[]) => fields.length === keys.length && fields.every(field => keys.includes(field));
  const { kind, material, jaw, base, brand, count, abutment, abutmentCount, crown, crownCount } = value as Record<string, unknown>;
  if (kind === 'fogsor') {
    if (oneOf(bases, material)) {
      return exact('kind', 'material', 'jaw') && oneOf(jaws, jaw) ? { kind, material, jaw } : null;
    }
    if ((material === 'reline' || material === 'unsure' || material === 'retained') && exact('kind', 'material')) {
      return { kind, material };
    }
    if (material !== 'retained') return null;
  } else if (kind !== 'implantatum') return null;

  const counts = kind === 'fogsor' ? retainedCounts : implantCounts;
  if (!oneOf(implantBrands, brand) || !oneOf(counts, count)) return null;
  // Existing article defaults and earlier transfers include a standard abutment per implant.
  if (kind === 'implantatum' && exact('kind', 'brand', 'count')) return { kind, brand, count };
  const shared = ['kind', 'brand', 'count', 'abutment', 'abutmentCount'];
  if (!oneOf(abutments, abutment) || typeof abutmentCount !== 'number'
    || (abutment === 'skip' ? abutmentCount !== 0 : !oneOf(counts, abutmentCount))) return null;
  const parts = { brand, count, abutment, abutmentCount };
  if (kind === 'fogsor' && material === 'retained' && exact(...shared, 'material', 'base', 'jaw')
    && oneOf(bases, base) && oneOf(jaws, jaw)) return { kind, material, base, jaw, ...parts };
  if (kind === 'implantatum' && exact(...shared, 'crown', 'crownCount') && oneOf(crowns, crown)
    && typeof crownCount === 'number' && (crown === 'none' ? crownCount === 0 : oneOf(crownCounts, crownCount))) {
    return { kind, ...parts, crown, crownCount };
  }
  return null;
}

export const estimateLabels = {
  hu: {
    composite: 'Kompozit fogsor', metal: 'Fémlemezes fogsor', reline: 'Fogsor alábélelése',
    retained: 'Implantátumon rögzített fogsor', unsure: 'Fogsor kiválasztása',
    upper: 'felső', lower: 'alsó', both: 'felső és alsó', implant: 'implantátum',
    standard: 'Standard felépítmény', multi: 'Multi-unit felépítmény', skip: 'Felépítmény nélkül',
    ceramic: 'Fémkerámia korona', zirconia: 'Cirkónium korona', none: 'Korona nélkül',
    quote: 'Egyedi ajánlat', subtotal: 'Részösszeg a felépítmények díja nélkül',
  },
  en: {
    composite: 'Composite denture', metal: 'Metal-frame denture', reline: 'Denture relining',
    retained: 'Implant-retained denture', unsure: 'Help choosing a denture',
    upper: 'upper', lower: 'lower', both: 'upper and lower', implant: 'implant',
    standard: 'Standard abutment', multi: 'Multi-unit abutment', skip: 'Exclude abutments',
    ceramic: 'Metal-ceramic crown', zirconia: 'Zirconia crown', none: 'Exclude crowns',
    quote: 'Individual quote', subtotal: 'Subtotal excluding abutments',
  },
  de: {
    composite: 'Kompositprothese', metal: 'Metallrahmenprothese', reline: 'Prothesenunterfütterung',
    retained: 'Implantatgetragene Prothese', unsure: 'Beratung zur Prothesenwahl',
    upper: 'Oberkiefer', lower: 'Unterkiefer', both: 'Ober- und Unterkiefer', implant: 'Implantat',
    standard: 'Standardaufbau', multi: 'Multi-unit-Aufbau', skip: 'Ohne Aufbau',
    ceramic: 'Metallkeramikkrone', zirconia: 'Zirkonkrone', none: 'Ohne Krone',
    quote: 'Individuelles Angebot', subtotal: 'Zwischensumme ohne Aufbauten',
  },
  sk: {
    composite: 'Kompozitná protéza', metal: 'Protéza s kovovou platničkou', reline: 'Podbitie protézy',
    retained: 'Protéza na implantátoch', unsure: 'Pomoc s výberom protézy',
    upper: 'horná', lower: 'dolná', both: 'horná aj dolná', implant: 'implantát',
    standard: 'Štandardná nadstavba', multi: 'Nadstavba Multi-unit', skip: 'Bez nadstavby',
    ceramic: 'Kovokeramická korunka', zirconia: 'Zirkónová korunka', none: 'Bez korunky',
    quote: 'Individuálna ponuka', subtotal: 'Medzisúčet bez nadstavieb',
  },
};

export function estimateLocale(locale: string) {
  return locale === 'sk' || locale === 'de' || locale === 'en' ? locale : 'hu';
}

export type PriceRange = { min: number; max: number };

function multiply(unit: PriceRange, count: number) {
  return { min: unit.min * count, max: unit.max * count };
}

const feeKeys = {
  composite: 'Kivehető fogsor (kompozit)', metal: 'Fémlemezes fogsor', reline: 'Fogsor alábélelés',
  ceramic: 'Fémkerámia korona', zirconia: 'Cirkónium korona (fémmentes)',
};

export function estimateFees(input: EstimateSelection) {
  const selection = parseEstimate(input);
  if (!selection) return null;
  if (selection.kind === 'fogsor' && !('base' in selection)) {
    const { material } = selection;
    if (material === 'retained' || material === 'unsure') return null;
    const unit = priceListRange(feeKeys[material]);
    if (!unit) return null;
    // The clinic lists a single relining fee, without an arch multiplier.
    const count = 'jaw' in selection && selection.jaw === 'both' ? 2 : 1;
    return { kind: 'fogsor' as const, unit, count, total: multiply(unit, count) };
  }

  const { brand, count } = selection;
  const { abutment, abutmentCount } = 'abutment' in selection
    ? selection : { abutment: 'standard' as const, abutmentCount: count };
  // Keep the requested type and quantity for the consultation. This item is
  // quoted individually and must never affect public HUF or EUR subtotals.
  const unpricedAbutment = abutment === 'skip' ? null : { type: abutment, count: abutmentCount };
  const parts: { type: keyof typeof feeKeys; count: number; cost: PriceRange }[] = [];
  // Only the denture is priced per jaw. A crown and a denture are never charged together.
  if (selection.kind === 'fogsor') {
    const unit = priceListRange(feeKeys[selection.base]);
    if (!unit) return null;
    const arches = selection.jaw === 'both' ? 2 : 1;
    parts.push({ type: selection.base, count: arches, cost: multiply(unit, arches) });
  } else if ('crown' in selection && selection.crown !== 'none') {
    const unit = priceListRange(feeKeys[selection.crown]);
    if (!unit) return null;
    parts.push({ type: selection.crown, count: selection.crownCount, cost: multiply(unit, selection.crownCount) });
  }
  const options = [];
  for (const id of ['alpha', 'dio'] as const) {
    if (brand !== 'compare' && brand !== id) continue;
    const unit = priceListRange(id === 'alpha' ? 'ALPHA BIO Implantátum' : 'DIO Implantátum');
    if (!unit) return null;
    const base = multiply(unit, count);
    const total = parts.reduce((sum, part) => ({ min: sum.min + part.cost.min, max: sum.max + part.cost.max }), base);
    options.push({ name: id === 'alpha' ? 'Alpha Bio' : 'DIO', base, total });
  }
  return { kind: 'implantatum' as const, count, unpricedAbutment, parts, options };
}

export function estimatePrice(range: PriceRange, locale: string) {
  const language = estimateLocale(locale);
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 0 });
  const amount = (huf: number) => format.format(huf);
  const numbers = range.min === range.max ? amount(range.min) : amount(range.min) + '–' + amount(range.max);
  const currency = language === 'hu' || language === 'sk' ? 'Ft' : 'HUF';
  return numbers + ' ' + currency;
}

export function estimateSummary(selection: EstimateSelection, locale: string): string {
  const text = estimateLabels[estimateLocale(locale)];
  const fees = estimateFees(selection);
  if (!fees || fees.kind === 'fogsor') {
    if (selection.kind !== 'fogsor') return text.quote;
    const jaw = 'jaw' in selection ? ' · ' + text[selection.jaw] : '';
    return text[selection.material] + jaw + ' · ' + (fees ? estimatePrice(fees.total, locale) : text.quote);
  }
  const details = [];
  if ('base' in selection) details.push(text.retained + ' · ' + text[selection.jaw]);
  details.push(fees.count + ' × ' + text.implant);
  const item = fees.unpricedAbutment;
  details.push(item ? item.count + ' × ' + text[item.type] + ' (' + text.quote + ')' : text.skip);
  for (const part of fees.parts) details.push(part.count + ' × ' + text[part.type]);
  if (selection.kind === 'implantatum' && (!('crown' in selection) || selection.crown === 'none')) details.push(text.none);
  details.push(text.subtotal, fees.options.map(option => option.name + ' ' + estimatePrice(option.total, locale)).join(' / '));
  return details.join(' · ');
}
