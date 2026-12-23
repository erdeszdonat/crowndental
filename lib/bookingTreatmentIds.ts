import { diagnosticTreatmentIds } from './diagnosticBooking';

// These IDs are shared by all four locales. The appointment keeps the translated label.
export const bookingTreatmentIds = [
  'allapotfelmeres', 'fogszabalyozas', 'implantatum', 'koronak-hidak', 'fogfeherites',
  'direkt-hej', 'indirekt-hej', 'hollywood-mosoly', 'fogko', 'air-polishing', 'premium-biofilm-terapia',
  'konzultacio', 'fogekszer', 'itop', 'itop-kontroll', ...diagnosticTreatmentIds,
  'afta', 'lagylezer', 'apdt', 'fogsor', 'szajsebeszet', 'gyokerkezeles', 'fogtomes', 'fogszabalyozo-kezeles',
  'gyerekfogaszat', 'gockutatas', 'esztetikai-fogaszat', 'fogtechnikai-megoldasok', 'egyeb',
] as const;

export type BookingTreatmentId = typeof bookingTreatmentIds[number];

export function isBookingTreatmentId(value: unknown): value is BookingTreatmentId {
  return bookingTreatmentIds.some(id => id === value);
}
