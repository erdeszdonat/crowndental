'use client';

import { useSyncExternalStore } from 'react';
import { christmasEnds, christmasPhase, voucherSeasonEnds, voucherSeasonStarts } from './storefront';

const boundaries = [voucherSeasonStarts, voucherSeasonEnds, christmasEnds];

function subscribe(onChange: () => void) {
  let timer: number | undefined;
  function refresh() {
    window.clearTimeout(timer);
    onChange();
    const now = Date.now();
    const next = boundaries.find(boundary => boundary > now);
    if (next !== undefined) timer = window.setTimeout(refresh, Math.min(next - now, 2_147_483_647));
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('pageshow', refresh);
    document.removeEventListener('visibilitychange', refresh);
  };
}

export function useChristmasPhase(initialPhase: ReturnType<typeof christmasPhase>) {
  return useSyncExternalStore(subscribe, christmasPhase, () => initialPhase);
}

export function useVoucherSeason(initiallyOpen = false) {
  return useChristmasPhase(initiallyOpen ? 'advent' : 'off') === 'advent';
}
