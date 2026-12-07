import type { AppointmentClinicId } from "./appointmentClinics";
import type { HygienistId } from "./nfcCards";

const clinicMaps = {
  belvaros: {
    feature: "0x476a618b99f1300b:0xc04741efcd1a3e47",
    place: "ChIJCzDxmYthakcRRz4aze9BR8A",
    address: "Crown Dental Belváros, Petőfi Sándor utca 11, Esztergom",
  },
  "primas-sziget": {
    feature: "0x476a61bc93bb4827:0x8a005d92a00a9d0f",
    place: "ChIJJ0i7k7xhakcRD50KoJJdAIo",
    address: "Crown Dental Prímás Sziget, Helischer József út 6, Esztergom",
  },
} satisfies Record<AppointmentClinicId, { feature: string; place: string; address: string }>;

export function nfcClinicLinks(clinic: AppointmentClinicId) {
  const { feature, place, address } = clinicMaps[clinic];
  const directions = new URL("https://www.google.com/maps/dir/");
  directions.search = new URLSearchParams({
    api: "1",
    destination: address,
    destination_place_id: place,
  }).toString();
  return {
    directions: directions.href,
    review: `https://www.google.com/maps/place//data=!4m3!3m2!1s${feature}!12e1`,
  };
}

const firstNames = {
  "ujvari-lili": { name: "Lili", hu: "Lilihez" },
  "berber-waller-oxana": { name: "Oxána", hu: "Oxánához" },
  "wierl-eva": { name: "Éva", hu: "Évához" },
} satisfies Record<HygienistId, { name: string; hu: string }>;

export type NfcActionLocale = "hu" | "en" | "sk" | "de";

export function nfcPersonalBook(locale: NfcActionLocale, id: HygienistId) {
  const { name, hu } = firstNames[id];
  return {
    hu: `Időpontot kérek ${hu}`,
    en: `Request a visit with ${name}`,
    sk: `Požiadať o termín: ${name}`,
    de: `Termin bei ${name} anfragen`,
  }[locale];
}

export const nfcActionCopy = {
  hu: { clinicRole: "Fogászati rendelő", call: "Hívás", directions: "Útvonalterv", review: "Google-értékelés", share: "Oldal megosztása", copied: "A linket kimásoltuk.", shareLink: "Másolható link" },
  en: { clinicRole: "Dental clinic", call: "Call", directions: "Directions", review: "Google review", share: "Share this page", copied: "Link copied.", shareLink: "Link to copy" },
  sk: { clinicRole: "Zubná ambulancia", call: "Zavolať", directions: "Trasa", review: "Recenzia na Googli", share: "Zdieľať stránku", copied: "Odkaz bol skopírovaný.", shareLink: "Odkaz na skopírovanie" },
  de: { clinicRole: "Zahnarztpraxis", call: "Anrufen", directions: "Route planen", review: "Google-Bewertung", share: "Seite teilen", copied: "Link kopiert.", shareLink: "Link zum Kopieren" },
} as const;
