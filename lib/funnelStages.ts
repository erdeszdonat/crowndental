export const funnelStages = [
  'calculator_use', 'voucher_ribbon', 'voucher_feature', 'voucher_confirmation', 'voucher_menu',
  'voucher_form_start', 'voucher_pay_attempt', 'voucher_pay_error', 'voucher_checkout', 'voucher_paid',
] as const;
export type FunnelStage = typeof funnelStages[number];
