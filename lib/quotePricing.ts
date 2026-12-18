// Prices are applied by the server, never supplied by the AI extractor.
function cleanText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, maxLength) : '';
}

export const PRICE_LIST: Record<string, string> = {
  'Elő-vizsgálat, írásos vélemény, góckutatás, kezelési terv': '10 000 Ft', 'Tömés': '30 000–35 000 Ft',
  'Foghúzás': '35 000 Ft', 'Röntgen felvétel (kisröntgen)': '5 000 Ft', 'Panoráma röntgen': '8 000 Ft',
  'Teleröntgen': '10 000 Ft', '3D CT felvétel': '20 000 Ft', 'Gyökértömés (egy gyökerű)': '25 000 Ft', 'Gyökértömés (két gyökerű)': '30 000 Ft',
  'Gyökértömés (három gyökerű)': '33 000 Ft', 'Gyökértömés eltávolítása': '20 000 Ft', 'Gyökérkezelés alkalmanként': '10 000 Ft',
  'Fogkőeltávolítás (állcsontonként)': '15 000 Ft',
  'Fogkőeltávolítás és air polishing (állcsontonként)': '20 000 Ft',
  'Prémium biofilm-terápia (állcsontonként)': '25 000 Ft', 'Fogfehérítés otthoni (fogívenként)': '30 000 Ft',
  'Fogfehérítés rendelői lámpás (fogívenként)': '45 000 Ft', 'Ideiglenes korona (rövidtávú)': '6 000 Ft',
  'Ideiglenes korona (hosszútávú)': '15 000 Ft', 'Fémkerámia korona': '55 000 Ft', 'Cirkónium korona (fémmentes)': '65 000 Ft',
  'Egyéni fogszínek készítése (foganként)': '15 000 Ft', 'Kivehető fogsor (kompozit)': '110 000 Ft', 'Fémlemezes fogsor': '200 000 Ft',
  'Régi híd eltávolítása (pillérenként)': '12 000 Ft', 'Fogsor alábélelés': '25 000 Ft',
  'Egyszerű bölcsességfog-eltávolítás': '35 000 Ft',
  'Szájsebészi fogeltávolítás': '55 000 Ft', 'Műtéti bölcsességfog-eltávolítás': '55 000 Ft',
  'Gyökércsúcs rezekció': '55 000 Ft', 'DIO Implantátum': '240 000 Ft',
  'ALPHA BIO Implantátum': '180 000 Ft',
  'Nagy műtéti díj': 'Díjmentes', 'Gyógyulási csavar': 'Díjmentes', 'Technikai analóg': 'Díjmentes',
  'Digitális szkennelés': 'Díjmentes', 'Csavarfurat fedése': 'Díjmentes', 'Tömés tejfogakba': '15 000 Ft',
  'Barázdazárás': '15 000 Ft', 'Rögzített készülék': '190 000–285 000 Ft', 'Kivehető készülék': '65 000–155 000 Ft',
  'Rögzített készülék aktiválása': '10 000–15 000 Ft', 'Kivehető készülék aktiválása': '5 000–8 000 Ft',
};

export type QuoteItem = {
  name: string;
  competitorPrice: number;
  ourPriceMin: number | null;
  ourPriceMax: number | null;
  manualReview: boolean;
  includedInPackage?: boolean;
  priceListKey?: string;
  quantity?: number;
};
export type QuoteResult = {
  items: QuoteItem[];
  competitorTotal: number;
  ourTotalMin: number | null;
  ourTotalMax: number | null;
  savingsMin: number | null;
  savingsMax: number | null;
  requiresManualReview: boolean;
};
type ExtractedQuoteItem = { name: string; competitorPrice: number; quantity: number; priceListKey: string };

