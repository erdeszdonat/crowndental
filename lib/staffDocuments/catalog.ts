import { localDay } from '../analyticsDates';

export const staffDocumentDefinitions = [
  {
    id: 'huto-homerseklet',
    title: 'Hűtőszekrény hőmérsékleti naplója',
    description: 'A kiválasztott hónap minden napjához külön sor tartozik a mért hőmérséklethez.',
    monthly: true,
  },
  {
    id: 'mosasi-naplo',
    title: 'Mosási napló',
    description: '25 bejegyzés a textíliák, a használt szerek, a mosási hőmérséklet és az aláírás rögzítésére.',
    monthly: true,
  },
  {
    id: 'fertotlenitoszer-cimkek',
    title: 'Fertőtlenítőszer-címkék',
    description: '24 kivágható címke. A dátumot, a behatási időt és a gyártási számot kézzel lehet ráírni.',
    monthly: true,
  },
  {
    id: 'orvosi-igazolas',
    title: 'Orvosi beutalás, javaslat és igazolás',
    description: 'Üres nyomtatvány a páciens adataihoz, az orvos bejegyzéséhez, aláírásához és bélyegzőjéhez.',
    monthly: false,
  },
] as const;

export type StaffDocumentKind = typeof staffDocumentDefinitions[number]['id'];

export function currentClinicMonth(now = new Date()): string {
  return localDay(now).slice(0, 7);
}

export function isStaffDocumentMonth(value: string): boolean {
  return /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value);
}
