import type { SupportedLocale } from '@/lib/seo';
import type { diagnosticScans } from '@/lib/diagnosticBooking';

type ImagingCopy = {
  metaTitle: string; description: string; centre: string; heading: string; day: string;
  walkIn: string; wait: string; book: string; scansTitle: string; practical: string;
  referral: string; referralDetail: string; report: string; clinic: string; feesLink: string; photo: string;
  scans: Record<(typeof diagnosticScans)[number]['id'], { name: string; detail: string }>;
};

export const imagingCopy = {
  hu: {
    metaTitle: 'Aznapi fogászati röntgen és CBCT Esztergomban | Crown Dental',
    description: 'Fogászati röntgen és CBCT Esztergomban, a Petőfi Sándor utca 11. alatt. Aznapi felvétel előjegyzés nélkül is, legfeljebb 15 perc helyszíni várakozással.',
    centre: 'Crown Dental Belváros · Fogászati CT- és röntgenközpont',
    heading: 'Fogászati röntgen és CBCT Esztergomban',
    day: 'A felvétel még aznap elkészül.',
    walkIn: 'Nyitvatartásban előjegyzés nélkül is jöhet.',
    wait: 'A helyszínen legfeljebb 15 percet vár a felvételre.',
    book: 'Időpontkérés', scansTitle: 'Felvételek és árak', practical: 'Érkezés a rendelőbe',
    referral: 'Mit hozzak magammal?',
    referralDetail: 'Ha van beutalója vagy vizsgálatkérő lapja, hozza magával. Kérőlap nélkül is jöhet. A fogorvos az előzmények és a vizsgálat célja alapján dönti el, hogy szükséges-e felvétel, és melyik típus indokolt.',
    report: 'A lelet várható elkészültéről a recepción érdeklődhet.',
    clinic: 'Cím és nyitvatartás', feesLink: 'Teljes fogászati árlista', photo: 'Illusztráció',
    scans: {
      kisrontgen: { name: 'Kisröntgen', detail: 'Részletes felvétel egy fogról és közvetlen környezetéről.' },
      panorama: { name: 'Panorámaröntgen (OPG)', detail: 'Áttekintő, kétdimenziós felvétel mindkét fogívről és az állcsontokról.' },
      telerontgen: { name: 'Teleröntgen', detail: 'Oldalirányú felvétel a fogak és az állcsontok helyzetéről, elsősorban fogszabályozási tervezéshez.' },
      cbct: { name: '3D fogászati CT (CBCT)', detail: 'Térbeli felvétel a vizsgált területről, amikor a tervezéshez háromdimenziós részletek szükségesek.' },
    },
  },
  en: {
    metaTitle: 'Same-day dental X-rays and CBCT in Esztergom | Crown Dental',
    description: 'Same-day dental X-rays and CBCT at Petőfi Sándor utca 11, Esztergom. Walk in during opening hours with an on-site wait of up to 15 minutes for imaging.',
    centre: 'Crown Dental Belváros · Dental CT and X-ray centre',
    heading: 'Dental X-rays and CBCT in Esztergom',
    day: 'Your scan can be taken today.',
    walkIn: 'You can walk in during opening hours.',
    wait: 'Once you arrive, the wait for your scan is up to 15 minutes.',
    book: 'Request an appointment', scansTitle: 'Scans and fees', practical: 'Visiting the clinic',
    referral: 'What should I bring?',
    referralDetail: 'Bring your referral or imaging request if you have one. You can also come without one. A dentist considers your history and the reason for the examination to decide whether imaging is needed and which scan is appropriate.',
    report: 'Ask at reception when you can expect your report.',
    clinic: 'Address and opening hours', feesLink: 'Full dental price list', photo: 'Illustration',
    scans: {
      kisrontgen: { name: 'Single-tooth X-ray', detail: 'A detailed image of one tooth and the area immediately around it.' },
      panorama: { name: 'Panoramic X-ray (OPG)', detail: 'A two-dimensional overview of both arches and the jaws in one image.' },
      telerontgen: { name: 'Lateral cephalometric X-ray', detail: 'A side view of the teeth and jaws, used mainly for orthodontic planning.' },
      cbct: { name: '3D dental CT (CBCT)', detail: 'A three-dimensional scan of a specific area when treatment planning needs more spatial detail.' },
    },
  },
  sk: {
    metaTitle: 'Zubný RTG a CBCT v Ostrihome ešte dnes | Crown Dental',
    description: 'Zubný RTG a CBCT v Ostrihome na adrese Petőfi Sándor utca 11. Snímku zhotovíme v deň návštevy aj bez objednania. Na pracovisku počkáte najviac 15 minút.',
    centre: 'Crown Dental Belváros · Centrum zubného CT a RTG',
    heading: 'Zubný röntgen a CBCT v Ostrihome',
    day: 'Snímku zhotovíme v deň návštevy.',
    walkIn: 'Počas ordinačných hodín môžete prísť aj bez objednania.',
    wait: 'Na mieste budete na zhotovenie snímky čakať najviac 15 minút.',
    book: 'Požiadať o termín', scansTitle: 'Vyšetrenia a ceny', practical: 'Návšteva ambulancie',
    referral: 'Čo si mám priniesť?',
    referralDetail: 'Ak máte odporúčanie alebo žiadanku na vyšetrenie, prineste ju so sebou. Prísť môžete aj bez nej. Zubný lekár podľa vašej anamnézy a účelu vyšetrenia posúdi, či potrebujete snímku a ktorý typ je vhodný.',
    report: 'Na recepcii sa môžete informovať, kedy bude k dispozícii váš nález.',
    clinic: 'Adresa a ordinačné hodiny', feesLink: 'Kompletný cenník ošetrení', photo: 'Ilustračný obrázok',
    scans: {
      kisrontgen: { name: 'Intraorálny RTG jedného zuba', detail: 'Podrobná snímka jedného zuba a jeho bezprostredného okolia.' },
      panorama: { name: 'Panoramatický RTG (OPG)', detail: 'Dvojrozmerná snímka oboch zubných oblúkov a čeľustí.' },
      telerontgen: { name: 'Bočná kefalometrická snímka', detail: 'Bočná snímka zubov a čeľustí, ktorá sa využíva najmä pri plánovaní ortodontickej liečby.' },
      cbct: { name: '3D zubné CT (CBCT)', detail: 'Trojrozmerná snímka vybranej oblasti, keď sú na plánovanie liečby potrebné priestorové detaily.' },
    },
  },
  de: {
    metaTitle: 'Zahnröntgen und DVT am selben Tag in Esztergom | Crown Dental',
    description: 'Zahnröntgen und DVT in Esztergom, Petőfi Sándor utca 11. Aufnahme am selben Tag, auch ohne Termin. Vor Ort warten Sie höchstens 15 Minuten auf die Aufnahme.',
    centre: 'Crown Dental Belváros · Zentrum für DVT und Zahnröntgen',
    heading: 'Zahnröntgen und 3D-Röntgen in Esztergom',
    day: 'Ihre Aufnahme ist noch am selben Tag möglich.',
    walkIn: 'Sie können während der Öffnungszeiten auch ohne Termin kommen.',
    wait: 'Vor Ort warten Sie höchstens 15 Minuten auf die Aufnahme.',
    book: 'Termin anfragen', scansTitle: 'Aufnahmen und Preise', practical: 'Ihr Besuch in der Praxis',
    referral: 'Was soll ich mitbringen?',
    referralDetail: 'Bringen Sie bitte Ihre Überweisung oder den Untersuchungsauftrag mit, falls vorhanden. Sie können auch ohne Überweisung kommen. Die Zahnärztin oder der Zahnarzt entscheidet anhand Ihrer Vorgeschichte und der Fragestellung, ob und welche Aufnahme medizinisch sinnvoll ist.',
    report: 'Am Empfang erfahren Sie, wann Sie mit Ihrem Befund rechnen können.',
    clinic: 'Adresse und Öffnungszeiten', feesLink: 'Vollständige Preisliste', photo: 'Illustration',
    scans: {
      kisrontgen: { name: 'Einzelzahnaufnahme', detail: 'Detaillierte Röntgenaufnahme eines Zahns und seiner unmittelbaren Umgebung.' },
      panorama: { name: 'Panoramaröntgen (OPG)', detail: 'Zweidimensionale Übersicht beider Zahnreihen und Kiefer auf einer Aufnahme.' },
      telerontgen: { name: 'Fernröntgenseitenbild (FRS)', detail: 'Seitliche Aufnahme der Zähne und Kiefer, vor allem für die kieferorthopädische Planung.' },
      cbct: { name: '3D-Röntgen (DVT / CBCT)', detail: 'Dreidimensionale Aufnahme eines bestimmten Bereichs, wenn für die Planung räumliche Details benötigt werden.' },
    },
  },
} satisfies Record<SupportedLocale, ImagingCopy>;
