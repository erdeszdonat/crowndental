import type { SupportedLocale } from './seo';

export const laserNames = {
  hu: { 'lagylezer-terapia': 'Lágylézer-terápia', apdt: 'Antimikrobiális fotodinámiás terápia (aPDT)' },
  sk: { 'lagylezer-terapia': 'Nízkointenzívna laserová terapia', apdt: 'Antimikrobiálna fotodynamická terapia (aPDT)' },
  en: { 'lagylezer-terapia': 'Low-level laser therapy', apdt: 'Antimicrobial photodynamic therapy (aPDT)' },
  de: { 'lagylezer-terapia': 'Softlasertherapie', apdt: 'Antimikrobielle photodynamische Therapie (aPDT)' },
} as const;

export const laserSlugs = ['lagylezer-terapia', 'apdt'] as const;
export type LaserSlug = typeof laserSlugs[number];

// Crown Dental, 2026-12-15. Times are appointment slots, not exposure times.
export const laserPrices = {
  afta: 8000, herpesz: 8000, nyalkahartya: 8000, fogsor: 8000, fogszabalyozo: 8000,
  inygyulladas: 12500, fogagy: 16000,
  foghuzas: 8000, bolcsessegfog: 8000, implantacio: 8000, csontpotlas: 8000, 'mutet-utan': 8000,
  rovid: 5000,
  '1-3-fog': 14900, kvadrans: 19900, allcsont: 29900, teljes: 59900,
} as const;
export type LaserId = keyof typeof laserPrices;
export const laserMinutes = {
  afta: 10, herpesz: 10, nyalkahartya: 10, fogsor: 10, fogszabalyozo: 10,
  inygyulladas: 15, fogagy: 20,
  foghuzas: 10, bolcsessegfog: 10, implantacio: 10, csontpotlas: 10, 'mutet-utan': 10,
  rovid: 5,
  '1-3-fog': 15, kvadrans: 20, allcsont: 30, teljes: 60,
} as const satisfies Record<LaserId, number>;

