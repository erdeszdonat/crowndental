import { BLOG_LANGUAGES, type BlogLanguage } from './blogConfig';
import { laserGuides, laserGuideSlugs, type LaserGuideKey } from './laserGuides';
import { laserBookingPath, laserFee, laserPrices } from './laserPrices';
import { heading, link, paragraph, strong } from './patientGuideBlocks';

type Article = {
  title: string;
  seoTitle: string;
  excerpt: string;
  alt: string;
  intro: string;
  sections: [string, string, ...string[]][];
  treatment: string;
  booking: { title: string; detail: string; action: string };
};

const covers = {
  afta: 'laser/lagylezer.webp',
  irritation: 'laser/irritacio.webp',
  aftercare: 'clinic/esztergom.webp',
  apdt: 'laser/apdt.webp',
};

const sources = {
  afta: [
    ['Mayo Clinic · Canker sores', 'https://www.mayoclinic.org/diseases-conditions/canker-sore/symptoms-causes/syc-20370615'],
    ['NHS · Mouth ulcers', 'https://www.nhs.uk/conditions/mouth-ulcers/'],
    ['NHS · Cold sores', 'https://www.nhs.uk/conditions/cold-sores/'],
    ['Radithia et al. · Systematic Reviews, 2024', 'https://pubmed.ncbi.nlm.nih.gov/39039581/'],
  ],
  irritation: [
    ['Kent Community Health NHS · Caring for your new dentures', 'https://www.kentcht.nhs.uk/leaflet/caring-new-dentures/'],
    ['American Association of Orthodontists · Orthodontic emergencies', 'https://aaoinfo.org/whats-trending/what-is-an-orthodontic-emergency/'],
    ['Mayo Clinic · Canker sores', 'https://www.mayoclinic.org/diseases-conditions/canker-sore/symptoms-causes/syc-20370615'],
  ],
  aftercare: [
    ['University College London Hospitals · Dental extractions', 'https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/dental-extractions-post-operative-instructions'],
    ['Guy’s and St Thomas’ NHS · Dental surgery and recovery', 'https://www.guysandstthomas.nhs.uk/health-information/dental-surgery-and-recovery'],
    ['NHS · Emergency dental care', 'https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/'],
    ['Journal of Oral and Maxillofacial Surgery · Photobiomodulation, 2023', 'https://pubmed.ncbi.nlm.nih.gov/37290483/'],
  ],
  apdt: [
    ['European Federation of Periodontology · S3, R2.5', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7891343/'],
    ['Cochrane · Jervøe-Storm et al., 2024', 'https://www.cochrane.org/evidence/CD011778_antimicrobial-photodynamic-therapy-addition-standard-treatment-gum-disease-around-natural-teeth-or'],
  ],
};

const labels = {
  hu: { sources: 'Szakmai források', illustration: 'A kép illusztráció.', related: 'Kapcsolódó cikk' },
  sk: { sources: 'Odborné zdroje', illustration: 'Ilustračná snímka.', related: 'Súvisiaci článok' },
  en: { sources: 'Sources', illustration: 'Illustrative image.', related: 'Related reading' },
  de: { sources: 'Fachquellen', illustration: 'Symbolbild.', related: 'Zum Weiterlesen' },
};

const related: Partial<Record<LaserGuideKey, LaserGuideKey>> = { afta: 'irritation', irritation: 'afta' };

function articles(language: BlogLanguage): Record<LaserGuideKey, Article> {
  const fee = (id: keyof typeof laserPrices) => laserFee(language, laserPrices[id]);
  const afta = fee('afta');
  const sore = fee('fogsor');
  const aftercare = fee('foghuzas');
  const small = fee('1-3-fog');
  const quadrant = fee('kvadrans');
  const arch = fee('allcsont');
  const full = fee('teljes');

  if (language === 'hu') return {
    afta: {
      title: laserGuides.afta.label,
      seoTitle: 'Afta lézeres kezelése Esztergomban – ár és időpont | Crown Dental',
      excerpt: `Már az első falat is csíp? Az afta lézeres kezelése Esztergomban ${afta}, külön vizsgálati díj nélkül. Mutatjuk, mikor érdemes időpontot kérni.`,
      alt: 'Egy nő az arcán mutatja, hol érzi a szájában a fájdalmat',
      intro: `Ha már jól ismeri a visszatérő aftáját, közvetlenül kérhet időpontot lézeres aftakezelésre az esztergomi Crown Dentalnál. Egy alkalom díja ${afta}. Ehhez nem számítunk fel külön vizsgálati díjat.`,
      sections: [
        ['Afta, kidörzsölődés vagy ajakherpesz?',
          'A kis afta gyakran az ajak vagy az orca belső oldalán jelenik meg. A közepe világos, a széle vörös lehet. A citromlé vagy akár a paradicsom is csípheti. Ha mindig ugyanott, például a fogszabályozó egyik eleme mellett alakul ki a seb, érdemes megmutatni a készüléket is.',
          'Az ajak szélén jelentkező bizsergést követő apró, folyadékkal telt hólyagok inkább ajakherpeszre utalhatnak. Ez fertőző lehet, ezért még indulás előtt jelezze telefonon a rendelőnek.'],
        ['Mit tehetek, amíg fáj?',
          'A kisebb afta általában egy-két hét alatt magától begyógyul. Addig próbáljon puhább ételeket, puha sörtéjű fogkefét és hűvös italokat választani. A ropogós kenyérhéj, a savanyú gyümölcs és az erős fűszer irritálhatja a sebet.'],
        ['Mi történik a lágylézeres kezelésen?',
          'Megnézzük a fájdalmas területet, és ha aftáról van szó, célzottan megvilágítjuk. A cél a fájdalom enyhítése, hogy könnyebb legyen enni és beszélni. A visszatérő afták vizsgálataiban sok páciens kevesebb fájdalmat jelzett, de az eredmény és a gyógyulás ideje egyénenként változik.'],
        ['Mikor mutassam meg mindenképpen?',
          'Kérjen vizsgálatot, ha a seb szokatlanul nagy, vérzik, egyre fájdalmasabb vagy gyakran kiújul. A két hét alatt sem gyógyuló szájsebet akkor is meg kell mutatni, ha már alig fáj. Ha a panasz eltér a megszokottól, ezt jelezze az időpontkéréskor.'],
      ],
      treatment: 'Hogyan zajlik az afta lágylézeres kezelése?',
      booking: { title: 'Közvetlenül kérhet időpontot aftakezelésre', detail: `${afta} egy alkalom, külön vizsgálati díj nélkül. A pontos időpontot munkatársunk egyezteti Önnel.`, action: 'Időpontot kérek aftakezelésre' },
    },
    irritation: {
      title: laserGuides.irritation.label,
      seoTitle: 'Feltörte a száját a fogsor vagy a fogszabályozó? | Crown Dental',
      excerpt: 'Minden falatnál ugyanott nyom a fogsor, vagy mosolygáskor karcol a fogszabályozó vége? Mit vigyen magával, és miért fontos az igazítás a seb kezelése mellett?',
      alt: 'Egy páciens megmutatja, hol dörzsöli az arcát a rögzített fogszabályozó',
      intro: 'Ha ugyanaz a pont minden rágásnál vagy mosolynál újra fáj, figyelje meg, mi ér hozzá. Más igazítás kellhet, ha a fogsor széle nyomja az ínyt, mint ha beszéd közben a fogszabályozó egyik eleme súrolja az arc belső oldalát.',
      sections: [
        ['Az új fogsor melyik része nyom?',
          'Jegyezze meg, evéskor, beszéd közben vagy már behelyezéskor érzi-e a nyomást. Például az, hogy „bal alul fáj, amikor a jobb oldalon rágok”, sokkal többet mond, mint hogy „nem kényelmes”. Hozza el a fogsort, hogy az orvos a nyomáspontot és az illeszkedést együtt ellenőrizhesse.',
          'Otthon ne csiszolja le a szélét. Ha annyira fáj, hogy alig tudja viselni, telefonon egyeztessen a rendelővel, hogyan készüljön a kontrollra.'],
        ['Mi segíthet, ha a fogszabályozó dörzsöl?',
          'Az irritáló elemre tett fogszabályozó viasz átmenetileg védheti az orca belső felszínét. Ha kilóg a drót vége vagy meglazult egy tappancs, jelezze a fogszabályozó orvosnak. Mondja el, melyik oldalon érzi, és hogy a drót szúr-e, vagy inkább egy szélesebb felület dörzsöl.'],
        ['Mikor jön szóba a lágylézer?',
          `Először az ismételt sérülés okát kell megszüntetni. Ha a nyálkahártya érzékeny marad, a fogorvossal megbeszélheti a kiegészítő lágylézeres kezelést. Egy alkalom díja ${sore}. A fogsor vagy a készülék igazítása külön beavatkozás, ennek esetleges díját előre egyeztetjük.`],
        ['Mi van, ha az igazítás után sem javul?',
          'Ha a seb rosszabbodik, vérzik vagy a nyomás megszüntetése után sem kezd javulni, jelentkezzen kontrollra. A két hét alatt sem gyógyuló szájsebet akkor is vizsgáltassa meg, ha biztos benne, hogy eredetileg a készülék okozta.'],
      ],
      treatment: 'Lágylézeres kezelés kidörzsölődés és feltörés esetén',
      booking: { title: 'Hol nyom vagy dörzsöl a készülék?', detail: 'Az időpontkérésnél válassza ki, hogy fogsor vagy fogszabályozó okozta a sérülést. Így az esetleges igazításra is fel tudunk készülni.', action: 'Időpontot kérek' },
    },
    aftercare: {
      title: laserGuides.aftercare.label,
      seoTitle: 'Fájdalom foghúzás után – mikor kell kontroll? | Crown Dental',
      excerpt: 'Mit jelent, ha a második napon jobban feszül az arca, és mit, ha a negyediken újra lüktet a seb? Mikor telefonáljon, és hol van helye a lágylézernek?',
      alt: 'Kezelőszék a Crown Dental esztergomi rendelőjében',
      intro: 'Foghúzás után sokat számít, hogyan változott a fájdalom tegnap óta. Az első két-három napban még fokozódhat a duzzanat és az érzékenység. Ha már javult az állapota, majd néhány nap múlva erős, lüktető fájdalom jelentkezik, még aznap hívja a kezelőorvosát.',
      sections: [
        ['Miért fontos a véralvadék az első napon?',
          'A kihúzott fog helyén véralvadék képződik, amely védi a sebet. Az első 24 órában kerülje az öblögetést, a köpködést és a seb piszkálását. Amíg tart a zsibbadás, könnyű elharapni az ajkát vagy megégetni a száját. A saját szájsebészétől kapott utasításokat kövesse.'],
        ['A harmadik és az ötödik nap között újra fáj',
          'Ha a fájdalom erősödik, és rossz íz vagy kellemetlen szájszag is társul hozzá, száraz fogmeder is állhat a háttérben. A fogorvos megnézi, mi történt a sebbel, és szükség esetén helyben ellátja. Mondja el telefonon, mikor húzták ki a fogát, és melyik napon fordult rosszabbra a helyzet.'],
        ['Mikor kérjek sürgős segítséget?',
          'Láz, gyorsan növekvő arcduzzanat, csillapíthatatlan fájdalom vagy el nem álló vérzés esetén sürgősen kérjen ellátást. Ne várjon az online időpontkérés visszaigazolására. Ha a duzzanat miatt nehéz nyelni vagy levegőt venni, illetve erős, nem csillapodó vérzés esetén hívja a 112-t.'],
        ['Mikor lehet hasznos a lágylézeres utókezelés?',
          `Ha a seb rendben gyógyul, a kezelőorvos kiegészítő lágylézer-terápiát javasolhat a kellemetlenség enyhítésére. Bölcsességfog-műtétek után egyes vizsgálatok rövid távú fájdalomcsökkenést találtak, de az eredmény bizonytalan. A Crown Dentalnál a foghúzás utáni lézerkezelés díja ${aftercare} alkalmanként.`],
      ],
      treatment: 'Lágylézeres utókezelés foghúzás vagy szájsebészeti műtét után',
      booking: { title: 'Utókezelést javasolt a fogorvosa?', detail: 'Az időpont egyeztetésekor mondja el, mikor történt a beavatkozás. Erősödő panasz esetén közvetlenül a kezelőorvosát hívja.', action: 'Utókezelést kérek' },
    },
    apdt: {
      title: laserGuides.apdt.label,
      seoTitle: 'aPDT fogágybetegség esetén – kezelés és árak | Crown Dental',
      excerpt: 'Mit jelent az, ha a kezelési terven egy fog helyett egy kvadráns szerepel? Így működik a fényérzékenyítő anyaggal végzett kezelés, és így számoljuk az árát.',
      alt: 'A fogorvos egy alsó fogsor modelljén mutatja meg az íny szélét',
      intro: 'Az aPDT az antimikrobiális fotodinámiás terápia rövidítése. A fogorvos fényérzékenyítő anyagot juttat a kiválasztott területre, majd azt megfelelő hullámhosszú fénnyel aktiválja. A folyamat célja a helyi baktériumterhelés csökkentése.',
      sections: [
        ['Mi köze van az ínytasaknak a kezeléshez?',
          'Fogágybetegségben a fog és az íny közötti rés mélyebbé válhat. A fogorvos egy vékony mérőeszközzel a fog több pontján ellenőrzi a tasak mélységét, és feljegyzi, hol vérzik az íny. Kérje meg, hogy mutassa meg a saját leletén, mely fogak körül kell beavatkozni.'],
        ['Miben különbözik az aPDT a lágylézertől?',
          'A fájdalmas nyálkahártyán alkalmazott lágylézeres kezelésnél közvetlenül a szövetet világítjuk meg. Az aPDT-nél külön fényérzékenyítő anyag vesz részt a folyamatban. A fény hatására létrejövő reakció a baktériumokat célozza. A lerakódásokat a fogorvos továbbra is műszerekkel távolítja el.'],
        ['Milyen többleteredmény várható?',
          'A 2024-es Cochrane-összefoglaló alapján bizonytalan, hogy az íny alatti tisztítás mellett végzett aPDT hat hónap elteltével érdemi többletjavulást ad-e. Az Európai Parodontológiai Szövetség az I–III. stádiumú fogágybetegségben nem javasolja ezt a kiegészítést a vizsgált 660–670 és 800–900 nm-es hullámhossztartományokban.',
          'Ha az aPDT felmerül a kezelési tervben, érdemes megkérdezni, melyik fog körül miért javasolják, milyen alternatívái vannak, és mikor mérik meg újra a tasakot.'],
        ['Egy fog, egy kvadráns vagy egy teljes fogív?',
          `A jobb felső fogak együtt például egy kvadránst alkotnak. A teljes felső fogív két kvadránsból áll. Az aPDT díja 1–3 fogra ${small}, egy kvadránsra ${quadrant}, egy állcsontra ${arch}, a teljes fogazatra ${full}. Ezek az aPDT árai, a fogágy alapkezelésének díját külön egyeztetjük.`],
      ],
      treatment: 'Az aPDT-kezelés menete és díja területenként',
      booking: { title: 'Szerepel a kezelési tervében az aPDT?', detail: 'Ha már tudja, melyik területet kell kezelni, válassza ki az időpontkérésnél.', action: 'Időpontot kérek aPDT-re' },
    },
  };

  if (language === 'sk') return {
    afta: {
      title: 'Bolí vás afta pri jedle? Kedy môže pomôcť laser?',
      seoTitle: 'Laserové ošetrenie afty v Ostrihome – cena a termín | Crown Dental',
      excerpt: 'Malá ranka na vnútornej strane pery môže znepríjemniť každé sústo. Ako rozoznať príznaky afty, kedy pomôže šetrná strava a ako sa objednať na ošetrenie?',
      alt: 'Pacientka ukazuje na líci miesto, kde ju bolí sliznica',
      intro: `Ak svoju opakujúcu sa aftu už poznáte, v Crown Dental v Ostrihome sa môžete objednať priamo na laserové ošetrenie. Za jedno ošetrenie zaplatíte ${afta} bez ďalšieho poplatku za vyšetrenie.`,
      sections: [
        ['Je to afta, odrenina alebo opar?', 'Malá afta býva na vnútornej strane pery alebo líca. Môže mať svetlý stred a červený okraj. Ak sa ranka stále objavuje vedľa toho istého zámku strojčeka, požiadajte aj o kontrolu strojčeka. Mravčenie na okraji pery, po ktorom sa objavia drobné pľuzgieriky, môže znamenať opar. Je nákazlivý, preto nám pred príchodom zavolajte.'],
        ['Ako si uľahčiť jedenie?', 'Menšia afta sa zvyčajne zahojí do jedného až dvoch týždňov. Skúste mäkké jedlá, chladné nápoje a kefku s jemnými vláknami. Kyslé ovocie, ostré korenie aj tvrdá chlebová kôrka môžu ranku ďalej dráždiť.'],
        ['Čo sa deje v ambulancii?', 'Zubný lekár si pozrie bolestivé miesto. Ak ide o aftu, cielene ju osvetlí nízkovýkonným laserom. Cieľom je zmierniť bolesť pri jedle a rozprávaní. V štúdiách pacienti s opakujúcimi sa aftami často uvádzali úľavu, no účinok aj čas hojenia sa líšia.'],
        ['Kedy je potrebné vyšetrenie?', 'Ak je ranka nezvyčajne veľká, krváca, bolí čoraz viac alebo sa často vracia, objednajte sa na vyšetrenie. Ranku, ktorá sa nezahojí do dvoch týždňov, treba skontrolovať, aj keď už takmer nebolí.'],
      ],
      treatment: 'Ako prebieha laserové ošetrenie afty?',
      booking: { title: 'Objednajte sa priamo na ošetrenie afty', detail: `Jedno ošetrenie stojí ${afta} bez osobitného poplatku za vyšetrenie. Termín si s vami dohodneme.`, action: 'Mám záujem o ošetrenie afty' },
    },
    irritation: {
      title: 'Tlačí vás protéza alebo vám strojček odiera líce?',
      seoTitle: 'Otlaky od zubnej náhrady a odreniny od strojčeka | Crown Dental',
      excerpt: 'Čo ak protéza tlačí iba pri hryzení a strojček škriabe pri úsmeve? Čo priniesť na kontrolu a kedy sa dá ošetriť aj podráždená sliznica?',
      alt: 'Pacient s fixným strojčekom ukazuje zubnej lekárke miesto, ktoré ho odiera',
      intro: 'Všimnite si, pri ktorom pohybe sa bolesť ozve. Keď okraj protézy tlačí na ďasno pri žuvaní, lekár bude kontrolovať iné miesto, ako keď koniec drôtika pri úsmeve odiera líce.',
      sections: [
        ['Čo povedať pri kontrole protézy?', 'Pomôže aj presný opis, napríklad „Vľavo dole ma tlačí, keď žujem napravo“. Prineste protézu so sebou, aby lekár skontroloval, ako dosadá na sliznicu. Okraj doma nebrúste. Ak je nosenie veľmi bolestivé, zavolajte a dohodnite sa, ako sa pripraviť na návštevu.'],
        ['Čo pomôže pri odieraní strojčekom?', 'Ortodontický vosk na mieste, ktoré odiera líce, môže dočasne chrániť sliznicu. Ak vyčnieva drôtik alebo sa uvoľnil zámok, ozvite sa svojmu čeľustnému ortopédovi. Uveďte, na ktorej strane sa to stalo a čo vás pichá.'],
        ['Kedy možno zvážiť laser?', `Najskôr treba odstrániť príčinu dráždenia. Ak je ranka stále citlivá, s lekárom si môžete prejsť možnosti doplnkového ošetrenia laserom. Cena jedného ošetrenia je ${sore}. Prípadný poplatok za úpravu protézy alebo strojčeka si dohodnete osobitne.`],
        ['Čo ak sa ranka nehojí?', 'Ak krváca, zhoršuje sa alebo sa nezačína hojiť ani po úprave pomôcky, vyžiadajte si kontrolu. Ranka, ktorá sa nezahojí do dvoch týždňov, si vyžaduje vyšetrenie aj vtedy, ak poznáte príčinu poranenia.'],
      ],
      treatment: 'Laserové ošetrenie poranenej sliznice úst',
      booking: { title: 'Kde vás pomôcka tlačí?', detail: 'Pri žiadosti o termín vyberte, či ide o protézu alebo strojček. Budeme môcť počítať aj s prípadnou úpravou.', action: 'Požiadať o termín' },
    },
    aftercare: {
      title: 'Po vytrhnutí zuba sa bolesť vrátila. Kedy ísť na kontrolu?',
      seoTitle: 'Bolesť po vytrhnutí zuba – kedy na kontrolu? | Crown Dental',
      excerpt: 'Opuch na druhý deň a nová pulzujúca bolesť na štvrtý deň môžu znamenať rôzne veci. Kedy volať lekárovi a kedy má význam doplnkové ošetrenie?',
      alt: 'Zubárske kreslo v ambulancii Crown Dental v Ostrihome',
      intro: 'Porovnajte, ako sa cítite dnes a ako vám bolo včera. Prvé dva až tri dni sa môže bolesť aj opuch zväčšovať. Ak sa stav už zlepšoval a po niekoľkých dňoch vás rana začne silno bolieť, zavolajte zubnému lekárovi ešte v ten deň.',
      sections: [
        ['Prečo chrániť krvnú zrazeninu?', 'Zrazenina chráni ranu po vytrhnutí zuba. Prvých 24 hodín ústa prudko nevyplachujte, nevypľúvajte a rany sa nedotýkajte. Pri znecitlivení si môžete ľahko zahryznúť do pery alebo sa popáliť. Riaďte sa pokynmi svojho chirurga.'],
        ['Čo ak sa bolesť zhorší na tretí až piaty deň?', 'Narastajúca bolesť s nepríjemnou chuťou alebo zápachom z úst môže súvisieť so suchým zubným lôžkom. Lekár ranu skontroluje a podľa potreby ošetrí. Povedzte mu, kedy vám zub vytrhli a odkedy sa cítite horšie.'],
        ['Kedy ide o naliehavý stav?', 'Pri horúčke, narastajúcom opuchu tváre, neutíchajúcej bolesti alebo pretrvávajúcom krvácaní vyhľadajte urgentnú pomoc. Nečakajte na potvrdenie žiadosti cez internet. Pri ťažkostiach s dýchaním či prehĺtaním pre opuch alebo pri silnom nezastaviteľnom krvácaní volajte 112.'],
        ['Má pri hojení miesto laser?', `Ak sa rana hojí podľa očakávania, lekár môže navrhnúť doplnkové laserové ošetrenie. Niektoré štúdie po operácii zubov múdrosti zaznamenali krátkodobú úľavu od bolesti, ale dôkazy sú neisté. Za jednu laserovú terapiu po vytrhnutí zuba v Crown Dental zaplatíte ${aftercare}.`],
      ],
      treatment: 'Laserová terapia po extrakcii alebo po operácii',
      booking: { title: 'Odporučil vám lekár následné ošetrenie?', detail: 'Pri dohode o termíne nám povedzte, kedy prebehol zákrok. Pri zhoršení ťažkostí zavolajte priamo svojmu lekárovi.', action: 'Požiadať o následné ošetrenie' },
    },
    apdt: {
      title: 'Čo znamená aPDT v pláne liečby parodontitídy?',
      seoTitle: 'aPDT pri parodontitíde – postup a ceny | Crown Dental',
      excerpt: 'Prečo môže byť v pláne uvedený celý kvadrant namiesto jedného zuba? Vysvetľujeme úlohu svetlocitlivej látky aj spôsob výpočtu ceny.',
      alt: 'Zubný lekár ukazuje okraj ďasna na modeli dolných zubov',
      intro: 'Skratka aPDT označuje antimikrobiálnu fotodynamickú terapiu. Zubný lekár nanesie na vybrané miesto svetlocitlivú látku a aktivuje ju svetlom vhodnej vlnovej dĺžky. Cieľom je znížiť množstvo baktérií na danom mieste.',
      sections: [
        ['Čo je parodontálne vrecko?', 'Pri parodontitíde sa priestor medzi zubom a ďasnom môže prehĺbiť. Lekár zmeria jeho hĺbku sondou na viacerých miestach okolo zuba a zaznamená krvácanie. Požiadajte ho, aby vám v zázname ukázal, ktoré zuby si vyžadujú liečbu.'],
        ['Ako sa aPDT líši od samotného lasera?', 'Pri ošetrení bolestivej sliznice nízkovýkonným laserom sa svetlo aplikuje priamo na tkanivo. Pri aPDT sa pridáva svetlocitlivá látka. Po aktivácii prebehne reakcia zameraná na baktérie. Usadeniny pod ďasnami treba naďalej odstrániť nástrojmi.'],
        ['Čo možno očakávať navyše?', 'Prehľad Cochrane z roku 2024 nenašiel spoľahlivý dôkaz, že pridanie aPDT k čisteniu pod ďasnami vedie po šiestich mesiacoch ku klinicky významnému zlepšeniu. Európska federácia parodontológie pri parodontitíde v štádiách I až III tento doplnok pri skúmaných vlnových dĺžkach 660–670 a 800–900 nm neodporúča. Opýtajte sa na dôvod návrhu, alternatívy a termín ďalšieho merania.'],
        ['Koľko stojí ošetrenie?', `Horné zuby vpravo tvoria jeden kvadrant. Celý horný zubný oblúk má dva kvadranty. Cena aPDT pre 1 až 3 zuby je ${small}, pre jeden kvadrant ${quadrant}, pre jeden oblúk ${arch} a pre celý chrup ${full}. Cenu základnej liečby parodontitídy si dohodnete zvlášť.`],
      ],
      treatment: 'Postup a ceny aPDT podľa rozsahu ošetrenia',
      booking: { title: 'Máte už aPDT v liečebnom pláne?', detail: 'Ak poznáte rozsah ošetrenia, vyberte ho pri žiadosti o termín.', action: 'Požiadať o termín aPDT' },
    },
  };

  if (language === 'en') return {
    afta: {
      title: 'Does eating sting? When low-level laser treatment may help a mouth ulcer',
      seoTitle: 'Laser treatment for mouth ulcers in Esztergom | Crown Dental',
      excerpt: 'Even a tiny ulcer can make the first bite of a meal painful. Here is what can help at home, when to ask for laser treatment and when a sore needs checking.',
      alt: 'A patient points to the sore area beside her lower lip',
      intro: `If you recognise a familiar, recurring aphthous ulcer, you can request a laser appointment directly at Crown Dental in Esztergom. Each session costs ${afta} with no separate examination fee.`,
      sections: [
        ['A mouth ulcer, a sore spot or a cold sore?', 'A small aphthous ulcer often appears inside the lip or cheek. It may have a pale centre and a red rim. If a sore keeps coming back beside the same brace bracket, ask your orthodontist to check the fit. Tingling followed by small fluid-filled blisters on the edge of the lip can suggest a cold sore. Cold sores are contagious, so please call the practice before travelling.'],
        ['What can make meals easier?', 'Small mouth ulcers usually heal on their own within a week or two. Try soft food, cool drinks and a soft toothbrush. Citrus fruit, spicy seasoning and rough toast can all irritate the sore area.'],
        ['What happens at the appointment?', 'The dentist looks at the sore and, if it is an aphthous ulcer, directs low-level laser light at the area. The aim is to ease pain when you eat and speak. Many people in studies of recurrent ulcers reported less pain, but the amount of relief and the time it takes to heal vary.'],
        ['When should a dentist check it?', 'Arrange an examination if a sore is unusually large, bleeds, becomes more painful or keeps returning. An ulcer that has not healed within two weeks needs checking even if it hardly hurts. Tell us when booking if this sore is different from your usual ones.'],
      ],
      treatment: 'What to expect from laser treatment for a mouth ulcer',
      booking: { title: 'Request a mouth ulcer appointment directly', detail: `Each session costs ${afta} with no extra examination fee. Our team will contact you to agree a time.`, action: 'Request ulcer treatment' },
    },
    irritation: {
      title: 'Dentures or braces rubbing your mouth? How to find the sore spot',
      seoTitle: 'Sore spots from dentures or braces | Crown Dental',
      excerpt: 'What if a denture only hurts when you chew or a wire catches when you smile? Here is what to bring and why an adjustment can matter as much as treating the sore.',
      alt: 'A patient points out where his fixed braces rub against his cheek',
      intro: 'Try to notice which movement brings on the soreness. A denture edge pressing on your gum when you chew needs a different check from the end of a wire catching your cheek when you smile.',
      sections: [
        ['What should I tell the dentist about my denture?', 'A detail such as “it hurts on the lower left when I chew on the right” helps the dentist identify the pressure point. Bring your denture so the dentist can compare its fit with the sore area. Avoid filing it down yourself. If it is too painful to wear, call the practice for advice before your appointment.'],
        ['Can I protect my cheek from a brace?', 'Orthodontic wax over the part that rubs can temporarily cushion the inside of your cheek. Contact your orthodontist if a wire sticks out or a bracket comes loose. Describe which side is affected and whether you feel a sharp point or a wider area rubbing.'],
        ['When might laser treatment be helpful?', `The first step is to stop the repeated rubbing. If the area remains sore, ask the dentist about additional low-level laser treatment. Each session costs ${sore}. Any fee for adjusting a denture or brace is discussed separately in advance.`],
        ['What if the sore does not improve?', 'Arrange a review if the sore bleeds, gets worse or fails to start healing once the pressure is relieved. Any ulcer still present after two weeks needs checking, even if you are sure what originally caused it.'],
      ],
      treatment: 'Laser treatment for sore spots inside the mouth',
      booking: { title: 'Where does it rub?', detail: 'Select dentures or braces on the booking form so that we can allow for a possible adjustment.', action: 'Request an appointment' },
    },
    aftercare: {
      title: 'Pain after a tooth extraction has come back. When should I call?',
      seoTitle: 'Pain after a tooth extraction – when to call | Crown Dental',
      excerpt: 'Swelling on day two and fresh throbbing pain on day four can mean different things. When should you call the dentist, and when might laser aftercare be an option?',
      alt: 'A treatment chair at Crown Dental in Esztergom',
      intro: 'Compare how you feel today with yesterday. Soreness and swelling can build up over the first two or three days. If you were improving and then develop a strong throbbing pain a few days later, call your treating dentist that day.',
      sections: [
        ['Why does the blood clot matter?', 'A clot protects the socket where the tooth was removed. For the first 24 hours, avoid rinsing, spitting or touching the wound. While you are numb it is easy to bite your lip or burn your mouth. Follow the specific aftercare instructions your surgeon gave you.'],
        ['What if the pain gets worse on days three to five?', 'Worsening pain with an unpleasant taste or bad breath can be a sign of dry socket. The dentist can check the wound and treat the socket if needed. When you call, mention the date of the extraction and the day the pain changed.'],
        ['When do I need urgent help?', 'Seek urgent care for fever, increasing facial swelling, uncontrolled pain or bleeding that will not stop. Do not wait for an online appointment reply. If swelling makes it difficult to breathe or swallow, or if you have heavy uncontrolled bleeding, call 112 in Hungary.'],
        ['Where does laser aftercare fit in?', `If the socket is healing as expected, the dentist may suggest low-level laser treatment for discomfort. Some studies after wisdom tooth surgery found short-term pain relief, though the evidence is uncertain. A laser session after an extraction at Crown Dental costs ${aftercare}.`],
      ],
      treatment: 'Laser aftercare following an extraction or oral surgery',
      booking: { title: 'Has your dentist suggested laser aftercare?', detail: 'When we call, tell us when you had the procedure. If your symptoms are getting worse, call your treating dentist directly.', action: 'Request aftercare' },
    },
    apdt: {
      title: 'What does aPDT mean on my gum treatment plan?',
      seoTitle: 'aPDT for gum disease – how it works and fees | Crown Dental',
      excerpt: 'Why does the estimate mention a quadrant instead of a single tooth? Learn what the light-sensitive dye does and how the dentist works out your fee.',
      alt: 'A clinician shows the gumline on a model of the lower teeth',
      intro: 'aPDT stands for antimicrobial photodynamic therapy. The dentist applies a light-sensitive substance to a selected area and activates it with light of a suitable wavelength. The aim is to reduce the number of bacteria at that site.',
      sections: [
        ['What is a periodontal pocket?', 'With gum disease, the gap between a tooth and the gum may deepen. The dentist measures it with a fine probe at several points around each tooth and records any bleeding. Ask to see which sites on your chart need treatment.'],
        ['How is this different from low-level laser treatment?', 'When treating a sore patch inside the mouth with low-level laser light, the clinician directs the light at the tissue. With aPDT, light activates a separate dye to trigger a reaction targeting bacteria. The dentist still needs instruments to remove deposits below the gumline.'],
        ['How much extra benefit can I expect?', 'A 2024 Cochrane review found considerable uncertainty over whether adding aPDT to cleaning below the gums makes a meaningful difference after six months. For stage I–III periodontitis, the European Federation of Periodontology advises against adding aPDT in the studied 660–670 and 800–900 nm ranges. Ask why it has been proposed for a particular site, what the alternatives are and when the pocket will be measured again.'],
        ['How do the fees work?', `The upper right teeth form one quadrant. The full upper arch includes two quadrants. At Crown Dental, aPDT costs ${small} for one to three teeth, ${quadrant} for one quadrant, ${arch} for one arch and ${full} for the full mouth. The underlying periodontal treatment is priced separately.`],
      ],
      treatment: 'aPDT procedure and prices by treatment area',
      booking: { title: 'Is aPDT already in your care plan?', detail: 'If you know which area is being treated, select it when requesting your appointment.', action: 'Request an aPDT appointment' },
    },
  };

  return {
    afta: {
      title: 'Wenn jeder Bissen brennt. Wann hilft ein Softlaser bei Aphthen?',
      seoTitle: 'Aphthen mit dem Softlaser behandeln in Esztergom | Crown Dental',
      excerpt: 'Schon eine kleine Aphte kann das Essen erschweren. Was Sie zu Hause tun können, wie Sie direkt einen Termin anfragen und wann eine Untersuchung wichtig ist.',
      alt: 'Eine Patientin zeigt auf die schmerzende Stelle neben der Unterlippe',
      intro: `Wenn Sie Ihre wiederkehrenden Aphthen bereits kennen, können Sie bei Crown Dental in Esztergom direkt einen Termin zur Laserbehandlung anfragen. Eine Sitzung kostet ${afta}. Eine zusätzliche Untersuchungsgebühr fällt dafür nicht an.`,
      sections: [
        ['Aphte, Druckstelle oder Lippenherpes?', 'Eine kleine Aphte sitzt häufig an der Innenseite der Lippe oder Wange. Die Mitte kann hell und der Rand gerötet sein. Entsteht die Wunde immer neben demselben Bracket, lassen Sie auch die Zahnspange kontrollieren. Kribbeln am Lippenrand mit anschließender Bläschenbildung kann auf Lippenherpes hindeuten. Da dieser ansteckend ist, rufen Sie bitte vor der Anreise an.'],
        ['Was erleichtert das Essen?', 'Kleine Aphthen heilen meist innerhalb von ein bis zwei Wochen von selbst ab. Weiche Speisen, kühle Getränke und eine weiche Zahnbürste können den Alltag erleichtern. Saures Obst, scharfe Gewürze und harte Brotkrusten können die Stelle zusätzlich reizen.'],
        ['Wie läuft die Behandlung ab?', 'Wir sehen uns die schmerzhafte Stelle an. Handelt es sich um eine Aphte, richten wir das Licht des Softlasers gezielt darauf. Das Ziel ist, die Schmerzen beim Essen und Sprechen zu lindern. In Studien zu wiederkehrenden Aphthen berichteten viele Betroffene über weniger Schmerzen. Wie stark die Linderung ausfällt und wie lange die Heilung dauert, ist individuell verschieden.'],
        ['Wann sollte ich die Stelle untersuchen lassen?', 'Bei ungewöhnlich großen, blutenden, zunehmend schmerzhaften oder häufig wiederkehrenden Wunden ist eine Untersuchung sinnvoll. Ist die Wunde nach zwei Wochen noch nicht verheilt, lassen Sie sie auch dann abklären, wenn sie kaum noch schmerzt.'],
      ],
      treatment: 'So läuft eine Softlaserbehandlung bei Aphthen ab',
      booking: { title: 'Direkt einen Termin zur Aphthenbehandlung anfragen', detail: `Eine Sitzung kostet ${afta} ohne zusätzliche Untersuchungsgebühr. Wir melden uns zur Terminabstimmung.`, action: 'Aphthenbehandlung anfragen' },
    },
    irritation: {
      title: 'Die Zahnprothese drückt oder die Zahnspange scheuert. Was hilft?',
      seoTitle: 'Druckstellen durch Prothese oder Zahnspange | Crown Dental',
      excerpt: 'Wenn die Prothese beim Kauen drückt oder ein Draht beim Lächeln sticht, hilft eine genaue Beschreibung. Was Sie zum Termin mitbringen und wann ein Laser infrage kommt.',
      alt: 'Ein Patient zeigt, wo die feste Zahnspange an seiner Wange scheuert',
      intro: 'Achten Sie darauf, bei welcher Bewegung der Schmerz auftritt. Drückt der Rand der Prothese beim Kauen auf das Zahnfleisch, prüfen wir andere Stellen als bei einem Drahtende, das beim Lächeln an der Wange kratzt.',
      sections: [
        ['Was hilft bei der Kontrolle der Prothese?', 'Ein genauer Hinweis wie „Es drückt links unten, wenn ich rechts kaue“ hilft uns, die Druckstelle zu finden. Bringen Sie die Prothese mit, damit wir ihren Sitz mit der wunden Stelle abgleichen können. Schleifen Sie den Rand zu Hause nicht ab. Falls Sie die Prothese vor Schmerzen kaum tragen können, rufen Sie vor dem Termin an.'],
        ['Was kann die Wange vor der Zahnspange schützen?', 'Kieferorthopädisches Wachs auf dem störenden Teil kann die Wange vorübergehend schützen. Steht ein Draht heraus oder hat sich ein Bracket gelöst, melden Sie sich in Ihrer kieferorthopädischen Praxis. Beschreiben Sie, auf welcher Seite es sticht oder scheuert.'],
        ['Wann kommt der Softlaser infrage?', `Zunächst sollte die Ursache für die wiederholte Reibung behoben werden. Bleibt die Schleimhaut empfindlich, können Sie mit dem Zahnarzt eine ergänzende Softlaserbehandlung besprechen. Eine Sitzung kostet ${sore}. Etwaige Kosten für eine Anpassung der Prothese oder Zahnspange klären wir vorab gesondert.`],
        ['Was tun, wenn die Wunde bleibt?', 'Wenn die Stelle blutet, sich verschlimmert oder nach der Anpassung keine Besserung eintritt, lassen Sie sie kontrollieren. Jede Wunde, die nach zwei Wochen noch nicht verheilt ist, sollte auch bei bekannter Ursache untersucht werden.'],
      ],
      treatment: 'Softlaserbehandlung bei Druckstellen im Mund',
      booking: { title: 'Wo drückt es?', detail: 'Wählen Sie bei der Anfrage aus, ob Ihre Zahnprothese oder Ihre Zahnspange scheuert. So können wir eine mögliche Anpassung berücksichtigen.', action: 'Termin anfragen' },
    },
    aftercare: {
      title: 'Nach dem Zahnziehen kommen die Schmerzen zurück. Wann zur Kontrolle?',
      seoTitle: 'Schmerzen nach dem Zahnziehen – wann zur Kontrolle? | Crown Dental',
      excerpt: 'Eine Schwellung am zweiten Tag und neuer pochender Schmerz am vierten Tag können ganz unterschiedliche Ursachen haben. Wann sollten Sie anrufen?',
      alt: 'Behandlungsstuhl bei Crown Dental in Esztergom',
      intro: 'Vergleichen Sie Ihre Beschwerden mit denen vom Vortag. In den ersten zwei bis drei Tagen können Schmerzen und Schwellung noch zunehmen. Wenn es Ihnen schon besser ging und nach einigen Tagen plötzlich starke pochende Schmerzen einsetzen, rufen Sie noch am selben Tag in der behandelnden Praxis an.',
      sections: [
        ['Warum ist das Blutgerinnsel wichtig?', 'Das Gerinnsel schützt die Wunde im Zahnfach. Vermeiden Sie in den ersten 24 Stunden Spülen, Ausspucken und Berühren der Wunde. Solange die Betäubung wirkt, können Sie sich leicht auf die Lippe beißen oder den Mund verbrennen. Befolgen Sie die Hinweise Ihrer behandelnden Praxis.'],
        ['Was bedeutet stärkerer Schmerz am dritten bis fünften Tag?', 'Zunehmende Schmerzen mit unangenehmem Geschmack oder Mundgeruch können auf eine trockene Alveole hinweisen. Der Zahnarzt kann die Wunde prüfen und bei Bedarf behandeln. Sagen Sie beim Anruf, wann der Zahn entfernt wurde und seit wann es Ihnen schlechter geht.'],
        ['Wann brauche ich dringend Hilfe?', 'Bei Fieber, zunehmender Gesichtsschwellung, unbeherrschbaren Schmerzen oder anhaltender Blutung brauchen Sie dringend medizinische Hilfe. Warten Sie nicht auf eine Onlinebestätigung. Bei Atem- oder Schluckproblemen durch die Schwellung oder bei einer starken, nicht stillbaren Blutung rufen Sie die 112.'],
        ['Wann ist eine Softlaserbehandlung denkbar?', `Bei regelrechter Heilung kann die Praxis ergänzend den Softlaser zur Linderung von Beschwerden vorschlagen. Einige Studien nach Weisheitszahnoperationen zeigten eine kurzfristige Schmerzlinderung, die Aussagekraft ist jedoch begrenzt. Eine Lasersitzung nach einer Zahnentfernung kostet bei Crown Dental ${aftercare}.`],
      ],
      treatment: 'Laserbehandlung nach einer Zahnentfernung oder Operation',
      booking: { title: 'Wurde Ihnen eine Nachbehandlung empfohlen?', detail: 'Sagen Sie uns bei der Terminabsprache, wann der Eingriff war. Bei zunehmenden Beschwerden rufen Sie bitte direkt in der behandelnden Praxis an.', action: 'Nachbehandlung anfragen' },
    },
    apdt: {
      title: 'Was bedeutet aPDT im Behandlungsplan bei Parodontitis?',
      seoTitle: 'aPDT bei Parodontitis – Ablauf und Kosten | Crown Dental',
      excerpt: 'Warum steht auf dem Kostenplan ein Quadrant statt eines einzelnen Zahns? Wie ein lichtempfindlicher Farbstoff eingesetzt wird und wie sich der Preis ergibt.',
      alt: 'Am Modell des Unterkiefers wird der Zahnfleischrand gezeigt',
      intro: 'aPDT steht für antimikrobielle photodynamische Therapie. Der Zahnarzt trägt eine lichtempfindliche Substanz auf die ausgewählte Stelle auf und aktiviert sie mit Licht einer geeigneten Wellenlänge. Ziel ist es, dort die Zahl der Bakterien zu verringern.',
      sections: [
        ['Was ist eine Zahnfleischtasche?', 'Bei Parodontitis kann sich der Spalt zwischen Zahn und Zahnfleisch vertiefen. Der Zahnarzt misst die Tiefe mit einer feinen Sonde an mehreren Stellen jedes Zahns und erfasst Blutungen. Lassen Sie sich auf dem Befund zeigen, an welchen Stellen eine Behandlung nötig ist.'],
        ['Worin liegt der Unterschied zum Softlaser?', 'Bei einer schmerzenden Mundschleimhaut wird das Gewebe direkt mit dem Softlaser beleuchtet. Bei der aPDT kommt ein lichtempfindlicher Farbstoff hinzu. Das Licht löst eine Reaktion aus, die auf Bakterien abzielt. Beläge unter dem Zahnfleisch müssen weiterhin mit Instrumenten entfernt werden.'],
        ['Welchen zusätzlichen Nutzen kann ich erwarten?', 'Laut einer Cochrane-Übersicht von 2024 ist sehr unsicher, ob die aPDT zusätzlich zur Reinigung unter dem Zahnfleisch nach sechs Monaten einen klinisch relevanten Vorteil bringt. Bei Parodontitis der Stadien I bis III rät die Europäische Föderation für Parodontologie von dieser Ergänzung in den untersuchten Bereichen von 660–670 und 800–900 nm ab. Fragen Sie nach dem Grund für den Vorschlag, den Alternativen und dem Zeitpunkt der nächsten Messung.'],
        ['Wie wird der Preis berechnet?', `Die oberen rechten Zähne bilden einen Quadranten. Der gesamte Oberkiefer umfasst zwei Quadranten. Die aPDT kostet für ein bis drei Zähne ${small}, für einen Quadranten ${quadrant}, für einen Kiefer ${arch} und für das gesamte Gebiss ${full}. Die Kosten der parodontalen Grundbehandlung werden gesondert vereinbart.`],
      ],
      treatment: 'Ablauf und Preise der aPDT nach Behandlungsbereich',
      booking: { title: 'Steht die aPDT bereits in Ihrem Behandlungsplan?', detail: 'Wenn Ihnen der Behandlungsbereich bekannt ist, wählen Sie ihn bei der Terminanfrage aus.', action: 'aPDT-Termin anfragen' },
    },
  };
}

export const laserGuidePosts = BLOG_LANGUAGES.flatMap(({ id: language }) => {
  const prefix = language === 'hu' ? '' : '/' + language;
  const copy = articles(language);
  const local = labels[language];

  return (Object.keys(laserGuides) as LaserGuideKey[]).map(key => {
    const { title, seoTitle, excerpt, intro, alt, sections, treatment, booking } = copy[key];
    const slug = laserGuideSlugs[key][language];
    const guide = laserGuides[key];
    const sibling = related[key];
    const treatmentHref = prefix + guide.treatmentPath;
    const bookingHref = prefix + (key === 'aftercare' ? laserBookingPath('foghuzas') : '/idopont?kezeles=' + guide.bookingTreatment);
    const blocks = [
      paragraph(intro),
      ...sections.flatMap(([label, ...text]) => [heading(label), ...text.map(value => paragraph(value))]),
      paragraph(link(treatment, treatmentHref)),
      paragraph(link(booking.action, bookingHref)),
      ...(sibling ? [paragraph(strong(local.related + ' · '), link(copy[sibling].title, prefix + '/blog/' + laserGuideSlugs[sibling][language]))] : []),
      paragraph(strong(local.sources)),
      ...sources[key].map(([label, url]) => paragraph(link(label, url))),
    ];
    return {
      _id: slug, language, category: 'professional', slug, title, seoTitle, seoDescription: excerpt, excerpt,
      publishedAt: '2026-12-15', _updatedAt: '2026-12-15', authorName: 'Crown Dental',
      imageUrl: 'https://www.crowndental.hu/images/' + covers[key],
      mainImage: { alt, caption: key === 'aftercare' ? undefined : local.illustration },
      laserCta: { ...booking, href: bookingHref, treatment, treatmentHref },
      content: blocks.map((block, index) => ({ ...block, _key: 'block-' + index })),
    };
  });
});
