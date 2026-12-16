'use client';

import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import TreatmentNavigation from '@/components/TreatmentNavigation';
import { clinicServicePrice, type PriceRow } from './clinicPrices';
import { clinicFaqs } from './clinicFaqs';
import { ClinicImage, useTreatmentImage } from './ClinicImages';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import locationGerman from '@/messages/location-de.json';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import { normalizeLocale } from '@/lib/seo';
import GoogleReviewsCta from '@/components/GoogleReviewsCta';
import { translateLocationGerman } from '@/lib/locationGermanFallback';
import {
  MapPin,
  Phone,
  Clock,
  Shield,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Star,
  Users,
  Stethoscope,
  Sparkles,
  ChevronDown,
  Heart,
  Eye,
  Microscope,
  Baby,
  Wrench,
  Scissors,
  ScanLine,
  Search,
  SmilePlus,
  FlaskConical,
} from 'lucide-react';

const germanText = locationGerman.esztergom as Record<string, string>;

function de(value: string) {
  return germanText[value] ?? translateLocationGerman(value);
}

function t(locale: string, hu: string, en: string, sk: string) {
  if (locale === 'de') return de(en);
  if (locale === 'en') return en;
  if (locale === 'sk') return sk;
  return hu;
}

// ─── SERVICE DATA ──────────────────────────────────────────────────────────
const servicesBase = [
  { href: '/kezelesek/implantatum', icon: <Stethoscope className="w-6 h-6" />, slug: 'implantatum' },
  { href: '/kezelesek/koronak-hidak', icon: <Sparkles className="w-6 h-6" />, slug: 'koronak-hidak' },
  { href: '/kezelesek/fogfeherites', icon: <Star className="w-6 h-6" />, slug: 'fogfeherites' },
  { href: '/kezelesek/fogszabalyozas', icon: <SmilePlus className="w-6 h-6" />, slug: 'fogszabalyozas' },
  { href: '/kezelesek/fogsor', icon: <Users className="w-6 h-6" />, slug: 'fogsor' },
  { href: '/kezelesek/szajsebeszet', icon: <Scissors className="w-6 h-6" />, slug: 'szajsebeszet' },
  { href: '/kezelesek/gyokerkezeles', icon: <Microscope className="w-6 h-6" />, slug: 'gyokerkezeles' },
  { href: '/kezelesek/esztetikai-fogaszat', icon: <Eye className="w-6 h-6" />, slug: 'esztetikai-fogaszat' },
  { href: '/kezelesek/allapotfelmeres', icon: <ScanLine className="w-6 h-6" />, slug: 'allapotfelmeres' },
  { href: '/diagnosztika#panorama', icon: <ScanLine className="w-6 h-6" />, slug: 'allapotfelmeres' },
  { href: '/diagnosztika#telerontgen', icon: <ScanLine className="w-6 h-6" />, slug: 'telerontgen' },
  { href: '/diagnosztika#cbct', icon: <ScanLine className="w-6 h-6" />, slug: 'gockutatas' },
  { href: '/kezelesek/gockutatas', icon: <Search className="w-6 h-6" />, slug: 'gockutatas' },
  { href: '/kezelesek/gyerekfogaszat', icon: <Baby className="w-6 h-6" />, slug: 'gyerekfogaszat' },
  { href: '/kezelesek/fogtechnikai-megoldasok', icon: <FlaskConical className="w-6 h-6" />, slug: 'fogtechnika' },
];

const servicesHu = [
  { title: 'Fogimplantátum', description: 'Tartós megoldás foghiányra. Alpha Bio és DIO implantátumok, írásos garanciális feltételekkel.' },
  { title: 'Cirkónium Korona', description: 'Fémmentes koronák és hidak saját fogtechnikai laborunk közreműködésével.' },
  { title: 'Fogfehérítés', description: 'Professzionális fogfehérítés állapotfelmérés és egyéni konzultáció alapján.' },
  { title: 'Fogszabályozás', description: 'Láthatatlan sínek és esztétikus készülékek gyerekeknek és felnőtteknek.' },
  { title: 'Kivehető Fogsorok', description: 'Egyénre szabott megoldások saját laborháttérrel és helyi korrekciós lehetőséggel.' },
  { title: 'Szájsebészet', description: 'Bölcsességfog, csontpótlás, szájsebészeti beavatkozások biztos kézzel.' },
  { title: 'Gyökérkezelés', description: 'A fog megtartását célzó kezelés helyi érzéstelenítésben, egyéni kezelési terv alapján.' },
  { title: 'Esztétikai Fogászat', description: 'Héjak, veneerek, kompozit restaurációk – álmai mosolya.' },
  { title: 'Állapotfelmérés', description: 'Részletes szájvizsgálat és személyre szabott kezelési terv.' },
  { title: 'Panoráma Röntgen', description: 'Áttekintő felvétel a teljes fogazatról és az állcsontokról.' },
  { title: 'Teleröntgen', description: 'Oldalirányú koponyafelvétel fogszabályozási diagnosztikához és pontos kezeléstervezéshez.' },
  { title: '3D CT Felvétel', description: 'Részletes, háromdimenziós képalkotás a pontos diagnózishoz és tervezéshez.' },
  { title: 'Góckutatás', description: 'Fogászati vizsgálat és az indokolt képalkotás a lehetséges gyulladásforrások felmérésére.' },
  { title: 'Gyermekfogászat', description: 'Barátságos, stresszmentes környezetben – hogy a kicsiknél is pozitív élmény legyen.' },
  { title: 'Fogtechnika', description: 'CAD/CAM tervezés, saját labor – a tökéletesség kulcsa.' },
];