const names: Record<SupportedLocale, Record<LaserId, string>> = {
  hu: {
    afta: 'Afta lézeres kezelése', herpesz: 'Ajakherpesz lézeres kezelése',
    nyalkahartya: 'Szájnyálkahártya-sérülés lézeres kezelése', fogsor: 'Fogsor okozta feltörés lézeres kezelése',
    fogszabalyozo: 'Fogszabályozó okozta nyálkahártya-sérülés kezelése',
    inygyulladas: 'Ínygyulladás kiegészítő lézeres kezelése', fogagy: 'Fogágybetegség kiegészítő lézeres kezelése állcsontonként',
    foghuzas: 'Foghúzás utáni lézerterápia', bolcsessegfog: 'Bölcsességfog-eltávolítás utáni lézerterápia',
    implantacio: 'Implantáció utáni sebgyógyulás támogatása', csontpotlas: 'Csontpótlás utáni sebgyógyulás támogatása',
    'mutet-utan': 'Szájsebészeti műtét utáni lézerterápia', rovid: 'Más kezeléshez kapcsolódó rövid lézerterápia',
    '1-3-fog': 'aPDT-kezelés – 1–3 fog', kvadrans: 'aPDT-kezelés – egy kvadráns',
    allcsont: 'aPDT-kezelés – egy állcsont', teljes: 'aPDT-kezelés – teljes fogazat',
  },
  en: {
    afta: 'Laser treatment for a mouth ulcer (aphtha)', herpesz: 'Laser treatment for a cold sore',
    nyalkahartya: 'Laser treatment for an injury inside the mouth', fogsor: 'Sore spot caused by a denture',
    fogszabalyozo: 'Mouth irritation caused by braces',
    inygyulladas: 'Additional laser therapy for gingivitis', fogagy: 'Additional laser therapy for periodontitis, per arch',
    foghuzas: 'Laser therapy after tooth extraction', bolcsessegfog: 'Laser therapy after wisdom tooth removal',
    implantacio: 'Healing support after implant placement', csontpotlas: 'Healing support after bone grafting',
    'mutet-utan': 'Laser therapy after oral surgery', rovid: 'Short laser session during another treatment only',
    '1-3-fog': 'aPDT for 1–3 teeth', kvadrans: 'aPDT for one quadrant',
    allcsont: 'aPDT for one arch', teljes: 'aPDT for all teeth',
  },
  sk: {
    afta: 'Laserové ošetrenie afty', herpesz: 'Laserové ošetrenie oparu na pere',
    nyalkahartya: 'Laserové ošetrenie poranenej sliznice úst', fogsor: 'Otlak od zubnej náhrady',
    fogszabalyozo: 'Poranenie sliznice od zubného strojčeka',
    inygyulladas: 'Doplnková laserová liečba zápalu ďasien', fogagy: 'Doplnková laserová liečba parodontitídy za jeden zubný oblúk',
    foghuzas: 'Laserová terapia po extrakcii zuba', bolcsessegfog: 'Laserová terapia po odstránení zuba múdrosti',
    implantacio: 'Podpora hojenia po zavedení implantátu', csontpotlas: 'Podpora hojenia po doplnení kosti',
    'mutet-utan': 'Laserová terapia po chirurgickom zákroku v ústach', rovid: 'Krátka laserová terapia len pri inom ošetrení',
    '1-3-fog': 'aPDT – 1 až 3 zuby', kvadrans: 'aPDT – jeden kvadrant',
    allcsont: 'aPDT – jeden zubný oblúk', teljes: 'aPDT – celý chrup',
  },
  de: {
    afta: 'Laserbehandlung einer Aphte', herpesz: 'Laserbehandlung bei Lippenherpes',
    nyalkahartya: 'Laserbehandlung bei Verletzungen der Mundschleimhaut', fogsor: 'Druckstelle durch eine Zahnprothese',
    fogszabalyozo: 'Schleimhautverletzung durch eine Zahnspange',
    inygyulladas: 'Ergänzende Lasertherapie bei Zahnfleischentzündung', fogagy: 'Ergänzende Lasertherapie bei Parodontitis pro Kiefer',
    foghuzas: 'Lasertherapie nach einer Zahnentfernung', bolcsessegfog: 'Lasertherapie nach einer Weisheitszahnentfernung',
    implantacio: 'Unterstützung der Wundheilung nach Implantation', csontpotlas: 'Unterstützung der Wundheilung nach Knochenaufbau',
    'mutet-utan': 'Lasertherapie nach oralchirurgischen Eingriffen', rovid: 'Kurze Lasertherapie nur bei einer anderen Behandlung',
    '1-3-fog': 'aPDT für 1–3 Zähne', kvadrans: 'aPDT für einen Quadranten',
    allcsont: 'aPDT für einen Kiefer', teljes: 'aPDT für das gesamte Gebiss',
  },
};

export const apdtIds = ['1-3-fog', 'kvadrans', 'allcsont', 'teljes'] as const satisfies readonly LaserId[];
const isApdt = (id: LaserId) => apdtIds.some(area => area === id);

export function laserFees(locale: SupportedLocale, slug: LaserSlug) {
  return (Object.keys(laserPrices) as LaserId[])
    .filter(id => isApdt(id) === (slug === 'apdt'))
    .map(id => ({ id, name: names[locale][id], price: laserPrices[id], minutes: laserMinutes[id] }));
}

export function laserFee(locale: SupportedLocale, amount: number) {
  const value = new Intl.NumberFormat(locale, { useGrouping: true }).format(amount);
  return value + (locale === 'hu' ? ' Ft' : ' HUF');
}

export function laserBookingPath(id: LaserId) {
  if (id === 'rovid') return '/kezelesek/lagylezer-terapia#rovid';
  if (id === 'afta') return '/idopont?kezeles=afta';
  return '/idopont?kezeles=' + (isApdt(id) ? 'apdt' : 'lagylezer') + '&terulet=' + id;
}
