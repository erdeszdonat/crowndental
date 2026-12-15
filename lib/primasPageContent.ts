import { clinicCopy } from './clinicLocations';
import type { SupportedLocale } from '@/lib/seo';

type ContentCard = { title: string; description: string };
export type PrimasTreatmentSlug = 'allapotfelmeres' | 'gyokerkezeles' | 'fogfeherites' | 'koronak-hidak' | 'fogsor' | 'implantatum' | 'szajsebeszet' | 'gyerekfogaszat' | 'fogszabalyozas';
type PrimasPageContent = {
  heroTitle: string; heroAccent: string; heroDescription: string;
  introEyebrow: string; introTitle: string; introDescription: string;
  benefits: [ContentCard, ContentCard, ContentCard];
  smileEyebrow: string; smileTitle: string; smileDescription: string;
  treatmentsEyebrow: string; treatmentsTitle: string; treatmentsDescription: string;
  treatmentDescriptions: Record<PrimasTreatmentSlug, string>;
  labEyebrow: string; labTitle: string; labDescription: string; labFeatures: [string, string, string];
  stepsTitle: string; steps: [ContentCard, ContentCard, ContentCard];
  faqTitle: string; faqs: { question: string; answer: string }[];
  contactTitle: string; contactDescription: string;
  directionsLabel: string; treatmentLink: string; labLink: string; priceListLabel: string;
};