export function priceListRange(key: string): { min: number; max: number } | null {
  const configured = Object.hasOwn(PRICE_LIST, key) ? PRICE_LIST[key] : undefined;
  if (!configured) return null;
  if (configured === 'Díjmentes') return { min: 0, max: 0 };
  const amounts = (configured.match(/\d[\d\s\u00a0]*/g) || [])
    .map((value) => Number(value.replace(/[\s\u00a0]/g, '')))
    .filter((value) => Number.isSafeInteger(value) && value > 0);
  if (amounts.length < 1 || amounts.length > 2) return null;
  return { min: Math.min(...amounts), max: Math.max(...amounts) };
}

function buildQuoteResult(items: QuoteItem[]): QuoteResult | null {
  if (items.length < 1 || items.length > 100) return null;
  const competitorTotal = items.reduce((sum, item) => sum + item.competitorPrice, 0);
  if (!Number.isSafeInteger(competitorTotal) || competitorTotal > 100_000_000) return null;
  const requiresManualReview = items.some((item) => item.manualReview);
  if (requiresManualReview) {
    return {
      items, competitorTotal, ourTotalMin: null, ourTotalMax: null,
      savingsMin: null, savingsMax: null, requiresManualReview: true,
    };
  }
  const ourTotalMin = items.reduce((sum, item) => sum + (item.ourPriceMin || 0), 0);
  const ourTotalMax = items.reduce((sum, item) => sum + (item.ourPriceMax || 0), 0);
  if (!Number.isSafeInteger(ourTotalMin) || !Number.isSafeInteger(ourTotalMax) || ourTotalMax > 100_000_000) return null;
  const hasGuaranteedSaving = competitorTotal > ourTotalMax;
  return {
    items,
    competitorTotal,
    ourTotalMin,
    ourTotalMax,
    savingsMin: hasGuaranteedSaving ? competitorTotal - ourTotalMax : null,
    savingsMax: hasGuaranteedSaving ? competitorTotal - ourTotalMin : null,
    requiresManualReview: false,
  };
}

// Archived comparisons may still use the former public keys. A consultation
// item must not leak its old fee through line items, savings or the total.
const consultationOnly = new Set([
  'Implantátumfelépítmény', 'Multi-unit felépítmény', 'Bölcsességfog eltávolítása',
  'Foghúzás műtéttel', 'Nagy műtéti bölcsességfog-eltávolítás', 'Csontpótlás', 'Csontpótlás membránnal',
  'Csontpótlás membránnal és sinus lifttel', 'Membrán', 'Arcüregemelés (sinus lift)',
]);

const extractionKeys = new Set([
  'Foghúzás', 'Egyszerű bölcsességfog-eltávolítás', 'Szájsebészi fogeltávolítás', 'Műtéti bölcsességfog-eltávolítás',
]);

function hasImplantFixture(items: unknown[]) {
  return items.some(item => {
    const key = (item as { priceListKey?: unknown } | null)?.priceListKey;
    return key === 'ALPHA BIO Implantátum' || key === 'DIO Implantátum';
  });
}

