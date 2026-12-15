import { laserFee, laserFees, laserNames } from './laserPrices';
import type { SupportedLocale } from './seo';

const minutes = { hu: 'perc', en: 'min', sk: 'min', de: 'Min.' } as const;

export type LaserTreatmentId = 'afta' | 'lagylezer' | 'apdt';

export function isLaserTreatmentId(id: unknown): id is LaserTreatmentId {
  return id === 'afta' || id === 'lagylezer' || id === 'apdt';
}

// One public price list drives the form, the saved request and the calendar.
// A short add-on is never an independent appointment.
export function laserBookingOptions(locale: SupportedLocale, treatment: LaserTreatmentId) {
  return laserFees(locale, treatment === 'apdt' ? 'apdt' : 'lagylezer-terapia')
    .filter(row => row.id !== 'rovid' && (row.id === 'afta') === (treatment === 'afta'))
    .map(row => {
      const duration = row.minutes + ' ' + minutes[locale];
      const title = treatment === 'lagylezer' ? laserNames[locale]['lagylezer-terapia'] + ' – ' + row.name : row.name;
      const formattedFee = laserFee(locale, row.price);
      return { ...row, formattedFee, duration, label: [title, duration, formattedFee].join(' · ') };
    });
}

export function laserBookingLabels(locale: SupportedLocale) {
  const { 'lagylezer-terapia': lagylezer, apdt } = laserNames[locale];
  return { afta: laserBookingOptions(locale, 'afta')[0].name, lagylezer, apdt };
}

// Never accept a price, duration or label supplied by the browser.
export function laserRequestLabel(locale: SupportedLocale, id: LaserTreatmentId, area: unknown) {
  const options = laserBookingOptions(locale, id);
  if (area === undefined) return id === 'afta' ? options[0].label : laserNames[locale][id === 'apdt' ? 'apdt' : 'lagylezer-terapia'];
  return options.find(row => row.id === area)?.label;
}

export function laserDuration(locale: SupportedLocale, label: string | null | undefined) {
  if (!label) return;
  // Match a complete known title and duration. A fee change after booking must
  // not change the length of the visit when the clinic confirms it.
  for (const id of ['afta', 'lagylezer', 'apdt'] as const) {
    const row = laserBookingOptions(locale, id).find(row =>
      label.startsWith(row.label.slice(0, -row.formattedFee.length)));
    if (row) return row.minutes;
  }
}