export const primasPageContent = {
  hu: {
    heroTitle: 'Fogászat Esztergomban,', heroAccent: 'a Prímás-szigeten.',
    heroDescription: 'Új rendelőnkbe hétvégére és ünnepnapokra is kérhet időpontot.',
    introEyebrow: 'Crown Dental Prímás Sziget', introTitle: 'Az első látogatás',
    introDescription: 'Ha még nem tudja, milyen kezelésre van szüksége, egy állapotfelméréssel kezdhetünk. A vizsgálat után átbeszéljük, milyen lehetőségei vannak, és melyik mennyibe kerül.',
    benefits: [
      { title: 'Parkolás', description: 'A rendelő saját parkolójában díjmentesen parkolhat.' },
      { title: 'Akadálymentesség', description: 'A bejárat és a mosdó is akadálymentes.' },
      { title: 'Hétvégi rendelés', description: 'Szombaton, vasárnap és ünnepnapokon 8 és 20 óra között fogadjuk, előre egyeztetett időpontban.' },
    ],
    smileEyebrow: 'Esztétikai fogászat', smileTitle: 'Kompozit vagy porcelán héj?',
    smileDescription: 'A konzultáción megbeszéljük, mit szeretne változtatni a fogai formáján vagy színén. A vizsgálat segít eldönteni, hogy direkt kompozit vagy indirekt porcelán héj jöhet-e szóba.',
    treatmentsEyebrow: 'Kezeléseink', treatmentsTitle: 'Miben segíthetünk a Prímás-szigeten?',
    treatmentsDescription: 'Fogtömésre és professzionális fogtisztításra is várjuk. Ha gyökérkezelésre, fogfehérítésre, héjra vagy fogpótlásra van szüksége, a vizsgálat után együtt tervezzük meg a kezelést.',
    treatmentDescriptions: {
      allapotfelmeres: 'Megvizsgáljuk a fogait, és megbeszéljük a kezelési tervet. Ha röntgen vagy CT szükséges, belvárosi rendelőnkben egyeztetünk hozzá időpontot.',
      gyokerkezeles: 'A kezelés célja a fog megmentése. A vizsgálat után elmondjuk, milyen lépésekre és várhatóan hány alkalomra lesz szükség.',
      fogfeherites: 'A vizsgálat után megbeszéljük, milyen módszerrel és várhatóan mennyit világosíthatunk a fogain.',
      'koronak-hidak': 'A koronákat és hidakat saját fogtechnikai laborunkkal együtt tervezzük. A konzultáción a formát, az anyagot és a fogszínt is egyeztetjük.',
      fogsor: 'Több fog vagy akár a teljes fogsor pótlására is készülhet kivehető fogpótlás. A vizsgálat után a próbákon ellenőrizzük, hogyan illeszkedik.',
      implantatum: 'A vizsgálat során felmérjük, pótolhatók-e a hiányzó fogak implantátummal. Ezután átbeszéljük a kezelés menetét.',
      szajsebeszet: 'Foghúzás vagy más szájsebészeti beavatkozás előtt elmondjuk, miért van rá szükség, hogyan zajlik, és mire kell figyelnie utána.',
      gyerekfogaszat: 'Gyermekeket is fogadunk vizsgálatra és kezelésre. A szülőkkel átbeszéljük a fogak állapotát és az otthoni fogápolást.',
      fogszabalyozas: 'A fogak helyzete és a harapás alapján tervezzük meg a kezelést. A szükséges felvételek belvárosi rendelőnkben készülnek.',
    },
    labEyebrow: 'Saját fogtechnikai labor', labTitle: 'Hogyan készül a fogpótlás?',
    labDescription: 'A fogorvos és a fogtechnikus már a tervezéskor egyeztet. A próbákon azt is megnézzük, hogyan illeszkedik a pótlás.',
    labFeatures: ['Egyedileg tervezett koronák és hidak', 'A fogszín és a forma kiválasztása', 'Egyeztetés a fogtechnikussal a próbák során'],
    stepsTitle: 'Az időpontkéréstől a kezelési tervig', steps: [
      { title: 'Időpontkérés', description: 'Telefonon vagy online kérhet időpontot. Az űrlap elküldése után visszahívjuk, és egyeztetjük, mikor és melyik rendelőben fogadjuk.' },
      { title: 'Személyes vizsgálat', description: 'Meghallgatjuk, mi okoz gondot, és min szeretne változtatni. Ezután megvizsgáljuk a fogait.' },
      { title: 'Kezelési terv', description: 'Átbeszéljük a javasolt kezelés lépéseit és költségét. Ha felvételre van szükség, a vizsgálat helyszínét is egyeztetjük.' },
    ],
    faqTitle: 'Gyakori kérdések', faqs: [
      { question: 'Hol találom a Prímás-szigeti rendelőt?', answer: 'A rendelő címe 2500 Esztergom, Helischer József út 6. Az Útvonaltervezés gomb megnyitja a térképet.' },
      { question: 'Ingyenes a parkolás? Akadálymentes a rendelő?', answer: 'A saját parkolónkat díjmentesen használhatja. A bejárat és a mosdó is akadálymentes.' },
      { question: 'Mikor van rendelés?', answer: 'Hétfőtől péntekig 8 és 18 óra között, szombaton, vasárnap és ünnepnapokon 8 és 20 óra között fogadjuk. Az időpontot előre egyeztetjük.' },
      { question: 'Hol készülnek a röntgen- és CT-felvételek?', answer: clinicCopy.hu.imaging },
      { question: 'Mikor lesz biztos az online kért időpontom?', answer: 'Az űrlap elküldése után visszahívjuk. Ekkor erősítjük meg a rendelőt és az időpontot. Sürgős panasz esetén érdemes közvetlenül telefonon jelentkezni.' },
    ],
    contactTitle: 'Elérhetőség és útvonal', contactDescription: 'Ha a Prímás-szigeti rendelőbe szeretne jönni, ezt telefonon vagy a visszahíváskor is jelezheti.',
    directionsLabel: 'Útvonaltervezés', treatmentLink: 'A kezelés részletei', labLink: 'A laborunkról', priceListLabel: 'Teljes árlista',
  },
  en: {
    heroTitle: 'Dentist in Esztergom,', heroAccent: 'on Prímás Island.',
    heroDescription: 'You can request a weekend or public holiday appointment at our new clinic.',
    introEyebrow: 'Crown Dental Prímás Sziget', introTitle: 'Your first visit',
    introDescription: 'If you’re unsure what treatment you need, we can start with a check-up. Afterwards, we’ll explain your options and what each one costs.',
    benefits: [
      { title: 'Parking', description: 'You can park free of charge in the clinic’s own car park.' },
      { title: 'Accessibility', description: 'The clinic has an accessible entrance and toilet.' },
      { title: 'Weekend hours', description: 'We see patients by appointment from 08:00 to 20:00 on Saturdays, Sundays and Hungarian public holidays.' },
    ],
    smileEyebrow: 'Cosmetic dentistry', smileTitle: 'Composite or porcelain veneers?',
    smileDescription: 'We’ll ask what you’d like to change about the shape or shade of your teeth. An examination helps us assess whether direct composite or indirect porcelain veneers could suit you.',
    treatmentsEyebrow: 'Dental care', treatmentsTitle: 'Treatments at Prímás Sziget',
    treatmentsDescription: 'We offer fillings and professional cleaning as well as root canal treatment, whitening, veneers and dental restorations. We’ll plan your care with you after examining your teeth.',
    treatmentDescriptions: {
      allapotfelmeres: 'We examine your teeth and discuss a treatment plan. If you need X-rays or a CT scan, we arrange them at our Belváros clinic.',
      gyokerkezeles: 'The aim is to save your tooth. After examining it, we explain what’s involved and how many visits you’re likely to need.',
      fogfeherites: 'After a check-up, we discuss whitening options and how much lighter you can expect your teeth to look.',
      'koronak-hidak': 'We plan your crown or bridge with our own dental laboratory. At your consultation, we discuss the shape, material and shade.',
      fogsor: 'Removable dentures can replace several or all of your teeth. We plan the design after an examination and check the fit at your appointments.',
      implantatum: 'We assess whether implants are an option for replacing your missing teeth and discuss what treatment would involve.',
      szajsebeszet: 'Before an extraction or other oral surgery, we explain why we recommend it, what happens during the procedure and how to care for the area afterwards.',
      gyerekfogaszat: 'We offer check-ups and treatment for children. We discuss the child’s teeth and home dental care with parents.',
      fogszabalyozas: 'We plan treatment around the position of your teeth and your bite. Any scans you need take place at our Belváros clinic.',
    },
    labEyebrow: 'Our own dental laboratory', labTitle: 'How we make your restoration',
    labDescription: 'Your dentist and dental technician work together from the planning stage. At fitting appointments, we check how the restoration fits.',
    labFeatures: ['Custom crowns and bridges', 'Choice of shade and shape', 'Consultation with the dental technician during fittings'],
    stepsTitle: 'From your first call to a treatment plan', steps: [
      { title: 'Appointment request', description: 'You can call or use the online form. If you use the form, we’ll call back to agree on a time and clinic.' },
      { title: 'Consultation', description: 'We’ll listen to your concerns, discuss what you’d like to change and examine your teeth.' },
      { title: 'Treatment plan', description: 'We’ll explain the proposed treatment and costs. If you need a scan, we’ll also discuss where it will take place.' },
    ],
    faqTitle: 'Frequently asked questions', faqs: [
      { question: 'Where is the Prímás Sziget clinic?', answer: 'You’ll find us at Helischer József út 6, 2500 Esztergom, on Prímás Island. The Get directions button opens the map.' },
      { question: 'Is parking free? Is the clinic accessible?', answer: 'Our on-site car park is free. The entrance and toilet are both accessible.' },
      { question: 'When is the clinic open?', answer: 'We see patients by appointment from 08:00 to 18:00 Monday to Friday and from 08:00 to 20:00 on Saturdays, Sundays and Hungarian public holidays.' },
      { question: 'Where are X-rays and CT scans taken?', answer: clinicCopy.en.imaging },
      { question: 'When is my online request confirmed?', answer: 'Once you’ve sent the form, we’ll call you back to confirm the clinic and appointment time. For urgent concerns, it’s best to call us directly.' },
    ],
    contactTitle: 'Contact and directions', contactDescription: 'You can let us know you’d prefer the Prímás Sziget clinic when you call or when we call you back.',
    directionsLabel: 'Get directions', treatmentLink: 'Treatment details', labLink: 'About our laboratory', priceListLabel: 'Full price list',
  },
  sk: {
    heroTitle: 'Zubár v Ostrihome,', heroAccent: 'na Prímás-sziget.',
    heroDescription: 'V našej novej ambulancii môžete požiadať o termín aj na víkend alebo sviatok.',
    introEyebrow: 'Crown Dental Prímás Sziget', introTitle: 'Prvá návšteva',
    introDescription: 'Ak ešte neviete, aké ošetrenie potrebujete, môžeme začať prehliadkou. Potom vám vysvetlíme, aké možnosti máte a koľko každá z nich stojí.',
    benefits: [
      { title: 'Parkovanie', description: 'Na vlastnom parkovisku ambulancie môžete parkovať bezplatne.' },
      { title: 'Bezbariérový prístup', description: 'Vchod do ambulancie aj toaleta sú bezbariérové.' },
      { title: 'Víkendové ordinačné hodiny', description: 'V sobotu, nedeľu a počas maďarských sviatkov ordinujeme od 8:00 do 20:00 po predchádzajúcom objednaní.' },
    ],
    smileEyebrow: 'Estetická stomatológia', smileTitle: 'Kompozitné alebo porcelánové fazety?',
    smileDescription: 'Na konzultácii sa porozprávame o tom, čo by ste chceli zmeniť na tvare alebo farbe zubov. Pri vyšetrení posúdime, či sú pre vás vhodné priame kompozitné alebo nepriame porcelánové fazety.',
    treatmentsEyebrow: 'Zubná starostlivosť', treatmentsTitle: 'Ošetrenia v ambulancii Prímás Sziget',
    treatmentsDescription: 'Ponúkame výplne, dentálnu hygienu, ošetrenie koreňových kanálikov, bielenie, fazety a zubné náhrady. Po vyšetrení spolu naplánujeme ďalší postup.',
    treatmentDescriptions: {
      allapotfelmeres: 'Vyšetríme vám zuby a preberieme s vami plán liečby. Ak potrebujete RTG alebo CT vyšetrenie, dohodneme ho v ambulancii Belváros.',
      gyokerkezeles: 'Cieľom je zachrániť zub. Po vyšetrení vám vysvetlíme priebeh ošetrenia a odhadneme počet návštev.',
      fogfeherites: 'Po vyšetrení preberieme možnosti bielenia a vysvetlíme, aké zosvetlenie môžete očakávať.',
      'koronak-hidak': 'Korunky a mostíky navrhujeme s naším zubnotechnickým laboratóriom. Pri konzultácii sa dohodneme na tvare, materiáli a odtieni.',
      fogsor: 'Snímateľná náhrada môže nahradiť viacero zubov aj celý chrup. Po vyšetrení navrhneme jej tvar a pri skúškach overíme, ako sedí.',
      implantatum: 'Pri vyšetrení posúdime, či možno chýbajúce zuby nahradiť implantátmi, a vysvetlíme vám priebeh liečby.',
      szajsebeszet: 'Pred vytrhnutím zuba alebo iným chirurgickým zákrokom vysvetlíme, prečo ho odporúčame, ako prebieha a čo vás čaká po ňom.',
      gyerekfogaszat: 'Deti k nám môžu prísť na prehliadku aj ošetrenie. S rodičmi preberieme stav zubov dieťaťa aj domácu starostlivosť.',
      fogszabalyozas: 'Liečbu plánujeme podľa postavenia zubov a zhryzu. Potrebné snímky zhotovíme v ambulancii Belváros.',
    },
    labEyebrow: 'Vlastné zubnotechnické laboratórium', labTitle: 'Ako vzniká zubná náhrada?',
    labDescription: 'Zubný lekár a zubný technik spolupracujú už pri návrhu náhrady. Počas skúšok overíme, ako vám náhrada sedí.',
    labFeatures: ['Korunky a mostíky na mieru', 'Výber odtieňa a tvaru', 'Konzultácie so zubným technikom počas skúšok'],
    stepsTitle: 'Od objednania po plán liečby', steps: [
      { title: 'Objednanie', description: 'O termín môžete požiadať telefonicky alebo online. Po odoslaní formulára vám zavoláme a dohodneme si čas a miesto návštevy.' },
      { title: 'Vyšetrenie', description: 'Porozprávame sa o vašich ťažkostiach a o tom, čo by ste chceli zmeniť. Potom vám vyšetríme zuby.' },
      { title: 'Plán liečby', description: 'Vysvetlíme vám priebeh navrhovanej liečby a jej cenu. Ak potrebujete snímky, dohodneme sa aj na mieste vyšetrenia.' },
    ],
    faqTitle: 'Časté otázky', faqs: [
      { question: 'Kde nájdem ambulanciu Prímás Sziget?', answer: 'Nájdete nás na adrese Helischer József út 6, 2500 Esztergom (Ostrihom). Tlačidlom Navigácia otvoríte mapu.' },
      { question: 'Je parkovanie bezplatné? Je ambulancia bezbariérová?', answer: 'Na našom parkovisku parkujete bezplatne. Vchod aj toaleta sú bezbariérové.' },
      { question: 'Aké sú ordinačné hodiny?', answer: 'Od pondelka do piatka ordinujeme od 8:00 do 18:00, v sobotu, nedeľu a počas maďarských sviatkov od 8:00 do 20:00. Termín si dohodneme vopred.' },
      { question: 'Kde sa zhotovujú RTG a CT snímky?', answer: clinicCopy.sk.imaging },
      { question: 'Kedy mi potvrdíte termín po odoslaní formulára?', answer: 'Po odoslaní formulára vám zavoláme a potvrdíme ambulanciu aj čas návštevy. Pri akútnych ťažkostiach je najlepšie zavolať nám priamo.' },
    ],
    contactTitle: 'Kontakt a cesta k nám', contactDescription: 'Ak uprednostňujete ambulanciu Prímás Sziget, môžete nám to povedať pri telefonáte alebo keď vám zavoláme späť.',
    directionsLabel: 'Navigácia', treatmentLink: 'Podrobnosti o ošetrení', labLink: 'O našom laboratóriu', priceListLabel: 'Kompletný cenník',
  },
  de: {
    heroTitle: 'Zahnarzt in Esztergom,', heroAccent: 'auf der Prímás-Insel.',
    heroDescription: 'In unserer neuen Praxis können Sie auch für Wochenenden und Feiertage einen Termin anfragen.',
    introEyebrow: 'Crown Dental Prímás Sziget', introTitle: 'Ihr erster Besuch',
    introDescription: 'Wenn Sie noch nicht wissen, welche Behandlung Sie brauchen, können wir mit einer Untersuchung beginnen. Danach erklären wir Ihnen, welche Möglichkeiten Sie haben und was sie jeweils kosten.',
    benefits: [
      { title: 'Parken', description: 'Auf dem praxiseigenen Parkplatz parken Sie kostenlos.' },
      { title: 'Barrierefreiheit', description: 'Der Praxiseingang und das WC sind barrierefrei.' },
      { title: 'Sprechzeiten am Wochenende', description: 'Samstags, sonntags und an ungarischen Feiertagen sind wir nach Terminvereinbarung von 8 bis 20 Uhr für Sie da.' },
    ],
    smileEyebrow: 'Ästhetische Zahnmedizin', smileTitle: 'Veneers aus Komposit oder Keramik?',
    smileDescription: 'Wir besprechen, was Sie an Form oder Farbe Ihrer Zähne ändern möchten. Bei der Untersuchung klären wir, ob direkte Komposit-Veneers oder indirekte Keramik-Veneers für Sie infrage kommen.',
    treatmentsEyebrow: 'Zahnmedizin', treatmentsTitle: 'Behandlungen in der Praxis Prímás Sziget',
    treatmentsDescription: 'Wir bieten Füllungen, professionelle Zahnreinigung, Wurzelkanalbehandlungen, Bleaching, Veneers und Zahnersatz an. Nach der Untersuchung planen wir die Behandlung gemeinsam mit Ihnen.',
    treatmentDescriptions: {
      allapotfelmeres: 'Wir untersuchen Ihre Zähne und besprechen den Behandlungsplan. Nötige Röntgen- oder CT-Aufnahmen vereinbaren wir in unserer Praxis Belváros.',
      gyokerkezeles: 'Ziel ist es, den Zahn zu erhalten. Nach der Untersuchung erklären wir den Ablauf und schätzen ab, wie viele Termine nötig sind.',
      fogfeherites: 'Nach der Untersuchung besprechen wir die Möglichkeiten und erklären, wie stark sich Ihre Zähne voraussichtlich aufhellen lassen.',
      'koronak-hidak': 'Kronen und Brücken planen wir mit unserem eigenen Dentallabor. Form, Material und Zahnfarbe stimmen wir mit Ihnen ab.',
      fogsor: 'Eine herausnehmbare Prothese kann mehrere oder alle Zähne ersetzen. Nach der Untersuchung planen wir die Form und prüfen bei den Einproben den Sitz.',
      implantatum: 'Wir prüfen, ob sich Ihre fehlenden Zähne mit Implantaten ersetzen lassen, und besprechen den Ablauf der Behandlung.',
      szajsebeszet: 'Vor einer Zahnentfernung oder einem anderen chirurgischen Eingriff erklären wir, warum wir ihn empfehlen, wie er abläuft und worauf Sie danach achten sollten.',
      gyerekfogaszat: 'Kinder kommen zur Kontrolle und Behandlung zu uns. Mit den Eltern besprechen wir den Zustand der Zähne und die Zahnpflege zu Hause.',
      fogszabalyozas: 'Wir planen die Behandlung anhand der Zahnstellung und des Bisses. Die nötigen Aufnahmen machen wir in unserer Praxis Belváros.',
    },
    labEyebrow: 'Unser eigenes Dentallabor', labTitle: 'Wie entsteht Ihr Zahnersatz?',
    labDescription: 'Zahnarzt und Zahntechniker arbeiten von der Planung an zusammen. Bei den Einproben prüfen wir, wie der Zahnersatz sitzt.',
    labFeatures: ['Individuell gefertigte Kronen und Brücken', 'Auswahl von Zahnfarbe und Form', 'Abstimmung mit dem Zahntechniker bei den Einproben'],
    stepsTitle: 'Von der Terminanfrage zum Behandlungsplan', steps: [
      { title: 'Terminanfrage', description: 'Sie können telefonisch oder online einen Termin anfragen. Nach Eingang des Formulars rufen wir Sie an und vereinbaren mit Ihnen Ort und Zeit.' },
      { title: 'Untersuchung', description: 'Wir besprechen Ihre Beschwerden und Wünsche. Anschließend untersuchen wir Ihre Zähne.' },
      { title: 'Behandlungsplan', description: 'Wir erklären den Ablauf und die Kosten der vorgeschlagenen Behandlung. Falls Aufnahmen nötig sind, besprechen wir auch, wo sie gemacht werden.' },
    ],
    faqTitle: 'Häufige Fragen', faqs: [
      { question: 'Wo finde ich die Praxis Prímás Sziget?', answer: 'Sie finden uns auf der Prímás-Insel in der Helischer József út 6, 2500 Esztergom. Über „Route planen“ öffnet sich die Karte.' },
      { question: 'Ist das Parken kostenlos? Ist die Praxis barrierefrei?', answer: 'Unseren Parkplatz nutzen Sie kostenlos. Der Eingang und das WC sind barrierefrei.' },
      { question: 'Wann ist die Praxis geöffnet?', answer: 'Wir behandeln nach Terminvereinbarung von Montag bis Freitag von 8 bis 18 Uhr sowie samstags, sonntags und an ungarischen Feiertagen von 8 bis 20 Uhr.' },
      { question: 'Wo werden Röntgen- und CT-Aufnahmen gemacht?', answer: clinicCopy.de.imaging },
      { question: 'Wann wird meine Online-Anfrage bestätigt?', answer: 'Nach Eingang des Formulars rufen wir Sie an und bestätigen die Praxis und den Termin. Bei akuten Beschwerden erreichen Sie uns am besten direkt per Telefon.' },
    ],
    contactTitle: 'Kontakt und Anfahrt', contactDescription: 'Wenn Sie in die Praxis Prímás Sziget kommen möchten, können Sie uns das bei Ihrem Anruf oder beim Rückruf sagen.',
    directionsLabel: 'Route planen', treatmentLink: 'Mehr zur Behandlung', labLink: 'Über unser Labor', priceListLabel: 'Vollständige Preisliste',
  },
} satisfies Record<SupportedLocale, PrimasPageContent>;
