const links = {
  hu: { fogsor: 'Fogsorár-kalkulátor', implantatum: 'Implantátumár-kalkulátor' },
  sk: { fogsor: 'Kalkulačka ceny protézy', implantatum: 'Kalkulačka ceny implantátu' },
  en: { fogsor: 'Denture cost calculator', implantatum: 'Dental implant cost calculator' },
  de: { fogsor: 'Kostenrechner für Zahnprothesen', implantatum: 'Kostenrechner für Zahnimplantate' },
};

export function estimateLink(locale: string, kind: 'fogsor' | 'implantatum') {
  return links[locale === 'en' || locale === 'sk' || locale === 'de' ? locale : 'hu'][kind];
}
