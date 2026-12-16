import { parseEstimate, type EstimateSelection } from './prostheticEstimate';

// One client-side navigation in this tab only. No persisted draft or URL payload.
const transferLifetime = 60_000;
let pending: { selection: EstimateSelection; at: number; timer: number } | null = null;

function clearTransfer() {
  if (!pending) return;
  window.clearTimeout(pending.timer);
  window.removeEventListener('pagehide', clearTransfer);
  window.removeEventListener('popstate', clearTransfer);
  pending = null;
}

/** Call from Next Link.onNavigate, never just from viewing or editing the calculator. */
export function prepareEstimateTransfer(selection: EstimateSelection) {
  if (typeof window === 'undefined') return;
  clearTransfer();
  const parsed = parseEstimate(selection);
  if (!parsed) return;
  pending = { selection: { ...parsed }, at: Date.now(), timer: window.setTimeout(clearTransfer, transferLifetime) };
  window.addEventListener('pagehide', clearTransfer);
  window.addEventListener('popstate', clearTransfer);
}

export function takeEstimateTransfer(treatment: string | undefined): EstimateSelection | null {
  const current = pending;
  clearTransfer();
  if (!current || current.selection.kind !== treatment) return null;
  const age = Date.now() - current.at;
  if (age < 0 || age >= transferLifetime) return null;
  const { pathname, search, hash } = window.location;
  if (!/^\/(?:en\/|sk\/|de\/)?idopont\/?$/.test(pathname) || hash !== '#kalkulacio') return null;
  const choices = new URLSearchParams(search).getAll('kezeles');
  return choices.length === 1 && choices[0] === treatment ? current.selection : null;
}
