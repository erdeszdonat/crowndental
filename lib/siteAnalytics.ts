import { funnelStages, type FunnelStage } from './funnelStages';
import { isVoucherAmount } from './vouchers/amount';
import { NFC_CARDS } from './nfcCards';
import { CONSENT_STORAGE_KEY, parseStoredConsent, type StoredConsent } from './cookieConsent';

export const GOOGLE_TAG_ID = 'G-9BS3P1DC4T';
export const ANALYTICS_READY_EVENT = 'crown-analytics-ready';
export const VOUCHER_RECEIPT_KEY = 'crown_voucher_measurement';
const SOURCE_KEY = 'crown_booking_source_v1';
const TREATMENT_SLUGS = new Set(['lagylezer-terapia', 'apdt', 'itop', 'air-polishing', 'premium-biofilm-terapia', 'allapotfelmeres', 'esztetikai-fogaszat', 'fogfeherites', 'foghuzas', 'fogtomes', 'fogsor', 'fogszabalyozas', 'fogtechnikai-megoldasok', 'gockutatas', 'gyerekfogaszat', 'gyokerkezeles', 'implantatum', 'koronak-hidak', 'szajsebeszet', 'direkt-hej', 'indirekt-hej']);
let currentConsent: StoredConsent | null | undefined;

export function isProductionSite() {
  return typeof window !== 'undefined' && ['crowndental.hu', 'www.crowndental.hu'].includes(window.location.hostname);
}

export function ensureGtag() {
  window.dataLayer = window.dataLayer ?? [];
  // gtag's command protocol requires an Arguments object, NOT a rest-parameter array.
  window.gtag = window.gtag ?? function () {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
    if ((window.dataLayer?.length ?? 0) > 64) window.dataLayer?.shift();
    if (typeof window.dispatchEvent === 'function') window.dispatchEvent(new Event('crown-measurement-command'));
  };
  return window.gtag;
}

export function setAnalyticsConsent(consent: StoredConsent | null) {
  currentConsent = consent;
  if (typeof window.dispatchEvent === 'function') window.dispatchEvent(new Event('crown-measurement-consent'));
  window['ga-disable-G-9BS3P1DC4T'] = !consent?.analytics;
  if (!consent?.analytics) {
    if (window.dataLayer) window.dataLayer.length = 0;
    try {
      window.sessionStorage.removeItem(SOURCE_KEY);
      window.sessionStorage.removeItem(VOUCHER_RECEIPT_KEY);
    } catch { /* Storage is optional. */ }
  }
}

export function canMeasure() {
  if (!isProductionSite()) return false;
  try {
    const consent = currentConsent === undefined
      ? parseStoredConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY)).consent
      : currentConsent;
    return consent?.analytics === true;
  } catch { return false; }
}

/** Keep only public route categories; never query strings, tokens or arbitrary slugs. */
export function measurementPage(pathname: string) {
  const path = pathname.split(/[?#]/)[0].replace(/^\/(hu|en|de|sk)(?=\/|$)/, '').replace(/\/$/, '') || '/';
  if (path === '/') return 'home';
  if (NFC_CARDS.some(card => path === `/kartya/${card.id}`)) return path.slice(1);
  if (path === '/kezelesek' || (path.startsWith('/kezelesek/') && TREATMENT_SLUGS.has(path.slice(11)))) return path.slice(1);
  if (path === '/karacsonyi-utalvanyok') return 'karacsonyi-utalvanyok';
  if (path === '/idopont') return 'booking';
  if (path === '/idopont/sikeres') return 'booking_success';
  if (path === '/blog' || path.startsWith('/blog/')) return 'blog';
  if (['/diagnosztika', '/esztergom', '/primas-sziget', '/budapest', '/kapcsolat', '/rolunk', '/kollegaink', '/utazas-szallas', '/hollywood-mosoly'].includes(path)) return path.slice(1);
  return 'other';
}

// Never pass a treatment slug, article, NFC card, full URL or actual referrer to vendors.
export function externalPage(page: string) {
  if (page === 'karacsonyi-utalvanyok') return 'gift_shop';
  return ['home', 'booking', 'booking_success', 'direct'].includes(page) ? page : 'information';
}

function bookingSource() {
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(SOURCE_KEY) ?? 'null');
    if (stored && typeof stored.page === 'string' && typeof stored.at === 'number'
      && Date.now() - stored.at >= 0 && Date.now() - stored.at < 30 * 60 * 1000) {
      return measurementPage(stored.page === 'home' ? '/' : `/${stored.page}`);
    }
  } catch { /* No attribution is better than blocking the form. */ }
  return 'direct';
}

export function rememberBookingSource(pathname: string) {
  if (!canMeasure()) return;
  if (measurementPage(pathname).startsWith('booking')) return;
  try {
    window.sessionStorage.setItem(SOURCE_KEY, JSON.stringify({ page: measurementPage(pathname), at: Date.now() }));
  } catch { /* Attribution storage is optional. */ }
}

export function trackFunnelStage(placement: FunnelStage) {
  if (!canMeasure() || !funnelStages.includes(placement)) return false;
  window.dispatchEvent(new CustomEvent('crown-site-event', { detail: { event: 'engagement', placement } }));
  return true;
}

export type SiteEvent = 'calculator_use' | 'booking_cta_click' | 'phone_click' | 'booking_form_view'
  | 'booking_start' | 'booking_step_view' | 'booking_step_complete'
  | 'booking_submit' | 'booking_success' | 'booking_error' | 'booking_validation_error';
export type EventOptions = {
  step?: 1 | 2 | 3;
  placement?: 'navigation' | 'footer' | 'content' | 'home_hero' | 'treatment_hero' | 'mobile_bar' | 'treatment_card' | 'landing_hero' | 'landing_offer' | 'landing_form' | 'quote_result' | 'nfc_card';
  error?: 'validation' | 'rate_limited' | 'service' | 'network' | 'unknown';
};

export function trackSiteEvent(event: SiteEvent, locale: string, options: EventOptions = {}) {
  if (!canMeasure()) return false;
  if (event === 'calculator_use') return trackFunnelStage(event);
  try {
    if (typeof window.dispatchEvent === 'function') window.dispatchEvent(new CustomEvent('crown-site-event', { detail: { event, step: options.step, placement: options.placement } }));
    ensureGtag()('event', event, {
      send_to: GOOGLE_TAG_ID,
      site_language: ['hu', 'en', 'de', 'sk'].includes(locale) ? locale : 'hu',
      source_page: externalPage(measurementPage(window.location.pathname)),
      booking_source: externalPage(bookingSource()),
      ...(options.step ? { booking_step: options.step } : {}),
      ...(options.placement ? { cta_location: options.placement } : {}),
      ...(options.error ? { error_type: options.error } : {}),
      // No names, contact details, treatment selections, free text or booking IDs.
    });
    return true;
  } catch { return false; }
}


export function trackVoucherEvent(event: 'begin_checkout' | 'purchase', value: number, transaction?: string) {
  if (!canMeasure() || !isVoucherAmount(value)) return false;
  if (event === 'purchase' && (typeof transaction !== 'string' || !/^[a-f0-9]{32}$/.test(transaction))) return false;
  try {
    ensureGtag()('event', event, {
      send_to: GOOGLE_TAG_ID,
      currency: 'HUF',
      value,
      items: [{ item_id: 'gift_voucher', item_name: 'Crown Dental ajándékutalvány', price: value, quantity: 1 }],
      ...(event === 'purchase' ? { transaction_id: transaction } : {}),
    });
    return true;
  } catch { return false; }
}
