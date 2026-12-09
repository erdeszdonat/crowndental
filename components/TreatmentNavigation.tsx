import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { hygieneCopy, hygieneFee, hygienePrices } from '@/lib/hygiene';
import { localePrefix, type SupportedLocale } from '@/lib/seo';
import styles from './TreatmentNavigation.module.css';

const copy = {
  hu: {
    title: 'Milyen kezelést keres?', general: 'Általános időpontkérés',
    filling: 'Fogtömés', request: 'Időpontot kérek tömésre',
    cleaning: 'Fogkőeltávolítás', scaling: 'Ultrahangos tisztítás', airflow: 'Tisztítás Airflow-val',
    prosthetics: 'Fogpótlások', crowns: 'Koronák és hidak', dentures: 'Kivehető fogsorok', implants: 'Implantátumok',
  },
  en: {
    title: 'Which treatment are you looking for?', general: 'General appointment request',
    filling: 'Dental fillings', request: 'Request a filling',
    cleaning: 'Teeth cleaning', scaling: 'Ultrasonic scaling', airflow: 'Scaling with Airflow',
    prosthetics: 'Restorations and dentures', crowns: 'Crowns and bridges', dentures: 'Removable dentures', implants: 'Dental implants',
  },
  sk: {
    title: 'Aké ošetrenie hľadáte?', general: 'Všeobecná žiadosť o termín',
    filling: 'Zubné výplne', request: 'Objednať sa na výplň',
    cleaning: 'Odstránenie zubného kameňa', scaling: 'Ultrazvukové čistenie', airflow: 'Čistenie s pieskovaním',
    prosthetics: 'Zubné náhrady', crowns: 'Korunky a mostíky', dentures: 'Snímateľné náhrady', implants: 'Zubné implantáty',
  },
  de: {
    title: 'Welche Behandlung suchen Sie?', general: 'Allgemeine Terminanfrage',
    filling: 'Zahnfüllungen', request: 'Termin anfragen',
    cleaning: 'Zahnsteinentfernung', scaling: 'Mit Ultraschall', airflow: 'Mit Airflow',
    prosthetics: 'Zahnersatz', crowns: 'Kronen und Brücken', dentures: 'Prothesen', implants: 'Implantate',
  },
};

export default function TreatmentNavigation({ locale }: { locale: SupportedLocale }) {
  const t = copy[locale];
  const prefix = localePrefix(locale);
  const filling = useTranslations('treatmentPages.fogtomes');
  const { copy: hygiene } = hygieneCopy(locale, 'air-polishing');
  const feePerArch = (amount: number) => `${hygieneFee(locale, amount)} / ${hygiene.unit}`;
  const groups = [
    { title: t.filling, links: [
      { text: filling('heroPriceValue'), path: '/kezelesek/fogtomes', label: `${t.filling} · ${filling('heroPriceValue')}` },
      { text: t.request, path: '/idopont?kezeles=fogtomes' },
    ] },
    { title: t.cleaning, links: [
      { text: t.scaling, path: '/idopont?kezeles=fogko', fee: feePerArch(hygienePrices.fogko) },
      { text: t.airflow, path: '/kezelesek/air-polishing', fee: feePerArch(hygienePrices['air-polishing']) },
    ] },
    { title: t.prosthetics, links: [
      { text: t.crowns, path: '/kezelesek/koronak-hidak' },
      { text: t.dentures, path: '/kezelesek/fogsor' },
      { text: t.implants, path: '/kezelesek/implantatum' },
    ] },
  ];

  return (
    <nav aria-labelledby="treatment-navigation-title" className={styles.nav} data-cta-location="treatment_card">
      <div className="crown-container">
        <p id="treatment-navigation-title" className={styles.title}>{t.title}</p>
        <ul className={styles.groups}>
          {groups.map(group => (
            <li key={group.title}>
              <p className={styles.name}>{group.title}</p>
              <div className={styles.choices}>
                {group.links.map(link => (
                  <Link key={link.path} href={prefix + link.path} prefetch={false}
                    aria-label={'label' in link ? link.label : undefined}>
                    <span>{link.text}</span>
                    {'fee' in link && <small className={styles.fee}>{link.fee}</small>}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <Link className={styles.general} href={prefix + '/idopont'} prefetch={false}>
          {t.general}<ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
