import type { BookingTreatmentId } from '@/lib/bookingTreatmentIds';
import type { SupportedLocale } from '@/lib/seo';

export const shortcuts = [
  'allapotfelmeres', 'fogko', 'implantatum', 'fogsor', 'fogszabalyozas', 'szajsebeszet', 'fogtomes', 'diagnosztika',
] as const satisfies readonly BookingTreatmentId[];

type Text = {
  lead: string;
  menu: string;
  list: string;
  contact: string;
  hours: string;
  arrival: string;
  photo: string;
  treatments: Record<typeof shortcuts[number], string>;
};

export const cardText: Record<SupportedLocale, Text> = {
  hu: {
    lead: 'A teljes kezelési kínálatból választhat. A pontos helyszínt és az időpontot a recepció egyezteti Önnel.',
    menu: 'Gyakran kért kezelések', list: 'Teljes kezelési lista', contact: 'Névjegy mentése',
    hours: 'Nyitvatartás', arrival: 'Érkezés', photo: 'A Crown Dental Belváros kezelője',
    treatments: {
      allapotfelmeres: 'Állapotfelmérés', fogko: 'Fogkőeltávolítás', implantatum: 'Implantáció', fogsor: 'Fogsor',
      fogszabalyozas: 'Fogszabályozás', szajsebeszet: 'Szájsebészet', fogtomes: 'Fogtömés', diagnosztika: 'Röntgen és CBCT',
    },
  },
  en: {
    lead: 'Choose from our full range of treatments. Our reception team will confirm the time and clinic with you.',
    menu: 'Popular treatments', list: 'All treatment options', contact: 'Save contact',
    hours: 'Opening hours', arrival: 'Getting here', photo: 'Treatment room at Crown Dental Belváros',
    treatments: {
      allapotfelmeres: 'Check-up', fogko: 'Teeth cleaning', implantatum: 'Dental implants', fogsor: 'Dentures',
      fogszabalyozas: 'Orthodontics', szajsebeszet: 'Oral surgery', fogtomes: 'Fillings', diagnosztika: 'X-rays and CBCT',
    },
  },
  sk: {
    lead: 'Vyberte si z celej ponuky ošetrení. Na presnom čase a mieste návštevy sa s vami dohodne recepcia.',
    menu: 'Často žiadané ošetrenia', list: 'Všetky ošetrenia', contact: 'Uložiť kontakt',
    hours: 'Ordinačné hodiny', arrival: 'Ako sa k nám dostať', photo: 'Ordinácia Crown Dental Belváros',
    treatments: {
      allapotfelmeres: 'Vstupné vyšetrenie', fogko: 'Odstránenie kameňa', implantatum: 'Implantáty', fogsor: 'Zubné náhrady',
      fogszabalyozas: 'Ortodoncia', szajsebeszet: 'Stomatochirurgia', fogtomes: 'Zubné výplne', diagnosztika: 'RTG a CBCT',
    },
  },
  de: {
    lead: 'Wählen Sie aus unserem gesamten Behandlungsangebot. Unser Empfang stimmt den Termin und die Praxis mit Ihnen ab.',
    menu: 'Häufige Behandlungen', list: 'Alle Behandlungen', contact: 'Kontakt speichern',
    hours: 'Öffnungszeiten', arrival: 'Anreise', photo: 'Behandlungsraum bei Crown Dental Belváros',
    treatments: {
      allapotfelmeres: 'Erstuntersuchung', fogko: 'Zahnreinigung', implantatum: 'Implantate', fogsor: 'Zahnprothesen',
      fogszabalyozas: 'Kieferorthopädie', szajsebeszet: 'Oralchirurgie', fogtomes: 'Zahnfüllungen', diagnosztika: 'Röntgen und DVT',
    },
  },
};
