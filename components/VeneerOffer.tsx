'use client';

import { useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';
import { getVeneerOfferCopy } from '@/lib/veneerI18n';
import { getVeneerOffer, VENEER_CAMPAIGN } from '@/lib/veneers.mjs';

export type VeneerSlug = 'direkt-hej' | 'indirekt-hej';
export type VeneerOfferState = ReturnType<typeof getVeneerOffer>;

// The HTML is cached hourly. A local clock guard also removes an expired direct
// promotion from an already open tab, without polling the server or extra costs.
function subscribeToExpiry(notify: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    clearTimeout(timer);
    notify();
    const remaining = Date.parse(VENEER_CAMPAIGN.endsAt) - Date.now();
    if (remaining > 0) timer = setTimeout(schedule, Math.min(remaining + 1, 2147483647));
  };
  schedule();
  document.addEventListener('visibilitychange', schedule);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', schedule);
  };
}

export function useVeneerOffer(slug: VeneerSlug, initialOffer: VeneerOfferState) {
  const expired = useSyncExternalStore(subscribeToExpiry,
    () => Date.now() >= Date.parse(VENEER_CAMPAIGN.endsAt),
    () => !initialOffer.isPromotion && slug === 'direkt-hej');
  return slug === 'direkt-hej' && expired
    ? getVeneerOffer(slug, VENEER_CAMPAIGN.endsAt)
    : initialOffer;
}

export default function VeneerOffer({ slug, initialOffer, compact = false, locale }: {
  slug: VeneerSlug;
  initialOffer: VeneerOfferState;
  compact?: boolean;
  locale?: string;
}) {
  const contextLocale = useLocale();
  const offer = useVeneerOffer(slug, initialOffer);
  const copy = getVeneerOfferCopy(locale || contextLocale, slug, offer);
  return (
    <div>
      <p className="mb-2 text-sm text-slate-600">{copy.priceLabel}</p>
      <p className={compact ? 'text-xl font-bold text-sky-700' : 'text-3xl font-bold text-sky-700'}>
        {copy.formattedPrice}<span className="text-sm font-normal"> / {copy.perTooth}</span>
      </p>
      {offer.isPromotion && <p className="mt-1 text-sm text-slate-600">{copy.insteadPrefix}<s>{copy.formattedRegularPrice}</s>{copy.insteadSuffix}</p>}
      {offer.validThrough && <p className="mt-3 text-sm leading-relaxed text-slate-600">
        {copy.periodLabel} {copy.period}
      </p>}
      {!compact && <p className="mt-3 text-sm leading-relaxed text-slate-600">{copy.availabilityCopy}</p>}
    </div>
  );
}

export function VeneerUnitPrice({ slug, initialOffer, locale }: {
  slug: VeneerSlug; initialOffer: VeneerOfferState; locale: string;
}) {
  const offer = useVeneerOffer(slug, initialOffer);
  const copy = getVeneerOfferCopy(locale, slug, offer);
  return <>
    <strong>{copy.formattedPrice}</strong><span> / {copy.perTooth}</span>
    {offer.isPromotion && <small>{copy.insteadPrefix}<s>{copy.formattedRegularPrice}</s>{copy.insteadSuffix}</small>}
    {offer.validThrough && <small>{copy.periodLabel} {copy.period}</small>}
  </>;
}
