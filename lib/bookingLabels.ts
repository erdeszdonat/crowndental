import { diagnosticBookingLabels } from './diagnosticBooking';
import { laserBookingLabels } from './laserBooking';
import type { SupportedLocale } from './seo';
import { getVeneerLabels } from './veneerI18n';

// The standard form, both clinic cards and their server-side receipts use the same labels.
export function bookingLabels(locale: SupportedLocale, treatments: Record<string, string>): Record<string, string> {
  const veneers = getVeneerLabels(locale);
  return {
    ...treatments,
    'direkt-hej': veneers.directName,
    'indirekt-hej': veneers.indirectName,
    'hollywood-mosoly': veneers.hollywoodName,
    ...diagnosticBookingLabels[locale],
    ...laserBookingLabels(locale),
  };
}
