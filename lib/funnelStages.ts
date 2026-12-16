export const funnelStages = [
  'article_related', 'article_prices', 'article_treatment', 'treatment_prices',
  'calculator_use', 'voucher_ribbon', 'voucher_feature', 'voucher_confirmation', 'voucher_menu',
  'voucher_form_start', 'voucher_pay_attempt', 'voucher_pay_error', 'voucher_checkout', 'voucher_paid',
] as const;
export type FunnelStage = typeof funnelStages[number];

// Only the kind of navigation is measured. Never include a topic, query, or URL.
export function discoveryStage(from: string, to: string, hash: string): FunnelStage | undefined {
  const local = (path: string) => path.replace(/^\/(hu|en|de|sk)(?=\/)/, '').replace(/\/$/, '');
  const source = local(from);
  const target = local(to);
  const prices = target === '/kezelesek' && hash.length > 1;
  if (/^\/blog\/[^/]+$/.test(source)) {
    if (prices) return 'article_prices';
    if (source !== target && /^\/blog\/[^/]+$/.test(target)) return 'article_related';
    if (/^\/(kezelesek\/[^/]+|diagnosztika|hollywood-mosoly)$/.test(target)) return 'article_treatment';
  }
  if (prices && /^\/kezelesek\/[^/]+$/.test(source)) return 'treatment_prices';
}
