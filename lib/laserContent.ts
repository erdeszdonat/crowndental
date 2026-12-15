import type { LaserGuideKey } from './laserGuides';
import type { LaserSlug } from './laserPrices';
import type { SupportedLocale } from './seo';

type Service = {
  title: string;
  metaTitle: string;
  description: string;
  introduction: string;
  imageAlt: string;
  cta: string;
  featuredNote: string;
  priceHeading: string;
  process: string[];
  questions: { q: string; a: string }[];
  other: string;
};

type LaserContent = {
  min: string;
  illustration: string;
  prices: string;
  timeNote: string;
  sections: Record<'serules' | 'iny' | 'utokezeles' | 'kiegeszites', string>;
  processTitle: string;
  faq: string;
  sources: string;
  guidesTitle: string;
  guides: Record<LaserGuideKey, string>;
  services: Record<LaserSlug, Service>;
};

export const laserContent: Record<SupportedLocale, LaserContent> = {
  hu: {
    min: 'perc', illustration: 'Illusztráció', prices: 'Kezelések és árak',
    timeNote: 'Az árak egy alkalomra vonatkoznak. Az idő a rendelőben lefoglalt idősávot jelöli.',
    sections: { serules: 'Afta, herpesz és szájsebek', iny: 'Íny és fogágy', utokezeles: 'Műtét utáni kiegészítő kezelés', kiegeszites: 'Kizárólag más kezelés mellett' },
    processTitle: 'Mi történik a rendelőben?', faq: 'Gyakori kérdések', sources: 'Szakmai források', guidesTitle: 'Pácienseink kérdezték',
    guides: {
      afta: 'Fáj az afta evés közben? Mikor segíthet a lágylézer?',
      irritation: 'Mi a teendő, ha a fogsor vagy a fogszabályozó feltöri a száját?',
      aftercare: 'Foghúzás után újra fáj. Mikor kell kontrollra menni?',
      apdt: 'Mit jelent az aPDT a fogágybetegség kezelési tervében?',
    },
    services: {
      'lagylezer-terapia': {
        title: 'Fogászati lágylézer-terápia Esztergomban',
        metaTitle: 'Afta lézeres kezelése és lágylézer-terápia Esztergomban',
        description: 'Afta lézeres kezelése 8 000 Ft-ért, külön vizsgálati díj nélkül. Kérjen időpontot afta, fogsor okozta feltörés vagy szájsebészeti utókezelés miatt.',
        introduction: 'Már egy korty víz is csípi az aftáját? A lágylézer segíthet enyhíteni a fájdalmat. Ha ismeri ezt a visszatérő panaszt, közvetlenül a kezelésre kérhet időpontot.',
        imageAlt: 'Páciens az érzékeny területet mutatja a szája mellett.',
        cta: 'Időpontot kérek aftakezelésre',
        featuredNote: 'Aftakezelésnél nincs külön vizsgálati díj.',
        priceHeading: 'A lágylézer-kezelések árai',
        process: [
          'Mutassa meg, hol fáj. Megnézzük a területet, és rákérdezünk, mióta tart a panasz. Ha a fogsor dörzsöl, hozza magával, hogy az illeszkedését is ellenőrizhessük.',
          'A Safe Laser® 150 készülékkel célzottan megvilágítjuk az érintett területet. A kezelés során nem vágjuk meg a nyálkahártyát.',
          'Elmondjuk, mire figyeljen otthon. Ha a panasz okának megszüntetéséhez igazításra vagy további ellátásra van szükség, ennek díját előre egyeztetjük.',
        ],
        questions: [
          { q: 'Elég egy alkalom az aftámra?', a: 'A fájdalom enyhülhet az első kezelés után, de a javulás mértéke egyéni. Ha a seb két hét alatt sem gyógyul, szokatlanul nagy, vérzik vagy rosszabbodik, kérjen mielőbbi fogorvosi vizsgálatot.' },
          { q: 'Afta vagy ajakherpesz esetén ugyanúgy kérjek időpontot?', a: 'Ajakherpesz gyanúját már időpontkéréskor jelezze. A herpesz fertőző lehet, ezért telefonon egyeztessünk arról, mikor jöjjön a rendelőbe.' },
          { q: 'Foghúzás után erősödik a fájdalom. Mit tegyek?', a: 'Erősödő fájdalom, jelentős duzzanat vagy el nem álló vérzés esetén azonnal hívja kezelőorvosát vagy a fogászati ügyeletet. Ilyenkor sürgős ellenőrzésre van szükség.' },
          { q: 'Helyettesíti a lézer a fogágy tisztítását?', a: 'A fogkövet és a lerakódásokat műszeresen kell eltávolítani. A lézeres kiegészítés előnye fogágybetegség esetén bizonytalan. A kezelőorvossal a lézer nélküli lehetőségeket is átbeszélheti.' },
        ],
        other: 'Antimikrobiális fotodinámiás terápia (aPDT)',
      },
      apdt: {
        title: 'Antimikrobiális fotodinámiás terápia (aPDT)',
        metaTitle: 'aPDT-kezelés Esztergomban – árak kezelt terület szerint',
        description: 'aPDT Esztergomban 1–3 fogra 14 900 Ft-ért. Ismerje meg a fogágykezelést kiegészítő eljárást, a négy díjkategóriát és a kezelés menetét.',
        introduction: 'Egy-két fog mellett mélyebb ínytasakot találtak? Az aPDT során fényérzékenyítő festéket és fényt használunk a baktériumok számának csökkentésére a kezelt területen.',
        imageAlt: 'Fogorvos fogászati modellen mutatja meg az íny és a fog találkozását.',
        cta: 'Időpontot kérek aPDT-re',
        featuredNote: 'A díj a kezelt terület nagyságától függ. Ha még nem tudja, melyik terület érintett, akkor is kérhet időpontot.',
        priceHeading: 'Melyik területet kezeljük?',
        process: [
          'Megmutatjuk, mely fogak mellett van eltérés, és átbeszéljük az íny alatti tisztítás szerepét. A kezelés előtt egyeztetjük a területet és a díjat.',
          'Ha az aPDT mellett döntünk, a már megtisztított területre fényérzékenyítő festéket viszünk fel. A festéket célzottan megvilágítjuk.',
          'Megbeszéljük az otthoni tisztítást és a kontroll időpontját. A kontrollon többek között az ínyvérzés és a tasakmélység változását ellenőrizzük.',
        ],
        questions: [
          { q: 'Mit jelent az egy kvadráns?', a: 'A fogazat negyedét, például a jobb felső fogsort. Egy állcsont az összes felső vagy az összes alsó fogat jelenti. A teljes fogazat mindkét fogívet magában foglalja.' },
          { q: 'Mi a különbség az aPDT és a lágylézer között?', a: 'Az aPDT-nél a fény egy speciális festéket aktivál, hogy a kezelt területen baktériumokat célozzunk meg. Afta lágylézeres kezelésénél festék nélkül világítjuk meg az érzékeny felszínt, elsősorban a fájdalom enyhítésére.' },
          { q: 'Minden fogágykezeléshez érdemes aPDT-t kérni?', a: 'A fogágykezelés alapja az íny alatti műszeres tisztítás és a rendszeres otthoni ápolás. Az aPDT tartós többletelőnye bizonytalan, ezért rutinszerű alkalmazását az európai szakmai irányelv nem javasolja. Az alapkezelés önmagában is választható.' },
          { q: 'Mit tartalmaz az ár?', a: 'Az ár egy aPDT-alkalomra, a kiválasztott területre vonatkozik. A szükséges fogágykezelés díját külön egyeztetjük, mielőtt elkezdjük az ellátást.' },
        ],
        other: 'Lágylézer-terápia aftára és szájsebekre',
      },
    },
  },
  en: {
    min: 'min', illustration: 'Illustration', prices: 'Treatments and prices',
    timeNote: 'Fees are per session. The times shown are appointment slots at the clinic.',
    sections: { serules: 'Mouth ulcers, cold sores and irritation', iny: 'Gum care', utokezeles: 'Care after surgery', kiegeszites: 'Only during another treatment' },
    processTitle: 'What happens at your visit?', faq: 'Common questions', sources: 'Clinical sources', guidesTitle: 'Patient guides',
    guides: {
      afta: 'When can low-level laser therapy help a painful mouth ulcer?',
      irritation: 'What if your denture or braces rub against your mouth?',
      aftercare: 'Pain after an extraction. When should you call the dentist?',
      apdt: 'Where does aPDT fit in your gum treatment plan?',
    },
    services: {
      'lagylezer-terapia': {
        title: 'Low-level laser therapy in Esztergom',
        metaTitle: 'Laser treatment for mouth ulcers in Esztergom',
        description: 'Laser treatment for a mouth ulcer costs 8,000 HUF with no extra examination fee. Request care for sore spots, irritation or after oral surgery.',
        introduction: 'Does even a sip of water sting? Low-level laser therapy may ease the pain of an aphthous ulcer. If you recognise a familiar ulcer, you can request treatment directly.',
        imageAlt: 'A patient points to a tender area near the mouth.',
        cta: 'Request mouth ulcer treatment',
        featuredNote: 'There is no extra examination fee for this mouth ulcer treatment.',
        priceHeading: 'Laser treatment fees',
        process: [
          'Show us where it hurts. We will check the area and ask how long it has been sore. If a denture rubs, bring it so we can check the fit.',
          'We direct the light from the Safe Laser® 150 at the sore area. This involves no incision.',
          'We explain how to care for the area at home. If you need a denture adjustment or other treatment to address the cause, we will discuss the cost with you first.',
        ],
        questions: [
          { q: 'Will one appointment be enough?', a: 'The first session may ease the pain, but the response varies. If an ulcer has not healed within two weeks, is unusually large, bleeds or gets worse, arrange a prompt dental examination.' },
          { q: 'What if I think it is a cold sore?', a: 'Please let us know by phone before you visit. Cold sores can be contagious, so we will advise you on the timing of your appointment.' },
          { q: 'What if pain increases after an extraction?', a: 'For worsening pain, significant swelling or bleeding that will not stop, contact your dentist or an urgent dental service immediately. You need a prompt assessment.' },
          { q: 'Can the laser replace cleaning below the gums?', a: 'Plaque and tartar need to be removed with dental instruments. The additional benefit of laser treatment for periodontitis is uncertain. Your dentist can also discuss options without laser therapy.' },
        ],
        other: 'Antimicrobial photodynamic therapy (aPDT)',
      },
      apdt: {
        title: 'Antimicrobial photodynamic therapy (aPDT)',
        metaTitle: 'Dental aPDT in Esztergom – fees by treatment area',
        description: 'Dental aPDT in Esztergom costs 14,900 HUF for 1–3 teeth. Compare fees by area and learn about its role alongside standard gum treatment.',
        introduction: 'Has your dentist found a deeper pocket beside one or two teeth? In aPDT, we use a light-sensitive dye and focused light to target bacteria in the treated area.',
        imageAlt: 'A dentist uses a model to show where the gums meet the teeth.',
        cta: 'Request an aPDT appointment',
        featuredNote: 'The fee depends on the area treated. You can request an appointment even if you are unsure which area to select.',
        priceHeading: 'Which area needs treatment?',
        process: [
          'We show you the affected teeth and explain the role of cleaning beneath the gums. We agree the area and fee before we start.',
          'If you choose aPDT, we apply a light-sensitive dye to the cleaned area and activate it with focused light.',
          'We discuss home care and arrange a follow-up to check for changes in bleeding and the depth of the gum pockets.',
        ],
        questions: [
          { q: 'What is a quadrant?', a: 'A quadrant is one quarter of your teeth, such as the upper right side. An arch includes all the upper or all the lower teeth. Full-mouth treatment covers both arches.' },
          { q: 'How does aPDT differ from low-level laser therapy?', a: 'In aPDT, light activates a special dye to target bacteria. For an aphthous ulcer, low-level laser therapy uses light without a dye, primarily to ease pain.' },
          { q: 'Does everyone with gum disease need aPDT?', a: 'Professional cleaning below the gum line and daily home care form the basis of treatment. The lasting additional benefit of aPDT is uncertain, and European guidelines advise against its routine use. You can choose standard care alone.' },
          { q: 'What does the fee include?', a: 'Each fee covers one aPDT session for the selected area. We discuss the cost of any underlying periodontal treatment separately before starting.' },
        ],
        other: 'Low-level laser therapy for mouth ulcers and sore spots',
      },
    },
  },
  sk: {
    min: 'min', illustration: 'Ilustračná fotografia', prices: 'Ošetrenia a ceny',
    timeNote: 'Ceny platia za jedno ošetrenie. Uvedený čas označuje dĺžku rezervovaného termínu v ambulancii.',
    sections: { serules: 'Afty, opary a poranenia v ústach', iny: 'Ďasná a parodont', utokezeles: 'Starostlivosť po zákroku', kiegeszites: 'Len ako súčasť iného ošetrenia' },
    processTitle: 'Ako prebieha návšteva?', faq: 'Časté otázky', sources: 'Odborné zdroje', guidesTitle: 'Otázky našich pacientov',
    guides: {
      afta: 'Bolí vás pri jedle afta? Kedy môže pomôcť laser?',
      irritation: 'Čo robiť, ak vás tlačí zubná náhrada alebo strojček?',
      aftercare: 'Po vytrhnutí zuba sa bolesť vrátila. Kedy ísť na kontrolu?',
      apdt: 'Akú úlohu má aPDT pri liečbe parodontitídy?',
    },
    services: {
      'lagylezer-terapia': {
        title: 'Ošetrenie mäkkým laserom v Ostrihome',
        metaTitle: 'Laserové ošetrenie áft a ústnej sliznice v Ostrihome',
        description: 'Laserové ošetrenie afty za 8 000 HUF bez osobitného poplatku za vyšetrenie. Objednajte sa aj pri otlakoch od protézy alebo po zákroku.',
        introduction: 'Štípe vás afta aj pri dúšku vody? Mäkký laser môže pomôcť zmierniť bolesť. Ak sa vám afty opakujú a poznáte ich príznaky, môžete sa objednať priamo na ošetrenie.',
        imageAlt: 'Pacient ukazuje na citlivé miesto pri ústach.',
        cta: 'Objednať sa na ošetrenie afty',
        featuredNote: 'Pri ošetrení afty neúčtujeme osobitný poplatok za vyšetrenie.',
        priceHeading: 'Ceny ošetrenia mäkkým laserom',
        process: [
          'Ukážte nám, kde vás to bolí. Miesto skontrolujeme a opýtame sa, ako dlho ťažkosti trvajú. Ak vás tlačí zubná náhrada, prineste ju so sebou, aby sme skontrolovali, ako sedí.',
          'Svetlo prístroja Safe Laser® 150 nasmerujeme na citlivé miesto. Ošetrenie si nevyžaduje rez do sliznice.',
          'Vysvetlíme vám, ako sa o miesto starať doma. Ak treba upraviť protézu alebo riešiť príčinu ďalším ošetrením, cenu si vopred dohodneme.',
        ],
        questions: [
          { q: 'Stačí na aftu jedna návšteva?', a: 'Bolesť sa môže zmierniť už po prvom ošetrení. Účinok je individuálny. Ak sa ranka do dvoch týždňov nezahojí, je nezvyčajne veľká, krváca alebo sa jej stav zhoršuje, čo najskôr vyhľadajte zubného lekára.' },
          { q: 'Čo ak mám na pere opar?', a: 'Zavolajte nám ešte pred návštevou. Opar môže byť nákazlivý, preto sa spolu dohodneme na vhodnom termíne.' },
          { q: 'Čo robiť, ak sa bolesť po extrakcii zhoršuje?', a: 'Ak sa bolesť zhoršuje, máte výrazný opuch alebo sa krvácanie nedá zastaviť, ihneď kontaktujte svojho zubného lekára alebo zubnú pohotovosť. Potrebujete urgentné vyšetrenie.' },
          { q: 'Môže laser nahradiť čistenie pod ďasnami?', a: 'Povlak a zubný kameň treba odstrániť nástrojmi. Dodatočný prínos lasera pri parodontitíde je neistý. S lekárom si môžete prejsť aj možnosti bez lasera.' },
        ],
        other: 'Antimikrobiálna fotodynamická terapia (aPDT)',
      },
      apdt: {
        title: 'Antimikrobiálna fotodynamická terapia (aPDT)',
        metaTitle: 'aPDT v Ostrihome – ceny podľa rozsahu ošetrenia',
        description: 'Ošetrenie 1 až 3 zubov metódou aPDT v Ostrihome za 14 900 HUF. Porovnajte si ceny a zistite, ako môže aPDT doplniť liečbu parodontitídy.',
        introduction: 'Našiel vám zubný lekár pri jednom alebo dvoch zuboch hlbší parodontálny vačok? Pri aPDT používame svetlocitlivé farbivo a svetlo s cieľom znížiť množstvo baktérií v ošetrovanej oblasti.',
        imageAlt: 'Zubný lekár ukazuje na modeli miesto, kde sa ďasno dotýka zuba.',
        cta: 'Objednať sa na aPDT',
        featuredNote: 'Cena závisí od rozsahu ošetrenia. O termín môžete požiadať aj vtedy, ak ešte neviete, ktorú oblasť vybrať.',
        priceHeading: 'Akú oblasť ošetríme?',
        process: [
          'Ukážeme vám, ktoré zuby sú postihnuté, a vysvetlíme úlohu čistenia pod ďasnami. Pred začiatkom sa dohodneme na rozsahu aj cene.',
          'Ak sa spolu rozhodneme pre aPDT, na vyčistené miesto nanesieme svetlocitlivé farbivo a aktivujeme ho cieleným svetlom.',
          'Preberieme domácu starostlivosť a dohodneme kontrolu. Na nej posúdime krvácanie ďasien a zmeny hĺbky vačkov.',
        ],
        questions: [
          { q: 'Čo je kvadrant?', a: 'Kvadrant je štvrtina chrupu, napríklad horná pravá časť. Jeden zubný oblúk zahŕňa všetky horné alebo všetky dolné zuby. Celý chrup tvoria oba oblúky.' },
          { q: 'V čom sa aPDT líši od mäkkého lasera?', a: 'Pri aPDT svetlo aktivuje špeciálne farbivo pôsobiace na baktérie. Pri afte používame mäkký laser bez farbiva, najmä na zmiernenie bolesti.' },
          { q: 'Je aPDT potrebná pri každej parodontitíde?', a: 'Základom liečby je čistenie pod ďasnami pomocou nástrojov a pravidelná domáca hygiena. Dlhodobý prínos aPDT navyše je neistý a európske odborné usmernenie neodporúča jej rutinné používanie. Môžete si zvoliť aj samotnú základnú liečbu.' },
          { q: 'Čo zahŕňa cena?', a: 'Cena platí za jedno ošetrenie vybranej oblasti metódou aPDT. Cenu potrebnej základnej liečby parodontitídy s vami dohodneme osobitne ešte pred začiatkom.' },
        ],
        other: 'Ošetrenie áft a poranení v ústach mäkkým laserom',
      },
    },
  },
  de: {
    min: 'Min.', illustration: 'Beispielbild', prices: 'Behandlungen und Preise',
    timeNote: 'Die Preise gelten pro Sitzung. Die Zeitangaben beziehen sich auf den reservierten Termin in der Praxis.',
    sections: { serules: 'Aphthen, Lippenherpes und Druckstellen', iny: 'Zahnfleisch und Zahnhalteapparat', utokezeles: 'Nachsorge nach einem Eingriff', kiegeszites: 'Nur in Verbindung mit einer anderen Behandlung' },
    processTitle: 'Wie läuft der Termin ab?', faq: 'Häufige Fragen', sources: 'Fachquellen', guidesTitle: 'Fragen aus unserer Praxis',
    guides: {
      afta: 'Die Aphte schmerzt beim Essen. Wann kann ein Softlaser helfen?',
      irritation: 'Was tun, wenn die Prothese oder die Zahnspange scheuert?',
      aftercare: 'Wieder Schmerzen nach dem Zahnziehen. Wann zur Kontrolle?',
      apdt: 'Welche Rolle spielt die aPDT bei der Parodontitisbehandlung?',
    },
    services: {
      'lagylezer-terapia': {
        title: 'Softlasertherapie in Esztergom',
        metaTitle: 'Aphthen mit dem Softlaser behandeln in Esztergom',
        description: 'Laserbehandlung einer Aphte für 8.000 HUF ohne zusätzliche Untersuchungsgebühr. Terminanfrage auch bei Druckstellen und zur Nachsorge nach Eingriffen.',
        introduction: 'Brennt die Aphte schon bei einem Schluck Wasser? Eine Softlaserbehandlung kann die Schmerzen lindern. Wenn Sie die Beschwerden bereits kennen, können Sie direkt einen Behandlungstermin anfragen.',
        imageAlt: 'Eine Person zeigt auf eine empfindliche Stelle am Mund.',
        cta: 'Termin zur Aphthenbehandlung',
        featuredNote: 'Bei einer Aphthenbehandlung fällt keine zusätzliche Untersuchungsgebühr an.',
        priceHeading: 'Preise der Softlasertherapie',
        process: [
          'Zeigen Sie uns, wo es weh tut. Wir sehen uns die Stelle an und fragen, seit wann sie schmerzt. Bringen Sie bei einer Druckstelle bitte Ihre Prothese mit, damit wir den Sitz prüfen können.',
          'Wir richten das Licht des Safe Laser® 150 gezielt auf die betroffene Stelle. Dabei ist kein Schnitt in die Schleimhaut erforderlich.',
          'Wir besprechen die Pflege zu Hause. Sollte eine Anpassung der Prothese oder eine weitere Behandlung erforderlich sein, klären wir die Kosten vorab mit Ihnen.',
        ],
        questions: [
          { q: 'Reicht bei einer Aphte ein Termin aus?', a: 'Die Schmerzen können bereits nach einer Sitzung nachlassen. Die Wirkung ist individuell. Lassen Sie eine Wunde zeitnah untersuchen, wenn sie nach zwei Wochen nicht verheilt, ungewöhnlich groß ist, blutet oder sich verschlechtert.' },
          { q: 'Was mache ich bei Verdacht auf Lippenherpes?', a: 'Rufen Sie uns bitte vor Ihrem Besuch an. Lippenherpes kann ansteckend sein. Wir besprechen gemeinsam, wann Sie in die Praxis kommen können.' },
          { q: 'Was tun, wenn die Schmerzen nach dem Zahnziehen zunehmen?', a: 'Bei zunehmenden Schmerzen, starker Schwellung oder anhaltender Blutung wenden Sie sich bitte umgehend an Ihre Zahnarztpraxis oder den zahnärztlichen Notdienst. Eine dringende Kontrolle ist erforderlich.' },
          { q: 'Ersetzt der Laser die Reinigung unter dem Zahnfleisch?', a: 'Beläge und Zahnstein müssen mit Instrumenten entfernt werden. Bei Parodontitis ist der zusätzliche Nutzen einer Laserbehandlung ungewiss. Wir besprechen mit Ihnen auch die Behandlung ohne Laser.' },
        ],
        other: 'Antimikrobielle photodynamische Therapie (aPDT)',
      },
      apdt: {
        title: 'Antimikrobielle photodynamische Therapie (aPDT)',
        metaTitle: 'Zahnärztliche aPDT in Esztergom – Preise nach Umfang',
        description: 'aPDT für 1–3 Zähne in Esztergom für 14.900 HUF. Preise nach Behandlungsbereich, Ablauf und Stellenwert als Ergänzung zur Parodontitistherapie.',
        introduction: 'Wurde an einem oder zwei Zähnen eine tiefere Zahnfleischtasche festgestellt? Bei der aPDT setzen wir einen lichtempfindlichen Farbstoff und gezieltes Licht ein, um Bakterien in diesem Bereich zu reduzieren.',
        imageAlt: 'Am Zahnmodell wird der Übergang zwischen Zahn und Zahnfleisch gezeigt.',
        cta: 'Termin für aPDT anfragen',
        featuredNote: 'Der Preis richtet sich nach dem Umfang. Sie können einen Termin anfragen, auch wenn der genaue Bereich noch offen ist.',
        priceHeading: 'Welcher Bereich wird behandelt?',
        process: [
          'Wir zeigen Ihnen die betroffenen Zähne und erläutern, wie die Reinigung unter dem Zahnfleisch abläuft. Umfang und Preis stimmen wir vorher mit Ihnen ab.',
          'Wenn wir uns gemeinsam für die aPDT entscheiden, tragen wir einen lichtempfindlichen Farbstoff auf die gereinigte Stelle auf und aktivieren ihn mit gezieltem Licht.',
          'Wir besprechen die Pflege zu Hause und vereinbaren eine Kontrolle. Dabei prüfen wir unter anderem die Blutungsneigung und die Tiefe der Zahnfleischtaschen.',
        ],
        questions: [
          { q: 'Was bedeutet ein Quadrant?', a: 'Ein Quadrant ist ein Viertel des Gebisses, zum Beispiel die rechte Seite des Oberkiefers. Ein Kiefer umfasst sämtliche oberen oder unteren Zähne. Das gesamte Gebiss umfasst beide Kiefer.' },
          { q: 'Wie unterscheidet sich die aPDT von der Softlasertherapie?', a: 'Bei der aPDT aktiviert das Licht einen speziellen Farbstoff, um Bakterien gezielt zu bekämpfen. Bei einer Aphte setzen wir den Softlaser ohne Farbstoff ein, vor allem zur Schmerzlinderung.' },
          { q: 'Ist die aPDT bei jeder Parodontitis sinnvoll?', a: 'Die Grundlage bilden die instrumentelle Reinigung unter dem Zahnfleisch und die tägliche Mundpflege. Der langfristige Zusatznutzen der aPDT ist ungewiss. Die europäische Leitlinie rät vom routinemäßigen Einsatz ab. Sie können sich für die Basisbehandlung allein entscheiden.' },
          { q: 'Was ist im Preis enthalten?', a: 'Der Preis gilt für eine aPDT-Sitzung im gewählten Bereich. Die Kosten einer erforderlichen Parodontitisbehandlung besprechen wir vorab gesondert.' },
        ],
        other: 'Softlasertherapie bei Aphthen und Druckstellen',
      },
    },
  },
};
