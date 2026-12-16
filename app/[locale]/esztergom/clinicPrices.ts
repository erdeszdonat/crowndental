export type PriceRow = { name: string; slug?: string; diagnostic?: string; price: string };

// Use the linked service rather than the image ID. Several cards share a photo.
export function clinicServicePrice(href: string, fees: PriceRow[], page: (key: string) => string) {
  if (href.startsWith('/diagnosztika#')) {
    return fees.find(row => row.diagnostic === href.split('#')[1])?.price;
  }
  const slug = href.split('/').pop();
  switch (slug) {
    case 'allapotfelmeres':
    case 'gockutatas':
      return fees.find(row => row.slug === 'allapotfelmeres')?.price;
    case 'implantatum':
    case 'gyerekfogaszat':
    case 'fogsor':
      return page(`${slug}.heroPriceValue`);
    case 'fogfeherites':
    case 'gyokerkezeles':
    case 'fogszabalyozas':
      return `${page(`${slug}.heroPriceLabel`)} · ${page(`${slug}.heroPriceValue`)}`;
    case 'koronak-hidak':
      return fees.find(row => row.slug === slug && /cirkónium|zirconia|zirkon|zirkón/i.test(row.name))?.price;
    default:
      return undefined;
  }
}
