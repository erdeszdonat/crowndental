import { hygieneGuides } from './hygiene';

export const patientGuideLinks = {
  imagingComparison: { slug: "panorama-rontgen-vagy-cbct", label: "Panorámaröntgen vagy CBCT? Mit lát a fogorvos a két felvételen?" },
  imagingVisit: { slug: "fogaszati-rontgen-bejelentkezes-nelkul-esztergom", label: "Fogászati röntgen bejelentkezés nélkül Esztergomban – hogyan készüljek?" },
  imagingImplant: { slug: "fogaszati-ct-implantatum-elott", label: "Fogászati CT implantátum előtt – mit mér a fogorvos?" },
  imagingWisdom: { slug: "cbct-bolcsessegfog-mutet-elott", label: "Alsó bölcsességfog műtétje előtt mikor kell CBCT?" },
  imagingEndo: { slug: "cbct-gyokerkezeles-elott-es-utan", label: "Mikor segíthet a CBCT egy gyökérkezelt fognál?" },
  hygiene: { slug: "melyik-dentalhigieniai-idopontot-valasszam", label: "Melyik dentálhigiéniai időpontot válasszam?" },
  itop: { slug: "fogmosas-fogszabalyzoval-itop-szajapolas", label: "Szájápolás fogszabályzóval, híddal vagy implantátummal – iTOP-útmutató" },
  voucher: { slug: "fogaszati-ajandekutalvany-karacsonyra-milyen-osszeget-valasszak", label: "Milyen összegű karácsonyi fogászati utalványt válasszak?" },
  orthodontics: { slug: "fogszabalyozas-koronaval-vagy-implantatummal", label: "Fogszabályozás koronával vagy implantátummal" },
  dentures: { slug: "mozog-a-kiveheto-fogsor-alabeleles-vagy-uj-fogsor", label: "Mozog a fogsora? Mikor segíthet az alábélelés?" },
  filling: { slug: "kiesett-a-fogtomes-mit-tegyek", label: "Kiesett a fogtömése? Teendők a vizsgálatig" },
  chippedTooth: { slug: "letort-fog-fogtomes-vagy-korona", label: "Letört a fogam. Mikor elég a fogtömés, és mikor jön szóba korona?" },
  sensitiveCleaning: { slug: "elso-fogkoeltavolitas-erzekeny-fogakkal", label: "Érzékenyek a fogaim. Mire számítsak az első fogkőeltávolításnál?" },
} as const;

type GuideLink = (typeof patientGuideLinks)[keyof typeof patientGuideLinks];

export const imagingPatientGuides = [
  { ...patientGuideLinks.imagingComparison, shortLabel: 'Panorámaröntgen vagy CBCT?', bookingTreatment: 'diagnosztika' },
  { ...patientGuideLinks.imagingVisit, shortLabel: 'Hogyan kérhetek röntgent előjegyzés nélkül?', bookingTreatment: 'diagnosztika' },
  { ...patientGuideLinks.imagingImplant, shortLabel: 'Mit mérnek az implantátum előtti CT-n?', bookingTreatment: 'cbct' },
  { ...patientGuideLinks.imagingWisdom, shortLabel: 'Kell CBCT a bölcsességfog műtétjéhez?', bookingTreatment: 'cbct' },
  { ...patientGuideLinks.imagingEndo, shortLabel: 'Mit mutathat a CBCT egy gyökérkezelt fognál?', bookingTreatment: 'cbct' },
] as const;

export const relatedPatientGuides: Readonly<Record<string, GuideLink | undefined>> = {
  [patientGuideLinks.imagingComparison.slug]: patientGuideLinks.imagingVisit,
  [patientGuideLinks.imagingVisit.slug]: patientGuideLinks.imagingComparison,
  [patientGuideLinks.imagingImplant.slug]: patientGuideLinks.imagingVisit,
  [patientGuideLinks.imagingWisdom.slug]: patientGuideLinks.imagingComparison,
  [patientGuideLinks.imagingEndo.slug]: patientGuideLinks.imagingVisit,
  [patientGuideLinks.filling.slug]: patientGuideLinks.chippedTooth,
  [patientGuideLinks.hygiene.slug]: patientGuideLinks.sensitiveCleaning,
  [patientGuideLinks.itop.slug]: patientGuideLinks.hygiene,
  [hygieneGuides['air-polishing']]: patientGuideLinks.hygiene,
  [hygieneGuides['premium-biofilm-terapia']]: patientGuideLinks.hygiene,
  "lathatatlan-sin-vagy-rogzitett-fogszabalyozo-felnottkorban": patientGuideLinks.itop,
  "ragyogo-mosoly-egy-ora-alatt-igy-mukodik-a-valodi": patientGuideLinks.voucher,
  "a-fogszabalyozas-menete-modszerek-es-arak-attekintese-crown-dental": patientGuideLinks.orthodontics,
  "cuppanos-fogsor-arak-2026-ban-mennyibe-kerul-egy-stabil-kiveheto-fogsor": patientGuideLinks.dentures,
  "fogaszati-ugyelet-esztergomban-2026": patientGuideLinks.filling,
};
