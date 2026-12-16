export type EuroRate = { hufPerEur: number; date: string; source: 'ECB' };

export function parseEuroRate(value: unknown): EuroRate | null {
  if (!value || typeof value !== 'object') return null;
  const { hufPerEur, date, source } = value as Partial<EuroRate>;
  if (typeof hufPerEur !== 'number' || !Number.isFinite(hufPerEur) || hufPerEur <= 0 || source !== 'ECB'
    || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const day = new Date(date);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return null;
  return { hufPerEur, date, source };
}

export function approximateEuro(range: { min: number; max: number }, locale: string, rate: EuroRate) {
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const min = format.format(range.min / rate.hufPerEur);
  const max = format.format(range.max / rate.hufPerEur);
  return '≈ ' + (min === max ? min : min + '–' + max) + ' €';
}

// Only convert listed HUF prices and ranges. Leave free items and individual quotes alone.
export function listPriceInEuro(price: string, locale: string, rate: EuroRate): string | null {
  const amounts = /^(\d+)(?:[–-](\d+))?(?:HUF|Ft)$/i.exec(price.replace(/[\s.,]/g, ''));
  if (!amounts) return null;
  const min = Number(amounts[1]);
  const max = Number(amounts[2] ?? min);
  return min > 0 && max >= min && Number.isSafeInteger(max) ? approximateEuro({ min, max }, locale, rate) : null;
}
