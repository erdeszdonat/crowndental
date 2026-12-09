export const imagingGuides = {
  imagingComparison: {
    slug: 'panorama-rontgen-vagy-cbct', bookingTreatment: 'diagnosztika',
    label: 'Panorámaröntgen vagy CBCT? Mit lát a fogorvos a két felvételen?', shortLabel: 'Panorámaröntgen vagy CBCT?',
  },
  imagingVisit: {
    slug: 'fogaszati-rontgen-bejelentkezes-nelkul-esztergom', bookingTreatment: 'diagnosztika',
    label: 'Fogászati röntgen bejelentkezés nélkül Esztergomban – hogyan készüljek?', shortLabel: 'Hogyan kérhetek röntgent előjegyzés nélkül?',
  },
  imagingImplant: {
    slug: 'fogaszati-ct-implantatum-elott', bookingTreatment: 'cbct',
    label: 'Fogászati CT implantátum előtt – mit mér a fogorvos?', shortLabel: 'Mit mérnek az implantátum előtti CT-n?',
  },
  imagingWisdom: {
    slug: 'cbct-bolcsessegfog-mutet-elott', bookingTreatment: 'cbct',
    label: 'Alsó bölcsességfog műtétje előtt mikor kell CBCT?', shortLabel: 'Kell CBCT a bölcsességfog műtétjéhez?',
  },
  imagingEndo: {
    slug: 'cbct-gyokerkezeles-elott-es-utan', bookingTreatment: 'cbct',
    label: 'Mikor segíthet a CBCT egy gyökérkezelt fognál?', shortLabel: 'Mit mutathat a CBCT egy gyökérkezelt fognál?',
  },
} as const;

export const imagingPatientGuides = Object.values(imagingGuides);

export function imagingBookingForPath(pathname: string) {
  const path = pathname.replace(/\/$/, '');
  if (/^(?:\/(?:hu|en|de|sk))?\/diagnosztika$/.test(path)) return 'diagnosztika';
  const slug = /^(?:\/hu)?\/blog\/([^/]+)$/.exec(path)?.[1];
  return slug && imagingPatientGuides.find(guide => guide.slug === slug)?.bookingTreatment;
}
