'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { discoveryStage } from '@/lib/funnelStages';
import { startFirstPartyAnalytics } from '@/lib/firstPartyAnalytics';
import { rememberBookingSource, trackFunnelStage, trackSiteEvent, type EventOptions } from '@/lib/siteAnalytics';

const placements = new Set(['home_hero', 'treatment_hero', 'mobile_bar', 'treatment_card', 'landing_hero', 'landing_offer', 'landing_form','quote_result','nfc_card']);

/** Delegation covers existing links as well as newly shared components. */
export default function SiteAnalytics() {
  const locale = useLocale();
  const pathname = usePathname();
  useEffect(() => startFirstPartyAnalytics(pathname), [pathname]);
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.origin === window.location.origin && link.closest('main') && !link.closest('header, footer')) {
        const stage = discoveryStage(window.location.pathname, link.pathname, link.hash);
        if (stage) trackFunnelStage(stage);
      }
      const voucherPlacement = link.dataset.voucherPlacement;
      if (link.origin === window.location.origin && /^\/(?:sk\/)?karacsonyi-utalvanyok\/?$/.test(link.pathname)) {
        switch (voucherPlacement) {
          case 'ribbon': case 'feature': case 'confirmation': case 'menu':
            trackFunnelStage(`voucher_${voucherPlacement}`);
        }
      }
      const marked = link.closest('[data-cta-location]')?.getAttribute('data-cta-location');
      const placement: EventOptions['placement'] = marked && placements.has(marked)
        ? marked as EventOptions['placement']
        : link.closest('header') ? 'navigation' : link.closest('footer') ? 'footer' : 'content';
      if (link.protocol === 'tel:') {
        trackSiteEvent('phone_click', locale, { placement });
      } else if (link.origin === window.location.origin && (
        /^\/(?:hu\/|en\/|de\/|sk\/)?idopont\/?$/.test(link.pathname)
        || (link.hasAttribute('data-booking-cta') && link.pathname === window.location.pathname && link.hash === '#konzultacio')
      )) {
        rememberBookingSource(window.location.pathname);
        trackSiteEvent('booking_cta_click', locale, { placement });
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [locale]);
  return null;
}
