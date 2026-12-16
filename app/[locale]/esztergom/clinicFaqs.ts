import { CLINIC_LOCATIONS } from '@/lib/clinicLocations';
import type { SupportedLocale } from '@/lib/seo';

const clinic = CLINIC_LOCATIONS[0];

export const clinicFaqs = {
  hu: [
    { q: 'Hol van a Crown Dental Belváros?', a: `A rendelő címe ${clinic.address} A fogászati röntgen- és CBCT-felvételeket is itt készítjük. A rendelő telefonszáma ${clinic.phoneLabel}.` },
    { q: 'Hétvégén és ünnepnapokon is van fogászati rendelés Esztergomban?', a: 'Igen, szombaton, vasárnap és ünnepnapokon 08:00 és 20:00 között fogadunk pácienseket. Sürgős panasz esetén kérjük, indulás előtt telefonáljon.' },
    { q: 'Hol tudok parkolni a Petőfi Sándor utcában?', a: 'A rendelő közelében az utcai parkolás fizetős. A Bástya áruháznál és a Hősök tere környékén is találhat parkolóhelyet.' },
    { q: 'Akadálymentes a rendelő?', a: 'Igen. A földszinti bejárat kerekesszékkel vagy babakocsival is megközelíthető, és akadálymentes mosdó áll rendelkezésre.' },
    { q: 'Helyben készülnek a fogpótlások?', a: 'Igen, saját fogtechnikai laborunk a rendelővel egy épületben működik. A fogorvos és a fogtechnikus közvetlenül egyeztet a készítésről és az igazításokról.' },
    { q: 'Hogyan fizethetek?', a: 'Készpénzzel és bankkártyával is fizethet. Ha egészségpénztári számlát szeretne, kérjük, egyeztessen a recepción.' },
  ],
  en: [
    { q: 'Where is Crown Dental Belváros?', a: `Our address is ${clinic.address} We take dental X-rays and CBCT scans here. Call this clinic on ${clinic.phoneLabel}.` },
    { q: 'Is the Esztergom clinic open on weekends and holidays?', a: 'Yes, we see patients from 08:00 to 20:00 on Saturdays, Sundays and Hungarian public holidays. For urgent care, please call before travelling.' },
    { q: 'Where can I park near Petőfi Sándor utca?', a: 'Street parking near the clinic is paid. There are also parking spaces near the Bástya shopping centre and around Hősök tere.' },
    { q: 'Is the clinic accessible?', a: 'Yes. The ground-floor entrance is accessible with a wheelchair or pushchair, and we have an accessible toilet.' },
    { q: 'Are dental restorations made on site?', a: 'Yes, our dental laboratory is in the same building. The dentist and dental technician work together directly on production and adjustments.' },
    { q: 'How can I pay?', a: 'We accept cash and bank cards. Please ask reception if you need an invoice for a Hungarian health fund.' },
  ],
  sk: [
    { q: 'Kde sa nachádza Crown Dental Belváros?', a: `Naša adresa je ${clinic.address} V tejto ambulancii robíme aj zubné RTG a CBCT snímky. Môžete nám zavolať na číslo ${clinic.phoneLabel}.` },
    { q: 'Ordinujete v Ostrihome aj cez víkendy a sviatky?', a: 'Áno, v sobotu, nedeľu a počas maďarských sviatkov prijímame pacientov od 08:00 do 20:00. Pri akútnych ťažkostiach nám pred cestou zavolajte.' },
    { q: 'Kde môžem zaparkovať v okolí Petőfi Sándor utca?', a: 'Parkovanie na ulici pri ambulancii je spoplatnené. Parkovacie miesta nájdete aj pri obchodnom dome Bástya a v okolí námestia Hősök tere.' },
    { q: 'Má ambulancia bezbariérový prístup?', a: 'Áno. Vchod na prízemí je prístupný aj s invalidným vozíkom alebo kočíkom. K dispozícii je bezbariérová toaleta.' },
    { q: 'Vyrábate zubné náhrady priamo na mieste?', a: 'Áno, vlastné zubnotechnické laboratórium máme v tej istej budove. Zubár a zubný technik sa môžu priamo dohodnúť na výrobe a úpravách.' },
    { q: 'Ako môžem zaplatiť?', a: 'Môžete platiť v hotovosti alebo kartou. Ak potrebujete faktúru pre maďarský zdravotný fond, informujte sa na recepcii.' },
  ],
  de: [
    { q: 'Wo befindet sich Crown Dental Belváros?', a: `Unsere Adresse lautet ${clinic.address} Hier fertigen wir auch Zahnröntgen- und DVT-Aufnahmen an. Sie erreichen die Praxis unter ${clinic.phoneLabel}.` },
    { q: 'Ist die Praxis in Esztergom am Wochenende und an Feiertagen geöffnet?', a: 'Ja, samstags, sonntags und an ungarischen Feiertagen sind wir von 08:00 bis 20:00 Uhr für Sie da. Bei akuten Beschwerden rufen Sie bitte vor der Anreise an.' },
    { q: 'Wo kann ich in der Nähe der Petőfi Sándor utca parken?', a: 'Die Parkplätze an der Straße sind gebührenpflichtig. Weitere Parkmöglichkeiten finden Sie am Einkaufszentrum Bástya und rund um den Hősök tere.' },
    { q: 'Ist die Praxis barrierefrei?', a: 'Ja. Der ebenerdige Eingang ist für Rollstühle und Kinderwagen geeignet. Eine barrierefreie Toilette ist vorhanden.' },
    { q: 'Wird Zahnersatz vor Ort angefertigt?', a: 'Ja, unser eigenes Dentallabor befindet sich im selben Gebäude. Zahnarzt und Zahntechniker stimmen die Anfertigung und spätere Anpassungen direkt miteinander ab.' },
    { q: 'Wie kann ich bezahlen?', a: 'Sie können bar oder mit Bankkarte bezahlen. Wenn Sie eine Rechnung für einen ungarischen Gesundheitsfonds benötigen, wenden Sie sich bitte an die Rezeption.' },
  ],
} satisfies Record<SupportedLocale, Array<{ q: string; a: string }>>;
