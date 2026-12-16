'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { parseEuroRate, type EuroRate } from '@/lib/euroEstimate';
import styles from './EuroToggle.module.css';

const copy = {
  hu: { show: 'Árak euróban is', hide: 'Csak forintban', waiting: 'Árfolyam betöltése…', error: 'Az euróárfolyam most nem érhető el. Az árak forintban láthatók.', note: 'Tájékoztató átváltás' },
  en: { show: 'Also show EUR', hide: 'HUF only', waiting: 'Loading exchange rate…', error: 'The exchange rate is unavailable. Prices are shown in HUF.', note: 'Approximate conversion' },
  sk: { show: 'Zobraziť aj v eurách', hide: 'Len vo forintoch', waiting: 'Načítava sa kurz…', error: 'Kurz eura nie je dostupný. Ceny sú uvedené vo forintoch.', note: 'Orientačný prepočet' },
  de: { show: 'Auch in Euro anzeigen', hide: 'Nur in Forint', waiting: 'Wechselkurs wird geladen…', error: 'Der Wechselkurs ist derzeit nicht verfügbar. Die Preise sind in Forint angegeben.', note: 'Unverbindliche Umrechnung' },
};

export function useEuroRate() {
  const [stored, setStored] = useState<EuroRate | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'active' | 'error'>('idle');

  async function toggle() {
    if (state === 'loading') return;
    if (state === 'active') return setState('idle');
    if (stored) return setState('active');
    setState('loading');
    try {
      const response = await fetch('/api/exchange-rate', { signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer' });
      const rate = response.ok ? parseEuroRate(await response.json()) : null;
      if (!rate) return setState('error');
      setStored(rate);
      setState('active');
    } catch {
      setState('error');
    }
  }

  return { rate: state === 'active' ? stored : null, state, toggle };
}

export default function EuroToggle({ rate, state, toggle }: ReturnType<typeof useEuroRate>) {
  const locale = useLocale();
  const t = copy[locale === 'en' || locale === 'sk' || locale === 'de' ? locale : 'hu'];
  return (
    <div className={styles.toggle}>
      <button type="button" disabled={state === 'loading'} onClick={toggle}>
        {state === 'loading' ? t.waiting : rate ? t.hide : t.show}
      </button>
      <span role="status">
        {state === 'error' ? t.error : rate && <>
          {t.note} · {rate.source} · <time dateTime={rate.date}>{rate.date}</time> · 1 EUR = {rate.hufPerEur.toLocaleString(locale, { maximumFractionDigits: 4 })} HUF
        </>}
      </span>
    </div>
  );
}
