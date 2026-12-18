import type { QuoteItem } from './quotePricing';

// Show the multiplication beside the existing line total. The only lines
// carrying a tooth count are extractions that were priced per tooth.
export function extractionBreakdown(item: QuoteItem, formatter: Intl.NumberFormat) {
  const { quantity, ourPriceMin, ourPriceMax } = item;
  if (!quantity || !Number.isSafeInteger(quantity) || quantity < 2 || quantity > 100
    || item.manualReview || item.includedInPackage || !ourPriceMin || ourPriceMin !== ourPriceMax
    || ourPriceMin % quantity !== 0) return '';
  return `${quantity} × ${formatter.format(ourPriceMin / quantity)} = `;
}

export const quoteResultCopy = {
  hu: {
    title: 'Azonnali, tájékoztató kalkuláció',
    total: 'Várható teljes költség', saving: 'Várható különbség a feltöltött ajánlathoz képest',
    free: 'Díjmentes', included: 'A csontpótlás díja tartalmazza',
    pending: 'Ár személyes konzultáción pontosítható',
    disclaimer: 'Ez az azonnali, automatikus tájékoztató nem minősül ajánlattételnek vagy diagnózisnak. Személyre szabott kezelési tervet és árajánlatot kizárólag személyes vizsgálat és konzultáció után adunk.',
    details: 'Általános fogorvosnál az egyszerű foghúzás, így a műtét nélküli bölcsességfog-húzás is 35 000 Ft foganként. Szájsebésznél a fogeltávolítás és a szokásos műtéti bölcsességfog-eltávolítás díja foganként 55 000 Ft. Ez az implantációval egy ülésben is külön tétel. Ha a szájsebész a vizsgálat után nagy műtétet tart szükségesnek, a díjat előre egyeztetjük. A csontpótlásra, a membránra, az arcüregemelésre és a felépítményekre egyedi ajánlatot adunk. Az összehasonlításban az Alpha Bio implantátum 180 000 Ft, a DIO 240 000 Ft.',
    book: 'Foglalok időpontot konzultációra',
    next: 'Beszéljük át személyesen a lehetőségeket és a pontos kezelési tervet.',
  },
  en: {
    title: 'Instant indicative estimate',
    total: 'Estimated total cost', saving: 'Estimated difference from your uploaded quote',
    free: 'Free of charge', included: 'Included in the bone graft fee',
    pending: 'Price to be confirmed at an in-person consultation',
    disclaimer: 'This instant automated estimate is for information only and does not constitute an offer or a diagnosis. We provide an individual treatment plan and a quote only after an in-person examination and consultation.',
    details: 'Simple extraction by a general dentist costs HUF 35,000 per tooth, including non-surgical wisdom tooth removal. An oral surgeon charges HUF 55,000 per tooth, including standard wisdom tooth surgery. We list extractions separately even when placing an implant at the same visit. If the surgeon determines after examination that major surgery is needed, we agree the fee in advance. We quote bone grafts, membranes, sinus lifts and implant abutments individually. We use Alpha Bio (HUF 180,000) for comparison unless DIO (HUF 240,000) is specified.',
    book: 'Book a consultation', next: 'Discuss your options and a detailed treatment plan with us in person.',
  },
  sk: {
    title: 'Okamžitá orientačná kalkulácia',
    total: 'Predpokladané celkové náklady', saving: 'Odhadovaný rozdiel oproti nahranej ponuke',
    free: 'Bezplatne', included: 'V cene kostnej augmentácie',
    pending: 'Cenu upresníme pri osobnej konzultácii',
    disclaimer: 'Táto okamžitá automatická kalkulácia je len informatívna a nepredstavuje cenovú ponuku ani diagnózu. Individuálny liečebný plán a cenovú ponuku poskytujeme až po osobnom vyšetrení a konzultácii.',
    details: 'Jednoduchá extrakcia u všeobecného zubného lekára stojí 35 000 HUF za zub vrátane nechirurgickej extrakcie zuba múdrosti. U stomatochirurga je cena 55 000 HUF za zub vrátane bežnej chirurgickej extrakcie zuba múdrosti. Extrakciu účtujeme samostatne aj pri zavedení implantátu počas tej istej návštevy. Ak stomatochirurg po vyšetrení určí, že je potrebný rozsiahlejší zákrok, cenu dohodneme vopred. Na kostnú augmentáciu, membránu, sinus lift a nadstavby pripravíme individuálnu ponuku. Na porovnanie používame cenu implantátu Alpha Bio (180 000 HUF), pri výslovne uvedenom DIO cenu 240 000 HUF.',
    book: 'Objednať sa na konzultáciu', next: 'Osobne spolu preberieme možnosti a presný liečebný plán.',
  },
  de: {
    title: 'Sofortige orientierende Kostenberechnung',
    total: 'Voraussichtliche Gesamtkosten', saving: 'Geschätzte Differenz zum hochgeladenen Angebot',
    free: 'Kostenfrei', included: 'Im Preis für den Knochenaufbau enthalten',
    pending: 'Preis wird bei der persönlichen Beratung geklärt',
    disclaimer: 'Diese sofortige automatische Berechnung dient nur zur Information und stellt weder ein Angebot noch eine Diagnose dar. Einen individuellen Behandlungsplan und ein Angebot erstellen wir erst nach einer persönlichen Untersuchung und Beratung.',
    details: 'Beim Allgemeinzahnarzt kostet eine einfache Zahnentfernung 35.000 HUF pro Zahn, auch bei Weisheitszähnen ohne Operation. Beim Oralchirurgen sind es 55.000 HUF pro Zahn, auch bei einer regulären Weisheitszahnoperation. Die Zahnentfernung wird auch bei einer Implantation im selben Termin gesondert berechnet. Stellt der Oralchirurg nach der Untersuchung fest, dass ein größerer Eingriff nötig ist, vereinbaren wir den Preis im Voraus. Für Knochenaufbau, Membranen, Sinuslift und Implantataufbauten erhalten Sie ein individuelles Angebot. Wir vergleichen mit Alpha Bio (180.000 HUF), bei ausdrücklich genanntem DIO mit 240.000 HUF.',
    book: 'Beratungstermin vereinbaren', next: 'Besprechen Sie mit uns persönlich Ihre Möglichkeiten und den genauen Behandlungsplan.',
  },
};