function individualQuote(name: string, key: string, withImplant: boolean) {
  if (consultationOnly.has(key) || !Object.hasOwn(PRICE_LIST, key)) return true;
  const text = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-‐‑–]/g, ' ');
  if (/csontpotlas|membran|sinus[ -]?lift|arcuregemel|bone graft|knochenaufbau|kostn[aey] augment|doplnenie kosti/.test(text)) return true;
  if (key !== 'Gyógyulási csavar' && /felepitmeny|multi[ -]?unit|implantatum fej|implantataufbau|standardaufbau|nadstavb|nadstavec|abutment(?! (?:tooth|teeth))/.test(text)) return true;
  const tooth = text.replace(/\bnem bolcsessegfog\b|\bnon wisdom\b|\bkein weisheitszahn\b|\bnie zub mudrosti\b/g, '');
  const wisdom = /bolcsesseg|wisdom|weisheits|mudrosti|osmick/.test(tooth);
  const removal = /(?:fog|gyoker)(?:ak|ek|at|et)?\s*(?:huzas|eltavolit)|extrak|extract|tooth removal|teeth removal|removal of (?:a )?(?:tooth|teeth)|zahnentfernung|zahn ziehen|odstranenie zub|vytrhnutie zub/.test(text);
  // An implant procedure fee may be waived, never the extraction itself.
  if (key === 'Nagy műtéti díj' && !withImplant) return true;
  if (!extractionKeys.has(key)) return wisdom || removal;
  if (!wisdom && !removal) return true;
  if (/\bnagy(?:obb)?\b|nagymutet|nehezitett|kiemelt|bonyolult|impakt|impact|retinier|retinov|bennrekedt|komplik|kompliz|complicat|complex|komplex|major|extensive|schwierig|aufwendig|umfangreich|gro(?:ss|ß)|velk[yae]|narocn|rozsiah/.test(text)) return true;

  // Preserve the difference between the provider and the operation itself.
  // E.g. a non-surgical extraction by an oral surgeon still uses the surgeon rate.
  const method = text.replace(/mutet nelkul|feltaras nelkul|nem muteti|non ?surgical|without surgery|ohne (?:operation|op|chirurgischen eingriff)|nicht ?chirurgisch\w*|nechirurgick\w*|bez (?:operacie|chirurgickeho zakroku)/g, '');
  const simple = method !== text || /egyszeru|simple|einfach|jednoduch/.test(method);
  const provider = /szajsebesz\w*|oral surgeon|oralchirurg\w*|kieferchirurg\w*|stomatochirurg\w*|zubn\w+ chirurg\w*|u chirurga/;
  const surgeon = provider.test(method);
  const operation = /mutet|sebesz|feltaras|surg|chirurg|operativ|operation|operaci|operacn/.test(method.replace(provider, ''));
  const sameSession = /implant|beultet/.test(text) && /egy ules|(?:azonos|ugyanazon) (?:az? )?ules|egyidej|egy idoben|ugyanabban|implantaciokor|implantacio alkalmaval|same (?:visit|session|appointment)|at (?:the )?implant (?:placement|appointment)|gleichzeitig|selben sitzung|bei der implantation|rovnakom sedeni|tom istom sedeni|pri implantacii/.test(text);
  if (/implant|beultet/.test(text) && !(sameSession && withImplant)) return true;
  if (simple && operation) return true;
  switch (key) {
    case 'Foghúzás': return wisdom || surgeon || operation || sameSession;
    case 'Egyszerű bölcsességfog-eltávolítás': return !wisdom || !simple || surgeon || operation || sameSession;
    case 'Szájsebészi fogeltávolítás': return !(surgeon || operation || sameSession) || (wisdom && !simple);
    case 'Műtéti bölcsességfog-eltávolítás': return !wisdom || !operation;
    default: return true;
  }
}

export function validateQuoteResult(value: unknown): QuoteResult | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as { items?: unknown; currency?: unknown; documentTotal?: unknown };
  if (typeof candidate.currency !== 'string' || candidate.currency.trim().toUpperCase() !== 'HUF') return null;
  if (!Array.isArray(candidate.items) || candidate.items.length < 1 || candidate.items.length > 100) return null;
  const withImplant = hasImplantFixture(candidate.items);
  const items: QuoteItem[] = [];
  for (const raw of candidate.items) {
    if (!raw || typeof raw !== 'object') return null;
    const item = raw as Partial<ExtractedQuoteItem>;
    const name = cleanText(item.name, 160);
    const competitorPrice = item.competitorPrice;
    const quantity = item.quantity;
    const priceListKey = cleanText(item.priceListKey, 160);
    if (!name || typeof competitorPrice !== 'number' || !Number.isSafeInteger(competitorPrice) || competitorPrice < 0 || competitorPrice > 100_000_000 || typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100) return null;
    const unitRange = individualQuote(name, priceListKey, withImplant) ? null : priceListRange(priceListKey);
    const ourPriceMin = unitRange ? unitRange.min * quantity : null;
    const ourPriceMax = unitRange ? unitRange.max * quantity : null;
    if ((ourPriceMin !== null && ourPriceMin > 100_000_000) || (ourPriceMax !== null && ourPriceMax > 100_000_000)) return null;
    items.push({ name, quantity: extractionKeys.has(priceListKey) ? quantity : undefined,
      competitorPrice, ourPriceMin, ourPriceMax, manualReview: unitRange === null, priceListKey,
      includedInPackage: false });
  }
  const result = buildQuoteResult(items);
  if (candidate.documentTotal !== null && candidate.documentTotal !== undefined
    && (typeof candidate.documentTotal !== 'number' || !Number.isSafeInteger(candidate.documentTotal)
      || candidate.documentTotal !== result?.competitorTotal)) return null;
  return result;
}

