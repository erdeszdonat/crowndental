// The same anchors are rendered in each language, including on direct visits.
const sections: Readonly<Record<string, string>> = {
  allapotfelmeres: 'diagnosztika', fogtomes: 'diagnosztika', gockutatas: 'diagnosztika',
  foghuzas: 'diagnosztika', gyokerkezeles: 'gyokerkezeles',
  fogfeherites: 'esztetika', 'esztetikai-fogaszat': 'esztetika',
  fogko: 'esztetika', 'air-polishing': 'esztetika', itop: 'esztetika',
  'itop-kontroll': 'esztetika', 'premium-biofilm-terapia': 'esztetika',
  fogsor: 'fogpotlas', 'koronak-hidak': 'fogpotlas', 'fogtechnikai-megoldasok': 'fogpotlas',
  szajsebeszet: 'szajsebeszet', implantatum: 'szajsebeszet',
  fogszabalyozas: 'gyermek', gyerekfogaszat: 'gyermek',
  'direkt-hej': 'hejak', 'indirekt-hej': 'hejak', 'hollywood-mosoly': 'hejak',
  diagnosztika: 'diagnosztika', panorama: 'diagnosztika', cbct: 'diagnosztika',
  kisrontgen: 'diagnosztika', telerontgen: 'diagnosztika',
  afta: 'lagylezer-terapia', lagylezer: 'lagylezer-terapia', apdt: 'apdt',
};

export function priceSection(treatment?: string): string {
  return treatment && Object.hasOwn(sections, treatment) ? sections[treatment] : 'arlista';
}