const servicesEn = [
  { title: 'Dental Implant', description: 'A durable option for missing teeth using Alpha Bio and DIO systems, subject to written guarantee terms.' },
  { title: 'Zirconia Crown', description: 'Metal-free crowns and bridges made with support from our in-house dental laboratory.' },
  { title: 'Teeth Whitening', description: 'Professional whitening planned after an oral assessment and individual consultation.' },
  { title: 'Orthodontics', description: 'Invisible aligners and aesthetic braces for children and adults.' },
  { title: 'Removable Dentures', description: 'Individually planned dentures with in-house laboratory support and local adjustment options.' },
  { title: 'Oral Surgery', description: 'Wisdom tooth removal, bone grafting, and surgical procedures by expert hands.' },
  { title: 'Root Canal Treatment', description: 'Treatment aimed at retaining the tooth, performed with local anaesthesia and an individual plan.' },
  { title: 'Aesthetic Dentistry', description: 'Veneers, laminates, composite restorations — your dream smile awaits.' },
  { title: 'Dental Check-up', description: 'Detailed oral examination and a personalised treatment plan.' },
  { title: 'Panoramic X-ray', description: 'An overview image of the complete dentition and jaw bones.' },
  { title: 'Cephalometric X-ray', description: 'A lateral skull X-ray for orthodontic diagnostics and accurate treatment planning.' },
  { title: '3D CT Scan', description: 'Detailed three-dimensional imaging for accurate diagnosis and treatment planning.' },
  { title: 'Focal Infection Screening', description: 'Dental examination with clinically indicated imaging to assess possible sources of inflammation.' },
  { title: 'Pediatric Dentistry', description: 'Friendly, stress-free environment — making dentistry a positive experience for children.' },
  { title: 'Dental Lab Services', description: 'CAD/CAM design, in-house lab — the key to perfection.' },
];

const servicesSk = [
  { title: 'Zubný implantát', description: 'Trvalé riešenie chýbajúcich zubov so systémami Alpha Bio a DIO podľa písomných záručných podmienok.' },
  { title: 'Zirkónová korunka', description: 'Bezkovové korunky a mostíky s podporou nášho vlastného zubnotechnického laboratória.' },
  { title: 'Bielenie zubov', description: 'Profesionálne bielenie naplánované po vyšetrení a individuálnej konzultácii.' },
  { title: 'Ortodontia', description: 'Neviditeľné dlahičky a estetické aparáty pre deti aj dospelých.' },
  { title: 'Snímateľná protéza', description: 'Individuálne plánované náhrady s podporou vlastného laboratória a možnosťou miestnej úpravy.' },
  { title: 'Orálna chirurgia', description: 'Extrakcia zubov múdrosti, augmentácia kosti, chirurgické zákroky v skúsených rukách.' },
  { title: 'Ošetrenie koreňových kanálikov', description: 'Ošetrenie zamerané na zachovanie zuba v lokálnej anestézii podľa individuálneho plánu.' },
  { title: 'Estetická stomatológia', description: 'Fazety, laminátové obloženie, kompozitné rekonštrukcie — váš vysnívaný úsmev.' },
  { title: 'Stomatologická prehliadka', description: 'Podrobné vyšetrenie ústnej dutiny a individuálny liečebný plán.' },
  { title: 'Panoramatický RTG', description: 'Prehľadová snímka celého chrupu a čeľustných kostí.' },
  { title: 'Teleröntgen', description: 'Bočný snímok lebky pre ortodontickú diagnostiku a presné plánovanie liečby.' },
  { title: '3D CT snímka', description: 'Podrobné trojrozmerné zobrazenie pre presnú diagnostiku a plánovanie liečby.' },
  { title: 'Vyšetrenie ložísk infekcie', description: 'Zubné vyšetrenie a podľa potreby zobrazovanie na posúdenie možných zdrojov zápalu.' },
  { title: 'Detská stomatológia', description: 'Priateľské, bezstresové prostredie — aby bol zubár pre deti pozitívnym zážitkom.' },
  { title: 'Zubná technika', description: 'CAD/CAM dizajn, vlastné laboratórium — kľúč k dokonalosti.' },
];

function useServices(locale: string) {
  const page = useTranslations('treatmentPages');
  const categories = useTranslations('treatments').raw('priceCategories') as Array<{ items: PriceRow[] }>;
  const fees = categories.flatMap(category => category.items);
  const text = locale === 'de'
    ? servicesEn.map((service) => ({ title: de(service.title), description: de(service.description) }))
    : locale === 'en' ? servicesEn : locale === 'sk' ? servicesSk : servicesHu;

  return servicesBase.map((service, i) => ({ ...service, ...text[i], price: clinicServicePrice(service.href, fees, page) }));
}

