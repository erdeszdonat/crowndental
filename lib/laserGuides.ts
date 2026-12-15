import type { BlogLanguage } from './blogConfig';

// Route information is shared with the language switcher and appointment links.
// Article text and translations stay in the server-side post catalogue.
export const laserGuideSlugs = {
  afta: {
    hu: 'afta-lezeres-kezelese',
    sk: 'laserove-osetrenie-aft',
    en: 'low-level-laser-treatment-mouth-ulcers',
    de: 'aphthen-mit-softlaser-behandeln',
  },
  irritation: {
    hu: 'fogsor-fogszabalyozo-feltorte-a-szamat',
    sk: 'protezou-alebo-strojcekom-podrazdena-sliznica',
    en: 'dentures-or-braces-rubbing-mouth',
    de: 'druckstellen-durch-prothese-oder-zahnspange',
  },
  aftercare: {
    hu: 'foghuzas-utan-mikor-kell-kontroll',
    sk: 'po-vytrhnuti-zuba-kedy-na-kontrolu',
    en: 'when-to-call-dentist-after-tooth-extraction',
    de: 'nach-dem-zahnziehen-wann-zur-kontrolle',
  },
  apdt: {
    hu: 'apdt-kezeles-fogagybetegseg',
    sk: 'apdt-pri-liecbe-parodontitidy',
    en: 'apdt-for-gum-disease',
    de: 'apdt-bei-parodontitis',
  },
} as const satisfies Record<string, Record<BlogLanguage, string>>;

export type LaserGuideKey = keyof typeof laserGuideSlugs;

export const laserGuides = {
  afta: {
    slug: laserGuideSlugs.afta.hu,
    label: 'Fáj az afta evés közben? Mikor segíthet a lágylézer?',
    bookingTreatment: 'afta',
    treatmentPath: '/kezelesek/lagylezer-terapia#afta',
  },
  irritation: {
    slug: laserGuideSlugs.irritation.hu,
    label: 'Feltörte a száját a fogsor vagy a fogszabályozó? Így találjuk meg az okát',
    bookingTreatment: 'lagylezer',
    treatmentPath: '/kezelesek/lagylezer-terapia#serules',
  },
  aftercare: {
    slug: laserGuideSlugs.aftercare.hu,
    label: 'Foghúzás után újra fáj. Mikor kell visszamenni a fogorvoshoz?',
    bookingTreatment: 'lagylezer',
    treatmentPath: '/kezelesek/lagylezer-terapia#mutet-utan',
  },
  apdt: {
    slug: laserGuideSlugs.apdt.hu,
    label: 'Mit jelent az aPDT a fogágybetegség kezelési tervében?',
    bookingTreatment: 'apdt',
    treatmentPath: '/kezelesek/apdt',
  },
} as const;

const guideBySlug = new Map<string, (typeof laserGuides)[LaserGuideKey]>();
for (const key of Object.keys(laserGuideSlugs) as LaserGuideKey[]) {
  for (const slug of Object.values(laserGuideSlugs[key])) guideBySlug.set(slug, laserGuides[key]);
}

export function laserGuideForSlug(slug: string) {
  return guideBySlug.get(slug);
}