export function validateStoredQuoteResult(value: unknown): QuoteResult | null {
  let parsedItems = value;
  if (typeof parsedItems === 'string') {
    try {
      parsedItems = JSON.parse(parsedItems);
    } catch {
      return null;
    }
  }

  if (!Array.isArray(parsedItems) || parsedItems.length < 1 || parsedItems.length > 100) return null;
  const items: QuoteItem[] = [];
  const withImplant = hasImplantFixture(parsedItems);

  for (const raw of parsedItems) {
    if (!raw || typeof raw !== 'object') return null;
    const item = raw as Record<string, unknown>;
    if (typeof item.name !== 'string' || item.name.trim().length > 240) return null;
    const name = cleanText(item.name, 240);
    const competitorPrice = item.competitorPrice;
    const ourPriceMin = item.ourPriceMin;
    const ourPriceMax = item.ourPriceMax;
    const minIsValid = ourPriceMin === null || (
      typeof ourPriceMin === 'number' && Number.isSafeInteger(ourPriceMin) && ourPriceMin >= 0 && ourPriceMin <= 100_000_000
    );
    const maxIsValid = ourPriceMax === null || (
      typeof ourPriceMax === 'number' && Number.isSafeInteger(ourPriceMax) && ourPriceMax >= 0 && ourPriceMax <= 100_000_000
    );
    if (
      !name
      || typeof competitorPrice !== 'number'
      || !Number.isSafeInteger(competitorPrice)
      || competitorPrice < 0
      || competitorPrice > 100_000_000
      || !minIsValid
      || !maxIsValid
      || (ourPriceMin === null) !== (ourPriceMax === null)
      || (typeof ourPriceMin === 'number' && typeof ourPriceMax === 'number' && ourPriceMin > ourPriceMax)
    ) return null;
    // Recompute the public result without modifying the historical record.
    const priceListKey = cleanText(item.priceListKey, 160);
    // Historical extraction prices were different. Never replay a superseded
    // tariff or guess the number of teeth from a stored total.
    const quantity = item.quantity;
    if (quantity !== undefined && (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100)) return null;
    const extractionFee = extractionKeys.has(priceListKey) ? priceListRange(priceListKey) : null;
    const staleFee = extractionFee !== null && (quantity === undefined
      || ourPriceMin !== quantity * extractionFee.min || ourPriceMax !== quantity * extractionFee.max);
    const privateFee = staleFee || individualQuote(name, priceListKey, withImplant) || item.includedInPackage === true;
    items.push({
      name,
      quantity: extractionFee ? quantity : undefined,
      competitorPrice,
      ourPriceMin: !privateFee && typeof ourPriceMin === 'number' ? ourPriceMin : null,
      ourPriceMax: !privateFee && typeof ourPriceMax === 'number' ? ourPriceMax : null,
      manualReview: privateFee || ourPriceMin === null,
      includedInPackage: false,
      priceListKey,
    });
  }
  return buildQuoteResult(items);
}

