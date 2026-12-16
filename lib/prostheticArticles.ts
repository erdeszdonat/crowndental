import { patientGuideLinks, upperDenturePriceGuideSlug } from './patientGuideLinks';
import type { EstimateSelection } from './prostheticEstimate';

const removable = { kind: 'fogsor', material: 'composite', jaw: 'upper' } as const;
const retained = { kind: 'fogsor', material: 'retained' } as const;
const implant = { kind: 'implantatum', brand: 'compare', count: 1 } as const;

// Only reviewed article groups qualify. In particular, a mention of an implant
// in a hygiene or orthodontic guide is not an invitation to price a new one.
const articleDefaults = new Map<string, EstimateSelection>([
  [upperDenturePriceGuideSlug, removable],
  ['mennyibe-kerul-mufogsor-magyarorszagon-2026-arkalauz', removable],
  ['uj-mosoly-varakozas-nelkul-minden-a-modern-fogsoro', removable],
  ['szajpadlas-nelkuli-fogsor-kenyelmesebb-megoldas-teljes-foghiany-eseten', { kind: 'fogsor', material: 'unsure' }],
  [patientGuideLinks.dentures.slug, { kind: 'fogsor', material: 'reline' }],
  ['a-felpattinthato-fogsor-modern-megoldas-a-hianyzo-fogak-potlasara', retained],
  ['fix-fogsor-4-implantatummal-teljes-attekintes-az-all-on-4-arakrol-es-lehetosegekrol', retained],
  ['fogimplantatum-magyarorszagon-arak-elonyok-kulfoldi-pacienseknek', implant],
  ['a-fogpotlas-implantacio-folyamata-es-lehetosegei-teljes-utmutato', implant],
  ['fogimplantatum-igen-vagy-nem', implant],
]);

export function articleEstimate(huSlug: string) {
  return articleDefaults.get(huSlug);
}
