'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ANALYTICS_READY_EVENT, GOOGLE_TAG_ID, canMeasure, ensureGtag, externalPage, measurementPage, isProductionSite, setAnalyticsConsent } from '@/lib/siteAnalytics';
import {
  CONSENT_EVENT,
  CONSENT_STORAGE_KEY,
  currentConsentFrom,
  parseStoredConsent,
  type StoredConsent,
} from '@/lib/cookieConsent';

type GtagFunction = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFunction;
    'ga-disable-G-9BS3P1DC4T'?: boolean;
  }
}


export default function ConsentScripts() {
  const [consent, setConsent] = useState<StoredConsent | null>(null);
  const [resolved, setResolved] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const pathname = usePathname();
  const page = measurementPage(pathname);
  const analytics = Boolean(consent?.analytics);
  const marketing = Boolean(consent?.marketing && page === 'home');
  const production = isProductionSite();

  useEffect(() => {
    let consentEventReceived = false;
    const frame = window.requestAnimationFrame(() => {
      if (!consentEventReceived) {
        try {
          setConsent(parseStoredConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY)).consent);
        } catch { setConsent(null); }
        setResolved(true);
      }
    });

    const handleConsent = (event: Event) => {
      consentEventReceived = true;
      const customEvent = event as CustomEvent<unknown>;
      setConsent(currentConsentFrom(customEvent.detail));
      setResolved(true);
    };

    window.addEventListener(CONSENT_EVENT, handleConsent);
    const handleStorage = (event: StorageEvent) => {
      if (event.key === CONSENT_STORAGE_KEY || event.key === null) {
        setConsent(parseStoredConsent(event.newValue).consent);
        setResolved(true);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(CONSENT_EVENT, handleConsent);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!resolved) return;
    setAnalyticsConsent(consent);
    if (production && consent?.analytics) window.dispatchEvent(new Event(ANALYTICS_READY_EVENT));
  }, [consent, resolved, production]);

  // Browser-enforced isolation keeps automatic tag collection away from medical
  // content, form values, actual page titles and referrers on every navigation.
  const flush = () => {
    const target = frame.current;
    if (!target?.contentWindow || target.dataset.ready !== 'true' || !canMeasure()) return;
    for (const command of window.dataLayer?.splice(0) ?? []) {
      const [verb, event, parameters] = Array.from(command as ArrayLike<unknown>);
      if (verb === 'event') target.contentWindow.postMessage({ type: 'event', event, parameters }, '*');
    }
  };
  useEffect(() => {
    window.addEventListener('crown-measurement-command', flush);
    return () => window.removeEventListener('crown-measurement-command', flush);
  }, []);
  useEffect(() => {
    if (!analytics || !production) return;
    const category = externalPage(page);
    ensureGtag()('event', 'page_view', {
      send_to: GOOGLE_TAG_ID,
      page_title: category,
      page_location: window.location.origin + '/' + category,
      page_referrer: '',
    });
  }, [analytics, production, page, pathname]);

  if (!production || !resolved || (!analytics && !marketing)) return null;
  return <iframe key={String(analytics) + String(marketing)} ref={frame}
    title="Crown Dental" hidden aria-hidden="true" tabIndex={-1}
    sandbox="allow-scripts" referrerPolicy="no-referrer" src="/measurement/relay.html"
    onLoad={event => {
      const target = event.currentTarget;
      target.contentWindow?.postMessage({ type: 'configure', analytics, marketing }, '*');
      target.dataset.ready = 'true';
      flush();
    }} />;
}