function FloatingCTA() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const bookingHref = `${p}/idopont`;

  return (
    <motion.div initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', damping: 20, stiffness: 300, delay: 0.15 }} className="fixed bottom-6 right-6 z-30 hidden md:flex flex-col gap-3 items-end">
      <ClinicPhoneLinks tone="light" />
      <Link
        href={bookingHref}
        className="flex items-center gap-3 bg-gradient-to-r from-sky-600 to-sky-500 text-white px-6 py-4 rounded-full shadow-[0_8px_40px_rgba(2,132,199,0.4)] hover:scale-105 hover:shadow-[0_8px_50px_rgba(2,132,199,0.6)] active:scale-95 transition-all"
      >
        <Calendar className="w-5 h-5" />
        <span className="font-bold">{clinicCopy[normalizeLocale(locale)].book}</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </motion.div>
  );
}

function ClinicEnvironmentSection() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  return (
    <section className="py-16 bg-gradient-to-b from-white to-gray-50 border-b border-gray-100">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-5xl mx-auto">
          <div className="relative rounded-3xl border border-gray-100 bg-white p-8 md:p-12 overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-sky-50 rounded-full blur-[80px]" />
            <div className="relative z-10">
              <div className="flex flex-col lg:flex-row gap-10 items-center">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-sky-50 border border-sky-100 rounded-full text-sky-700 text-sm font-bold uppercase tracking-wider mb-5">
                    <Heart className="w-4 h-4" />
                    {t(locale, 'Páciensközpontú szemlélet', 'Patient-centred care', 'Pacientsky orientovaná starostlivosť')}
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-gray-900 mb-4 leading-tight">
                    {t(locale, 'Kellemes, stresszmentes környezet', 'Calm, stress-free environment', 'Príjemné, bezstresové prostredie')}<br />
                    <span className="text-sky-600">{t(locale, 'Esztergom szívében', 'in the heart of Esztergom', 'v centre Ostrihoma')}</span>
                  </h3>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    {t(locale,
                      'Számunkra fontos, hogy a fogászati kezelés ne szorongással teli élmény legyen. Világos, barátságos várótermünkben nyugodt körülmények között készülhet fel a kezelésre. Rendelőnk kialakításakor mindenki kényelmére gondoltunk.',
                      'We believe dental care should never be a stressful experience. Our bright, welcoming waiting room lets you relax before your treatment. We designed our clinic with everyone\'s comfort in mind.',
                      'Veríme, že stomatologická starostlivosť by nikdy nemala byť stresujúcim zážitkom. V našej svetlej, príjemnej čakárni sa môžete v kľude pripraviť na ošetrenie. Naša ordinácia bola navrhnutá s ohľadom na pohodlie každého.'
                    )}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link href={`${p}/idopont`}>
                      <motion.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl transition-all shadow-md">
                        <Calendar className="w-4 h-4" />
                        {t(locale, 'Konzultáció kérése', 'Request consultation', 'Požiadať o konzultáciu')}
                      </motion.span>
                    </Link>
                  </div>
                </div>
                <div className="flex-shrink-0 w-full lg:w-auto">
                  <div className="bg-gray-50/50 rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-sky-600 border border-gray-100"><SmilePlus className="w-6 h-6" /></div>
                      <div>
                        <span className="block font-bold text-gray-900">{t(locale, 'Modern váróterem', 'Modern waiting room', 'Moderná čakáreň')}</span>
                        <span className="text-sm text-gray-500">{t(locale, 'Nyugodt, tiszta környezet', 'Calm, clean environment', 'Pokojné, čisté prostredie')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-sky-600 border border-gray-100"><Shield className="w-6 h-6" /></div>
                      <div>
                        <span className="block font-bold text-gray-900">{t(locale, 'Könnyű bejutás', 'Easy access', 'Ľahký prístup')}</span>
                        <span className="text-sm text-gray-500">{t(locale, 'Földszinti elhelyezkedés', 'Ground-floor location', 'Prízemná poloha')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-sky-600 border border-gray-100"><CheckCircle2 className="w-6 h-6" /></div>
                      <div>
                        <span className="block font-bold text-gray-900">{t(locale, 'Teljes akadálymentesítés', 'Fully accessible', 'Plná bezbariérovosť')}</span>
                        <span className="text-sm text-gray-500">{t(locale, 'Kerekesszékkel és babakocsival is kényelmes', 'Wheelchair and pushchair friendly', 'Pre vozíčkarov aj kočíky')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function RegionalAuthoritySection() {
  const locale = useLocale();
  const regions = [
    {
      title: t(locale, 'Esztergom és Komárom-Esztergom', 'Esztergom and Komárom-Esztergom', 'Ostrihom a Komárom-Esztergom'),
      text: t(
        locale,
        'Belvárosi rendelőnkben teljes körű fogászati ellátást, helyben végzett diagnosztikát és saját fogtechnikai labort talál.',
        'Our central clinic provides comprehensive dentistry, on-site diagnostics and an in-house dental laboratory.',
        'V centre Ostrihomu poskytujeme komplexnú stomatológiu, diagnostiku priamo na mieste a vlastné zubnotechnické laboratórium.',
      ),
      icon: <MapPin className="h-6 w-6" />,
    },
    {
      title: t(locale, 'Párkány és Dél-Szlovákia', 'Štúrovo and southern Slovakia', 'Štúrovo a južné Slovensko'),
      text: t(
        locale,
        'A Mária Valéria hídon át könnyen elérhetőek vagyunk; szlovák nyelvű tájékoztatás és online időpontkérés is rendelkezésre áll.',
        'We are easy to reach across the Mária Valéria Bridge, with Slovak information and online appointment requests available.',
        'Cez Most Márie Valérie sa k nám dostanete jednoducho; informácie aj online žiadosť o termín sú dostupné v slovenčine.',
      ),
      icon: <Users className="h-6 w-6" />,
    },
    {
      title: t(locale, 'Budapestről érkező páciensek', 'Patients travelling from Budapest', 'Pacienti prichádzajúci z Budapešti'),
      text: t(
        locale,
        'A budapesti rendelő megnyitásáig az esztergomi klinikán fogadjuk a fővárosból érkezőket is, előre egyeztetett időpontban.',
        'Until our Budapest clinic opens, we also welcome patients travelling from the capital at our Esztergom clinic by appointment.',
        'Do otvorenia budapeštianskej kliniky radi privítame pacientov z hlavného mesta v našej ordinácii v Ostrihome po objednaní.',
      ),
      icon: <Clock className="h-6 w-6" />,
    },
  ];

  return (
    <section className="border-y border-sky-100 bg-sky-50/60 py-20" aria-labelledby="regional-dentist-title">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <span className="mb-4 block text-sm font-bold uppercase tracking-[0.2em] text-sky-700">
            {t(locale, 'Helyi fogászati központ', 'Regional dental centre', 'Regionálne centrum stomatológie')}
          </span>
          <h2 id="regional-dentist-title" className="text-3xl font-black leading-tight text-gray-950 md:text-5xl">
            {t(
              locale,
              'Fogorvos Esztergomban, a régió központjában',
              'Your dentist in Esztergom, at the heart of the region',
              'Zubár v Ostrihome pre Štúrovo a južné Slovensko',
            )}
          </h2>
          <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-gray-600">
            {t(
              locale,
              'A Crown Dental 1994 óta működő esztergomi fogászata magyar és szlovák páciensek számára nyújt összehangolt fogorvosi és fogtechnikai ellátást.',
              'Crown Dental has provided coordinated dental and laboratory care in Esztergom for Hungarian, Slovak and international patients since 1994.',
              'Crown Dental je zubná klinika v Ostrihome, ktorá od roku 1994 poskytuje prepojenú stomatologickú a zubnotechnickú starostlivosť aj pacientom zo Slovenska.',
            )}
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-3">
          {regions.map((region) => (
            <article key={region.title} className="rounded-3xl border border-sky-100 bg-white p-7 shadow-sm">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                {region.icon}
              </div>
              <h3 className="text-xl font-black text-gray-950">{region.title}</h3>
              <p className="mt-3 leading-relaxed text-gray-600">{region.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AICalculatorBanner() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const bgImage = useTreatmentImage('fokep');
  return (
    <section className="relative py-20 overflow-hidden bg-gray-950">
      {bgImage && <ClinicImage src={bgImage} sizes="100vw" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />}
      <div className="absolute inset-0 bg-gradient-to-br from-sky-600/90 via-sky-700/90 to-indigo-800/90" />
      <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-cyan-400/20 rounded-full blur-[120px]" />
      <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px]" />
      <div className="relative z-10 container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-white/15 border border-white/20 backdrop-blur-sm rounded-full text-cyan-200 text-sm font-bold tracking-wide uppercase mb-6">
              <Sparkles className="w-4 h-4" />
              {t(locale, 'AI-alapú eszköz', 'AI-powered tool', 'AI nástroj')}
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
              {t(locale, 'Sokallja a máshol kapott', 'Think you\'ve been quoted', 'Zdá sa vám ponuka inej')}{' '}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-sky-200">
                {t(locale, 'árajánlatot?', 'too much?', 'kliniky príliš vysoká?')}
              </span>
            </h2>
            <p className="text-lg md:text-xl text-sky-100/80 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              {t(locale,
                'Töltse fel bármely fogászat árajánlatát, és mesterséges intelligenciánk azonnal összehasonlítja a Crown Dental áraival. Tudja meg percek alatt, mennyit spórolhat a saját laborunknak köszönhetően!',
                'Upload any dental quote and our AI instantly compares it to Crown Dental\'s prices. Find out in minutes how much you can save thanks to our in-house lab!',
                'Nahrajte akúkoľvek cenovú ponuku a naša AI ju okamžite porovná s cenami Crown Dental. Zistite za pár minút, koľko ušetríte vďaka nášmu vlastnému laboratóriu!'
              )}
            </p>
            <Link href={`${p}/#arajanlat-elemzo`}>
              <motion.span whileHover={{ scale: 1.05, boxShadow: '0 0 60px rgba(255,255,255,0.2)' }} whileTap={{ scale: 0.97 }} className="inline-flex max-w-full items-center gap-3 px-3 py-5 [overflow-wrap:anywhere] sm:px-10 bg-white text-sky-700 font-extrabold text-lg rounded-2xl shadow-2xl hover:bg-sky-50 transition-all">
                <Sparkles className="w-6 h-6" />
                {t(locale, 'Árajánlat Elemző Indítása', 'Start Quote Analyser', 'Spustiť analýzu cenovej ponuky')}
                <ArrowRight className="w-5 h-5" />
              </motion.span>
            </Link>
            <div className="flex flex-wrap justify-center gap-6 mt-10 text-sky-200/60 text-sm">
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {t(locale, 'Teljesen ingyenes', 'Completely free', 'Úplne zadarmo')}</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {t(locale, 'Azonnali eredmény', 'Instant result', 'Okamžitý výsledok')}</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {t(locale, 'Adatai biztonságban', 'Your data is secure', 'Vaše údaje sú v bezpečí')}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ service, index, large = false }: { service: ReturnType<typeof useServices>[number]; index: number; large?: boolean }) {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const image = useTreatmentImage(service.slug);
  const imgUrl = service.href.startsWith('/diagnosztika#') ? '/images/diagnostics/imaging-centre.webp' : image;
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ delay: index * 0.08, duration: 0.5 }} className={large ? 'md:col-span-2 md:row-span-2' : ''}>
      <Link href={`${p}${service.href}`} className={`group relative block overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 ${large ? 'h-full min-h-[400px] md:min-h-[500px]' : 'h-full min-h-[320px]'}`}>
        {imgUrl && (
          <div className="absolute inset-0 z-0">
            <ClinicImage src={imgUrl} sizes={large ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-950/40 to-transparent" />
          </div>
        )}
        {!imgUrl && <div className="absolute inset-0 z-0 bg-gradient-to-br from-sky-50 to-gray-50" />}
        <div className="relative z-10 h-full flex flex-col justify-end p-6 md:p-8">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${imgUrl ? 'bg-white/15 backdrop-blur-md text-white border border-white/20' : 'bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white'}`}>{service.icon}</div>
          <h4 className={`text-xl md:text-2xl font-bold mb-2 hyphens-auto [overflow-wrap:anywhere] transition-colors ${imgUrl ? 'text-white' : 'text-gray-900 group-hover:text-sky-600'}`}>{service.title}</h4>
          <p className={`mb-4 leading-relaxed text-sm md:text-base ${imgUrl ? 'text-gray-300' : 'text-gray-500'}`}>{service.description}</p>
          <div className="flex items-center justify-between gap-2">
            <span className={`min-w-0 break-words font-extrabold text-lg ${imgUrl ? 'text-sky-300' : 'text-sky-600'}`}>{service.price}</span>
            <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-all group-hover:translate-x-1 ${imgUrl ? 'bg-white/10 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-sky-50 group-hover:text-sky-600'}`}><ArrowUpRight className="w-5 h-5" /></div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function ServicesSection() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const services = useServices(locale);
  return (
    <section className="py-28 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-sky-600 font-bold uppercase tracking-[0.2em] text-sm mb-4 block">{t(locale, 'Szolgáltatásaink', 'Our Services', 'Naše služby')}</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-6 leading-tight">
              {t(locale, 'Minden kezelés,', 'Every treatment,', 'Všetky ošetrenia,')}{' '}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-cyan-500">{t(locale, 'egy helyen.', 'one place.', 'na jednom mieste.')}</span>
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto font-light">
              {t(locale,
                'A konzultációtól a végleges fogpótlásig – saját laborral, gyorsabban és kedvezőbb áron.',
                'From consultation to final restoration — with our own lab, faster and at a better price.',
                'Od konzultácie po definitívnu náhradu — s vlastným laboratóriom, rýchlejšie a za lepšiu cenu.'
              )}
            </p>
          </motion.div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-7xl mx-auto">
          <ServiceCard service={services[0]} index={0} large />
          {services.slice(1).map((service, i) => <ServiceCard key={i} service={service} index={i + 1} />)}
        </div>
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mt-16">
          <Link href={`${p}/kezelesek#arlista`} className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-2xl transition-all shadow-lg">
            {t(locale, 'Teljes árlista megtekintése', 'View full price list', 'Zobraziť kompletný cenník')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function WhyUsSection() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const laborImage = useTreatmentImage('fokep1');
  const facts = [
    { value: t(locale, '1994 óta', 'Since 1994', 'Od roku 1994'), label: t(locale, 'helyi tapasztalat', 'local experience', 'miestne skúsenosti'), desc: t(locale, 'Régóta működő esztergomi rendelő.', 'A long-established clinic in Esztergom.', 'Dlhodobo pôsobiaca ambulancia v Ostrihome.') },
    { value: t(locale, 'Saját labor', 'In-house lab', 'Vlastné laboratórium'), label: t(locale, 'közvetlen együttműködés', 'direct collaboration', 'priama spolupráca'), desc: t(locale, 'A fogorvos és a fogtechnikus egy csapatban dolgozik.', 'Dentists and dental technicians work as one team.', 'Zubári a zubní technici pracujú v jednom tíme.') },
    { value: t(locale, '4 nyelv', '4 languages', '4 jazyky'), label: t(locale, 'érthető tájékoztatás', 'clear information', 'zrozumiteľné informácie'), desc: t(locale, 'Magyar, szlovák, angol és német kommunikáció.', 'Communication in Hungarian, Slovak, English and German.', 'Komunikácia po maďarsky, slovensky, anglicky a nemecky.') },
    { value: t(locale, 'Írásban', 'In writing', 'Písomne'), label: t(locale, 'kezelési terv', 'treatment plan', 'liečebný plán'), desc: t(locale, 'Vizsgálat után átlátható, személyre szabott javaslat.', 'A transparent, personalised proposal after examination.', 'Prehľadný individuálny návrh po vyšetrení.') },
  ];
  const labFeatures = [
    t(locale, 'CAD/CAM digitális tervezés és gyártás', 'CAD/CAM digital design and manufacturing', 'CAD/CAM digitálny dizajn a výroba'),
    t(locale, 'A kezeléshez igazított gyártás és próba', 'Production and fitting coordinated with the treatment plan', 'Výroba a skúšky koordinované s liečebným plánom'),
    t(locale, 'Helyi javítási és módosítási lehetőség az adott esettől függően', 'Local repairs and adjustments where clinically applicable', 'Miestne opravy a úpravy podľa konkrétneho prípadu'),
    t(locale, 'Közvetlen kommunikáció a fogorvos és a fogtechnikus között', 'Direct communication between dentist and dental technician', 'Priama komunikácia medzi zubárom a zubným technikom'),
    t(locale, 'Prémium anyagok: cirkónium, porcelán, PEEK', 'Premium materials: zirconia, porcelain, PEEK', 'Prémiové materiály: zirkón, porcelán, PEEK'),
  ];
  return (
    <section className="py-28 bg-gray-50 border-t border-gray-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-sky-600 font-bold uppercase tracking-[0.2em] text-sm mb-4 block">{t(locale, 'Ami számít', 'What matters', 'Na čom záleží')}</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-6">{t(locale, 'Miért a Crown Dental?', 'Why Crown Dental?', 'Prečo Crown Dental?')}</h2>
          </motion.div>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto mb-20">
          {facts.map((fact) => (
            <div key={fact.value} className="rounded-3xl border border-gray-100 bg-white p-7 text-center shadow-sm">
              <div className="mb-3 text-2xl font-black tracking-tight text-sky-600">{fact.value}</div>
              <div className="mb-2 font-bold text-gray-900">{fact.label}</div>
              <p className="text-sm leading-relaxed text-gray-500">{fact.desc}</p>
            </div>
          ))}
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-6xl mx-auto">
          <div className="relative rounded-[2rem] overflow-hidden bg-gray-900 shadow-2xl">
            <div className="grid lg:grid-cols-2 items-center">
              <div className="relative h-[300px] lg:h-[500px] bg-gray-800">
                {laborImage && <ClinicImage src={laborImage} sizes="(min-width: 1024px) 560px, 100vw" alt={t(locale, 'Saját fogtechnikai labor', 'In-house dental lab', 'Vlastné zubnotechnické laboratórium')} className="w-full h-full object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-gray-900/60 hidden lg:block" />
              </div>
              <div className="p-8 md:p-12 lg:p-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-sky-500/20 rounded-full text-sky-400 text-sm font-bold mb-6">
                  <Wrench className="w-4 h-4" />
                  {t(locale, 'Saját fogtechnikai labor', 'In-house dental lab', 'Vlastné zubnotechnické laboratórium')}
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-white mb-6 leading-tight">
                  {t(locale, 'A fogorvos és a fogtechnikus közvetlenül együtt dolgozik.', 'Dentists and dental technicians collaborate directly.', 'Zubári a zubní technici spolupracujú priamo.')}
                </h3>
                <ul className="space-y-4 mb-8">
                  {labFeatures.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300">
                      <CheckCircle2 className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`${p}/kezelesek/fogtechnikai-megoldasok`} className="inline-flex items-center gap-2 text-sky-400 font-bold hover:text-sky-300 transition-colors">
                  {t(locale, 'Ismerje meg laborunkat', 'Learn about our lab', 'Spoznajte naše laboratórium')} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function SmileDesignSection() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const esteticImage = useTreatmentImage('esztetikai-fogaszat');
  return (
    <section className="py-20 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="text-sky-600 font-bold uppercase tracking-[0.2em] text-sm mb-4 block">{t(locale, 'Esztétikai fogászat', 'Aesthetic Dentistry', 'Estetická stomatológia')}</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">
              {t(locale, 'Mosolyának', 'Your smile\'s', 'Najlepšia verzia')}{' '}<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-cyan-500">
                {t(locale, 'legjobb verziója.', 'best version.', 'vášho úsmevu.')}
              </span>
            </h2>
            <p className="text-lg text-gray-500 mb-8 leading-relaxed">
              {t(locale,
                'Porcelán héjak, kompozit bonding, fogfehérítés – minden, amitől igazán magabiztosan mosolyoghat. Kérjen személyre szabott esztétikai tervet!',
                'Porcelain veneers, composite bonding, teeth whitening — everything to help you smile with true confidence. Request a personalised aesthetic plan!',
                'Porcelánové fazety, kompozitný bonding, bielenie zubov — všetko, vďaka čomu budete sa usmievať s istotou. Požiadajte o osobný estetický plán!'
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href={`${p}/idopont`}>
                <motion.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="flex items-center gap-3 px-6 py-4 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-2xl transition-all shadow-lg">
                  <Calendar className="w-5 h-5" />
                  {t(locale, 'Konzultáció kérése', 'Request consultation', 'Požiadať o konzultáciu')}
                </motion.span>
              </Link>
              <Link href={`${p}/kezelesek/esztetikai-fogaszat`} className="flex items-center gap-2 px-6 py-4 text-gray-600 hover:text-sky-600 font-bold transition-colors">
                {t(locale, 'Részletek', 'Details', 'Podrobnosti')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
            <div className="relative h-[400px] overflow-hidden rounded-3xl bg-gray-100 shadow-2xl lg:h-[500px]">
              {esteticImage && <ClinicImage src={esteticImage} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />}
            </div>
            <div className="absolute -bottom-4 -left-4 md:bottom-8 md:-left-8 bg-white rounded-2xl p-5 shadow-xl border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-sky-50 rounded-xl flex items-center justify-center"><Heart className="w-6 h-6 text-sky-600" /></div>
                <div>
                  <div className="font-bold text-gray-900 text-lg">{t(locale, 'Saját labor', 'In-house lab', 'Vlastné laboratórium')}</div>
                  <div className="text-gray-500 text-sm">{t(locale, 'közvetlen csapatmunka', 'direct teamwork', 'priama tímová práca')}</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function InlineCalculatorCTA() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const bgImage = useTreatmentImage('fokep');
  return (
    <section className="py-16 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-5xl mx-auto">
          <div className="relative rounded-3xl bg-gray-900 p-8 md:p-14 overflow-hidden shadow-2xl border border-gray-800">
            {bgImage && <ClinicImage src={bgImage} sizes="100vw" className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity" />}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900/90 via-gray-800/90 to-gray-900/90" />
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-[100px]" />
            <div className="absolute -bottom-20 -left-20 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[80px]" />
            <div className="relative z-10 grid md:grid-cols-[1fr,auto] gap-8 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-sky-500/20 rounded-full text-sky-400 text-sm font-bold mb-5">
                  <Sparkles className="w-4 h-4" />
                  {t(locale, 'AI Árajánlat Elemző', 'AI Quote Analyser', 'AI Analyzátor cenovej ponuky')}
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-white mb-4 leading-tight">
                  {t(locale,
                    'Hozza el bármely fogászat ajánlatát – mi megmondjuk, mennyit spórolhat.',
                    'Bring any dental quote — we\'ll tell you exactly how much you can save.',
                    'Prineste akúkoľvek ponuku — povieme vám, koľko ušetríte.'
                  )}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {t(locale,
                    'Töltse fel a kapott árajánlatot, és AI-rendszerünk tételes összehasonlítást készít a Crown Dental áraival.',
                    'Upload the quote you received, and our AI system will create an itemised comparison with Crown Dental\'s prices.',
                    'Nahrajte prijatú ponuku a náš AI systém vytvorí podrobné porovnanie s cenami Crown Dental.'
                  )}
                </p>
              </div>
              <Link href={`${p}/#arajanlat-elemzo`}>
                <motion.span whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-flex max-w-full items-center gap-3 px-5 py-5 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-2xl shadow-lg transition-all">
                  <Sparkles className="w-5 h-5" />
                  {t(locale, 'Elemzés indítása', 'Start analysis', 'Spustiť analýzu')}
                </motion.span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CTASection() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-sky-600 via-sky-700 to-sky-800" />
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
            {t(locale, 'Készen áll az első lépésre?', 'Ready to take the first step?', 'Ste pripravení urobiť prvý krok?')}
          </h2>
          <p className="text-lg md:text-xl text-sky-100/80 mb-12 max-w-2xl mx-auto font-light">
            {clinicCopy[normalizeLocale(locale)].bookingNote}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-5">
            <Link href={`${p}/idopont`}>
              <motion.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="flex items-center justify-center gap-3 px-5 py-5 bg-white text-sky-700 font-bold text-lg rounded-2xl shadow-2xl hover:bg-sky-50 transition-all">
                <Calendar className="w-6 h-6" />
                {clinicCopy[normalizeLocale(locale)].book}
              </motion.span>
            </Link>
            <ClinicPhoneLinks tone="dark" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FAQSection() {
  const locale = useLocale();
  const faqs = clinicFaqs[normalizeLocale(locale)];
  return (
    <section className="py-28 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-sky-600 font-bold uppercase tracking-[0.2em] text-sm mb-4 block">{t(locale, 'Gyakori kérdések', 'FAQ', 'Časté otázky')}</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">{t(locale, 'Hasznos Információk', 'Useful Information', 'Užitočné informácie')}</h2>
            <p className="text-xl text-gray-500 font-light">{t(locale, 'Minden, amit az esztergomi rendelőnkről tudni érdemes.', 'Everything worth knowing about our Esztergom clinic.', 'Všetko, čo stojí za to vedieť o našej ordinácii v Ostrihome.')}</p>
          </motion.div>
        </div>
        <div className="space-y-3">
          {faqs.map(({ q, a }, index) => (
            <details key={q} className="group rounded-2xl border border-gray-200 open:border-sky-200 open:shadow-md" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-6 text-lg font-bold text-gray-900 group-open:text-sky-700 [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-6 pb-6 text-base leading-relaxed text-gray-600 md:text-lg">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactAndMap() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const clinic = CLINIC_LOCATIONS[0];
  const mapsUrl = clinic.mapUrl;
  return (
    <section id="kapcsolat-rendelo" className="scroll-mt-20 py-28 bg-gray-50 border-t border-gray-100">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center max-w-7xl mx-auto">
          <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="text-sky-600 font-bold uppercase tracking-[0.2em] text-sm mb-4 block">{t(locale, 'Kapcsolat', 'Contact', 'Kontakt')}</span>
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">
                {clinic.name}
              </h2>
              <p className="text-lg text-gray-500 max-w-md leading-relaxed">
                {t(locale,
                  'Modern környezetben, akadálymentesített rendelővel, Esztergom szívében várjuk professzionális fogászati ellátással.',
                  'We welcome you in a modern, fully accessible clinic in the heart of Esztergom, with professional dental care.',
                  'Vítame vás v modernej, plne bezbariérovej ordinácii v centre Ostrihoma s profesionálnou stomatologickou starostlivosťou.'
                )}
              </p>
            </motion.div>
            <div className="space-y-6">
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-5 group cursor-pointer">
                <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-sky-600 transition-colors duration-300"><MapPin className="w-6 h-6 text-sky-600 group-hover:text-white transition-colors" /></div>
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">{t(locale, 'Cím', 'Address', 'Adresa')}</h4>
                  <p className="text-xl font-bold text-gray-900 group-hover:text-sky-600 transition-colors">{clinic.address}</p>
                  <span className="inline-flex items-center gap-1 text-sm text-sky-600 font-semibold mt-1 group-hover:underline">{t(locale, 'Útvonaltervezés', 'Get directions', 'Navigovať')} <ArrowUpRight className="w-3.5 h-3.5" /></span>
                </div>
              </a>
              <div className="flex items-start gap-5 group">
                <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-sky-600 transition-colors duration-300"><Phone className="w-6 h-6 text-sky-600 group-hover:text-white transition-colors" /></div>
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">{t(locale, 'Telefon', 'Phone', 'Telefón')}</h4>
                  <ClinicPhoneLinks tone="light" showDistrict />
                </div>
              </div>
              <div className="flex items-start gap-5 group">
                <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-sky-600 transition-colors duration-300"><Clock className="w-6 h-6 text-sky-600 group-hover:text-white transition-colors" /></div>
                <div className="w-full max-w-[300px]">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{t(locale, 'Nyitvatartás', 'Opening Hours', 'Otváracie hodiny')}</h4>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap justify-between items-center gap-x-3">
                      <span className="font-bold text-gray-700">{t(locale, 'Hétfő – Péntek', 'Monday – Friday', 'Pondelok – Piatok')}</span>
                      <span className="whitespace-nowrap font-bold text-gray-900">{clinic.weekdayOpens} – 18:00</span>
                    </div>
                    <div className="flex flex-wrap justify-between items-center gap-x-3">
                      <span className="font-bold text-amber-600">{clinicCopy[normalizeLocale(locale)].weekend}</span>
                      <span className="whitespace-nowrap font-bold text-gray-900">08:00 – 20:00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Link href={`${p}/idopont`}>
              <motion.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-flex max-w-full items-center gap-3 px-5 py-5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-2xl transition-all shadow-lg mt-4">
                <Calendar className="w-5 h-5" />
                {clinicCopy[normalizeLocale(locale)].book}
                <ArrowRight className="w-4 h-4" />
              </motion.span>
            </Link>
          </div>
          <div className="relative h-full min-h-[500px] lg:min-h-[650px]">
            <div className="sticky top-32 h-full rounded-3xl overflow-hidden shadow-2xl border border-gray-200 z-0 bg-white">
              <iframe
                className="absolute inset-0 w-full h-full"
                style={{ minHeight: '500px', border: 0 }}
                src={`https://maps.google.com/maps?hl=${locale}&q=${encodeURIComponent(clinic.address)}&z=16&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                frameBorder="0"
                scrolling="no"
                marginHeight={0}
                marginWidth={0}
                title={clinic.location}
              />
              <div className="absolute bottom-6 left-0 right-0 flex justify-center z-[400]">
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-white text-gray-900 font-bold px-8 py-4 rounded-full shadow-2xl hover:bg-sky-50 hover:text-sky-600 transition-all transform hover:-translate-y-1 active:scale-95 border border-gray-100">
                  <MapPin className="w-5 h-5" />
                  {t(locale, 'Útvonaltervezés', 'Get directions', 'Navigovať')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function EsztergomPage() {
  const locale = normalizeLocale(useLocale());
  const prefix = locale === 'hu' ? '' : `/${locale}`;
  return (
    <main className="min-h-screen bg-white pt-16 sm:pt-20 selection:bg-sky-200 selection:text-sky-900">
      <FloatingCTA />
      <TreatmentNavigation locale={locale} city />
      <ClinicEnvironmentSection />
      <RegionalAuthoritySection />
      <AICalculatorBanner />
      <ServicesSection />
      <WhyUsSection />
      <SmileDesignSection />
      <GoogleReviewsCta />
      <InlineCalculatorCTA />
      <CTASection />
      <FAQSection />
      <ContactAndMap />
      <section className="bg-sky-50 px-4 py-12 text-center">
        <h2 className="mb-4 text-2xl font-bold">{clinicCopy[locale].clinics}</h2>
        <Link href={`${prefix}/primas-sziget`} className="font-semibold text-sky-700 underline underline-offset-4">Crown Dental Prímás Sziget · Helischer József út 6.</Link>
        <p className="mt-3 text-gray-600">{clinicCopy[locale].freeParking} · {clinicCopy[locale].accessible}</p>
      </section>
    </main>
  );
}
