import { laserNames, laserFee, laserMinutes, laserPrices } from './laserPrices';
import type { SupportedLocale } from './seo';

export function laserNavigation(locale: SupportedLocale) {
  const aphthaFee = laserFee(locale, laserPrices.afta);
  const localFee = laserFee(locale, laserPrices['1-3-fog']);
  const time = laserMinutes.afta;
  const copy = {
    hu: {
      headline: 'Fáj az afta evés közben?',
      lead: 'Közvetlenül kérhet időpontot lézeres aftakezelésre. Külön vizsgálati díjat nem számítunk fel.',
      action: 'Időpontot kérek aftakezelésre', fees: 'Lágylézer-kezelések és árak',
      afta: `Aftakezelés · ${aphthaFee} · ${time} perc`, apdt: `1–3 fog · ${localFee}`,
      laserInfo: 'Afta, szájüregi sérülések, fogsor okozta feltörés és műtét utáni kiegészítő kezelés.',
      apdtInfo: 'Mit jelent az aPDT a fogágykezelésben, és hogyan függ az ára a kezelt területtől?',
    },
    sk: {
      headline: 'Bolí vás afta pri jedle?',
      lead: 'Objednajte sa priamo na laserové ošetrenie afty. Za vyšetrenie pri tomto ošetrení zvlášť neplatíte.',
      action: 'Objednať sa na ošetrenie afty', fees: 'Laserové ošetrenia a ceny',
      afta: `Ošetrenie afty · ${aphthaFee} · ${time} min`, apdt: `1 až 3 zuby · ${localFee}`,
      laserInfo: 'Afty, poranenia sliznice, otlaky od protézy a doplnková starostlivosť po zákroku.',
      apdtInfo: 'Akú úlohu má aPDT pri liečbe parodontitídy a ako závisí cena od rozsahu ošetrenia?',
    },
    en: {
      headline: 'Does a mouth ulcer hurt when you eat?',
      lead: 'Request laser treatment for a mouth ulcer directly. There is no separate examination fee for this treatment.',
      action: 'Request mouth ulcer treatment', fees: 'Laser treatments and fees',
      afta: `Mouth ulcer · ${aphthaFee} · ${time} min`, apdt: `1–3 teeth · ${localFee}`,
      laserInfo: 'Mouth ulcers, injuries, denture sores and additional care after oral surgery.',
      apdtInfo: 'How does aPDT fit into gum treatment, and what does it cost for each area?',
    },
    de: {
      headline: 'Schmerzt eine Aphte beim Essen?',
      lead: 'Fragen Sie direkt einen Termin zur Laserbehandlung einer Aphte an. Eine separate Untersuchungsgebühr fällt dafür nicht an.',
      action: 'Termin zur Aphthenbehandlung anfragen', fees: 'Laserbehandlungen und Preise',
      afta: `Aphte · ${aphthaFee} · ${time} Min.`, apdt: `1–3 Zähne · ${localFee}`,
      laserInfo: 'Aphthen, Schleimhautverletzungen, Druckstellen durch Prothesen und ergänzende Nachsorge nach einer Operation.',
      apdtInfo: 'Wie ergänzt die aPDT die Parodontitisbehandlung und was kostet sie je nach Umfang?',
    },
  }[locale];
  return { ...copy, names: laserNames[locale] };
}
