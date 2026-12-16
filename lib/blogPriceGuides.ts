import { upperDenturePriceGuideSlug } from './patientGuideLinks';

export const crownQuoteGuideSlug = 'dental-crown-cost-2026-complete-price-guide';

type Fee = { feeId?: string; name: string; price: string };
export function crownGuideFees(categories: Array<{ id: string; items: Fee[] }>) {
  const fees = categories.find(category => category.id === 'fogpotlas')?.items ?? [];
  const metal = fees.find(item => item.feeId === 'metal-ceramic-crown');
  const zirconia = fees.find(item => item.feeId === 'zirconia-crown');
  if (metal?.price && zirconia?.price) return { metal, zirconia };
}

export function priceGuideMetadata(locale: string, slug: string, fees?: ReturnType<typeof crownGuideFees>) {
  if (locale === 'en' && slug === crownQuoteGuideSlug) return {
    title: 'Dental crown quote in Hungary – cost per tooth | Crown Dental',
    description: fees
      ? `In Esztergom, a metal-ceramic crown costs ${fees.metal.price} per tooth and a zirconia crown ${fees.zirconia.price}. Your final quote depends on a dental examination.`
      : 'Compare metal-ceramic and zirconia crowns in Esztergom. See what affects the total cost and how to get an itemised quote after a dental examination.',
  };
  if (locale === 'hu' && slug === upperDenturePriceGuideSlug) return {
    title: 'Felső cuppanós fogsor ára – van külön díj a szilikonos alábélelésre?',
    description: 'Mennyibe kerül az új felső fogsor és a meglévő fogsor alábélelése? Szilikonos alábélelésre nincs külön ár az árlistán. Vizsgálat után kérhet tételes ajánlatot.',
  };
}

// The original guide deliberately omitted figures. Only update that sentence
// while the CMS still contains it, leaving the rest of the paragraph and its marks intact.
export function crownGuideContent(content: unknown[] = []) {
  const oldSentence = 'Dental fees and materials may change over time, so this article deliberately avoids a figure that could become misleading.';
  return content.map(value => {
    const block = value as { children?: Array<{ text?: string }> };
    if (!block?.children?.some(span => span.text?.includes(oldSentence))) return value;
    return {
      ...block,
      children: block.children.map(span => span.text?.includes(oldSentence)
        ? { ...span, text: span.text.replace(oldSentence, 'Ask which fees in your quote are per tooth and which apply to the whole visit.') }
        : span),
    };
  });
}
