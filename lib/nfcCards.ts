import { getAppointmentClinic } from "./appointmentClinics";
import { isBookingTreatmentId } from "./bookingTreatmentIds";
import { isItopVisit, itopPractitioner, itopVisits } from "./itop";
import { isLaserTreatmentId, laserBookingLabels, type LaserTreatmentId } from "./laserBooking";

export const HYGIENISTS = [
  { id: "ujvari-lili", name: "Ujvári Lili" },
  { id: "berber-waller-oxana", name: "Berber-Waller Oxána" },
  { id: "wierl-eva", name: "Wierl Éva" },
] as const;
export type HygienistId = (typeof HYGIENISTS)[number]["id"];
export const NFC_CARDS = [
  { id: "belvaros", name: "Belváros", clinicId: "belvaros", hygienistId: null },
  {
    id: "primas-sziget",
    name: "Prímás Sziget",
    clinicId: "primas-sziget",
    hygienistId: null,
  },
  ...HYGIENISTS.map((person) => ({
    id: person.id,
    name: person.name,
    clinicId: null,
    hygienistId: person.id,
  })),
] as const;
export type NfcCard = (typeof NFC_CARDS)[number];
export type NfcCardId = NfcCard["id"];
// Use the very same service names as the regular booking form. Appointment
// prices and durations are resolved separately from the chosen treatment area.
const lasers = {
  hu: laserBookingLabels("hu"), en: laserBookingLabels("en"),
  sk: laserBookingLabels("sk"), de: laserBookingLabels("de"),
};
function laserNames(id: LaserTreatmentId) {
  return { hu: lasers.hu[id], en: lasers.en[id], sk: lasers.sk[id], de: lasers.de[id] };
}

export const HYGIENE_TREATMENTS = {
  ...itopVisits,
  afta: laserNames("afta"),
  lagylezer: laserNames("lagylezer"),
  apdt: laserNames("apdt"),
  fogfeherites: {
    hu: "Fogfehérítés",
    en: "Teeth whitening",
    sk: "Bielenie zubov",
    de: "Zahnaufhellung",
  },
  fogkoleszedes: {
    hu: "Fogkőeltávolítás",
    en: "Professional teeth cleaning",
    sk: "Odstránenie zubného kameňa",
    de: "Professionelle Zahnreinigung",
  },
  'air-polishing': {
    hu: 'Fogkőeltávolítás és air polishing', en: 'Scaling and air polishing',
    sk: 'Odstránenie zubného kameňa a pieskovanie', de: 'Zahnsteinentfernung mit Air-Polishing',
  },
  'premium-biofilm-terapia': {
    hu: 'Prémium biofilm-terápia', en: 'Premium biofilm therapy',
    sk: 'Prémiová terapia biofilmu', de: 'Premium-Biofilmtherapie',
  },
  fogekszer: {
    hu: "Fogékszer-felhelyezés",
    en: "Tooth gem placement",
    sk: "Aplikácia zubného šperku",
    de: "Anbringen von Zahnschmuck",
  },
  konzultacio: {
    hu: "Dentálhigiénés konzultáció",
    en: "Dental hygiene consultation",
    sk: "Konzultácia dentálnej hygieny",
    de: "Dentalhygiene-Beratung",
  },
} as const;
export type HygieneTreatmentId = keyof typeof HYGIENE_TREATMENTS;
export const getNfcCard = (id: unknown) =>
  NFC_CARDS.find((card) => card.id === id) ?? null;
export const getHygienist = (id: unknown) =>
  HYGIENISTS.find((person) => person.id === id) ?? null;
// This is the card's public contact information, never a choice of appointment site.
export function getCardBookingClinic(card: NfcCard) {
  return card.hygienistId ? null : getAppointmentClinic(card.clinicId);
}

export function hygieneTreatmentId(value: unknown): HygieneTreatmentId | null {
  // The main booking form and the historical NFC reports use different scaling IDs.
  if (value === "fogko") return "fogkoleszedes";
  return typeof value === "string" && Object.hasOwn(HYGIENE_TREATMENTS, value)
    ? value as HygieneTreatmentId : null;
}

export function specialistForTreatment(id: unknown): HygienistId | null {
  if (isLaserTreatmentId(id)) return "wierl-eva";
  if (isItopVisit(id) || id === "air-polishing" || id === "premium-biofilm-terapia") return itopPractitioner;
  return null;
}

export function cardTreatments(card: NfcCard) {
  return Object.entries(HYGIENE_TREATMENTS).filter(([id]) => {
    const specialist = specialistForTreatment(id);
    return !specialist || !card.hygienistId || card.hygienistId === specialist;
  });
}

export function resolveHygieneBooking(hygienistId: unknown, treatmentId: unknown) {
  const hygiene = hygieneTreatmentId(treatmentId);
  if (!hygiene) return null;
  const person = getHygienist(hygienistId);
  if (hygienistId != null && hygienistId !== "" && !person) return null;
  const specialist = specialistForTreatment(hygiene);
  if (specialist && person && person.id !== specialist) return null;
  return {
    requested_hygienist_id: specialist ?? person?.id ?? null,
    requested_clinic_id: null,
    hygiene_treatment_id: hygiene,
  };
}

export function resolveNfcBooking(
  cardId: unknown,
  hygienistId: unknown,
  treatmentId: unknown,
) {
  const card = getNfcCard(cardId);
  if (!card) return null;
  const selected = hygienistId == null || hygienistId === "" ? null : hygienistId;
  if (card.hygienistId && selected !== null && selected !== card.hygienistId) return null;
  if (hygieneTreatmentId(treatmentId)) {
    const hygiene = resolveHygieneBooking(card.hygienistId ?? selected, treatmentId);
    return hygiene && { nfc_card_id: card.id, ...hygiene };
  }
  if (card.hygienistId || selected !== null || !isBookingTreatmentId(treatmentId)) return null;
  return {
    nfc_card_id: card.id,
    requested_hygienist_id: null,
    requested_clinic_id: null,
    hygiene_treatment_id: null,
  };
}

export function getRequestedBookingClinic(record: { nfc_card_id?: unknown; requested_clinic_id?: unknown }) {
  // Historical personal-card requests also stored the location printed on the card.
  if (getNfcCard(record.nfc_card_id)?.hygienistId) return null;
  return getAppointmentClinic(record.requested_clinic_id);
}

export function nfcBookingLabel(record: {
  nfc_card_id?: unknown;
  requested_hygienist_id?: unknown;
  requested_clinic_id?: unknown;
}) {
  const card = getNfcCard(record.nfc_card_id);
  const person = getHygienist(record.requested_hygienist_id);
  if (!card) return person ? `Választott kolléga: ${person.name}` : "";
  if (card.hygienistId) return `Választott kolléga: ${card.name}`;
  return `${person ? `Választott kolléga: ${person.name} · ` : ""}Kártya: ${card.name}`;
}

export function isNfcCardPath(pathname: string): boolean {
  const path = pathname
    .split(/[?#]/)[0]
    .replace(/^\/(?:hu|en|sk|de)(?=\/|$)/, "");
  const match = /^\/kartya\/([^/]+)\/?$/.exec(path);
  return !!match && !!getNfcCard(match[1]);
}
