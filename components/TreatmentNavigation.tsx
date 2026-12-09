import Link from 'next/link';
import { ArrowRight, ChevronDown, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { hygieneCopy, hygieneFee, hygienePrices } from '@/lib/hygiene';
import { localePrefix, type SupportedLocale } from '@/lib/seo';
import DiagnosticsSpotlight from './DiagnosticsSpotlight';
import styles from './TreatmentNavigation.module.css';

const copy = {
  hu: {
    book: 'Időpontkérés', since: '1994 óta', headline: ['Fogászat', 'Esztergomban'], cityHeadline: ['Fogorvos', 'Esztergomban'],
    lead: 'Két rendelő, saját fogtechnikai labor.', locations: 'Rendelőink', title: 'Kezeléseink', all: 'Összes kezelés',
    prosthetics: 'Fogpótlások', prostheticNote: 'Koronától az implantátumig', crowns: 'Koronák és hidak', dentures: 'Kivehető fogsorok', implants: 'Implantátumok',
    filling: 'Fogtömés', details: 'A kezelés menete és ára', request: 'Időpontkérés tömésre',
    cleaning: 'Fogkőeltávolítás', scaling: 'Ultrahangos tisztítás', airflow: 'Tisztítás Airflow-val', from: '‑tól',
  },
  en: {
    book: 'Request a visit', since: 'Since 1994', headline: ['Dental care', 'in Esztergom'], cityHeadline: ['Your dentist', 'in Esztergom'],
    lead: 'Two clinics and our own dental laboratory.', locations: 'Our clinics', title: 'Treatments', all: 'All treatments',
    prosthetics: 'Tooth replacement', prostheticNote: 'Crowns, bridges, dentures and implants', crowns: 'Crowns and bridges', dentures: 'Removable dentures', implants: 'Dental implants',
    filling: 'Dental fillings', details: 'Treatment and fees', request: 'Request a filling',
    cleaning: 'Teeth cleaning', scaling: 'Ultrasonic scaling', airflow: 'Cleaning with Airflow', from: 'From ',
  },
  sk: {
    book: 'Požiadať o termín', since: 'Od roku 1994', headline: ['Zubná klinika', 'v Ostrihome'], cityHeadline: ['Zubár', 'v Ostrihome'],
    lead: 'Dve ambulancie a vlastné zubné laboratórium.', locations: 'Naše ambulancie', title: 'Ošetrenia', all: 'Všetky ošetrenia',
    prosthetics: 'Zubné náhrady', prostheticNote: 'Od koruniek po implantáty', crowns: 'Korunky a mostíky', dentures: 'Snímateľné náhrady', implants: 'Zubné implantáty',
    filling: 'Zubné výplne', details: 'Priebeh a cena ošetrenia', request: 'Objednať sa na výplň',
    cleaning: 'Dentálna hygiena', scaling: 'Ultrazvukové čistenie', airflow: 'Čistenie s pieskovaním', from: 'Od ',
  },
  de: {
    book: 'Termin anfragen', since: 'Seit 1994', headline: ['Zahnmedizin', 'in Esztergom'], cityHeadline: ['Ihr Zahnarzt', 'in Esztergom'],
    lead: 'Zwei Praxen mit eigenem Dentallabor.', locations: 'Unsere Praxen', title: 'Behandlungen', all: 'Alle Behandlungen',
    prosthetics: 'Zahnersatz', prostheticNote: 'Von der Krone bis zum Implantat', crowns: 'Kronen und Brücken', dentures: 'Herausnehmbare Prothesen', implants: 'Implantate',
    filling: 'Zahnfüllungen', details: 'Ablauf und Kosten', request: 'Termin für eine Füllung',
    cleaning: 'Zahnreinigung', scaling: 'Ultraschallreinigung', airflow: 'Reinigung mit Airflow', from: 'Ab ',
  },
};

export default function TreatmentNavigation({ locale, city = false, festive = false }: { locale: SupportedLocale; city?: boolean; festive?: boolean }) {
  const t = copy[locale];
  const prefix = localePrefix(locale);
  const filling = useTranslations('treatmentPages.fogtomes');
  const { copy: hygiene } = hygieneCopy(locale, 'air-polishing');
  const feePerArch = (amount: number) => `${hygieneFee(locale, amount)} / ${hygiene.unit}`;
  const minFee = hygieneFee(locale, hygienePrices.fogko);
  const cleaningNote = (locale === 'hu' ? minFee + t.from : t.from + minFee) + ' / ' + hygiene.unit;
  const headline = city ? t.cityHeadline : t.headline;
  const groups = [
    { title: t.prosthetics, note: t.prostheticNote, id: 'prosthetics', image: 'ceramic-crown', imageHeight: 733, links: [
      { text: t.crowns, path: '/kezelesek/koronak-hidak' },
      { text: t.dentures, path: '/kezelesek/fogsor' },
      { text: t.implants, path: '/kezelesek/implantatum' },
    ] },
    { title: t.filling, note: filling('heroPriceValue'), id: 'filling', image: 'composite-filling', imageHeight: 733, links: [
      { text: t.details, path: '/kezelesek/fogtomes' },
      { text: t.request, path: '/idopont?kezeles=fogtomes' },
    ] },
    { title: t.cleaning, note: cleaningNote, id: 'hygiene', image: 'ultrasonic-scaling', imageHeight: 588, links: [
      { text: t.scaling, path: '/idopont?kezeles=fogko', fee: feePerArch(hygienePrices.fogko) },
      { text: t.airflow, path: '/kezelesek/air-polishing', fee: feePerArch(hygienePrices['air-polishing']) },
    ] },
  ];
  return (
    <>
      <section className={styles.hero} data-christmas={festive || undefined} aria-labelledby="clinic-heading" data-cta-location="home_hero">
        <picture className={styles.photo}>
          <source media="(max-width: 700px)" srcSet="/images/clinic/esztergom-mobile.webp" />
          <img src="/images/clinic/esztergom.webp" width="1179" height="690" alt="" fetchPriority="high" loading="eager" />
        </picture>
        {festive && <span className={styles.snow} aria-hidden="true" />}
        <div className={styles.heroInner}>
          <p className={styles.since}>{t.since}</p>
          <h1 id="clinic-heading" className={festive && locale === 'hu' ? styles.capped : undefined}>{headline[0]} <em>{headline[1]}</em></h1>
          <p className={styles.lead}>{t.lead}</p>
          <div className={styles.actions}>
            <Link href={prefix + '/idopont'} className={styles.book} prefetch={false}>{t.book}<ArrowRight size={15} aria-hidden="true" /></Link>
            <a className={styles.location} href={city ? '#kapcsolat-rendelo' : '#rendeloink'}><MapPin size={15} aria-hidden="true" />{t.locations}</a>
          </div>
        </div>
      </section>
      <DiagnosticsSpotlight locale={locale} />
      <nav className={styles.nav} aria-labelledby="treatment-navigation-title" data-cta-location="treatment_card">
        <div className={styles.inner}>
          <div className={styles.heading}>
            <h2 id="treatment-navigation-title">{t.title}</h2>
            <Link href={prefix + '/kezelesek'} prefetch={false}>{t.all}<ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className={styles.groups}>
            {groups.map(({ id, title, note, image, imageHeight, links }) => (
              <details key={id} className={styles.group} data-treatment={id} name="clinic-treatments">
                <summary>
                  <picture className={styles.bannerPhoto}>
                    <source media="(max-width: 700px)" srcSet={`/images/treatment-banners/${image}-mobile.webp`} />
                    <img src={`/images/treatment-banners/${image}.webp`} width="1100" height={imageHeight}
                      alt="" loading="lazy" decoding="async" fetchPriority="low" />
                  </picture>
                  <span className={styles.labels}><strong>{title}</strong><small>{note}</small></span>
                  <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />
                </summary>
                <div className={styles.choices}>
                  {links.map(link => (
                    <Link key={link.path} href={prefix + link.path} prefetch={false}>
                      <span>{link.text}{'fee' in link && <small>{link.fee}</small>}</span><ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}
