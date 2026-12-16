import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { clinicCopy } from '@/lib/clinicLocations';
import { localePrefix, normalizeLocale } from '@/lib/seo';
import ClinicCards from '../kapcsolat/ClinicCards';
import styles from '../kapcsolat/contact.module.css';

const copy = {
  hu: {
    title: 'Crown Dental Budapest',
    status: 'A Római-parti rendelőnk még nem nyitott meg. A nyitás dátumát később hirdetjük meg, budapesti időpontot egyelőre nem tudunk adni.',
    address: 'A tervezett rendelő címe',
    book: 'Időpontot kérek Esztergomba',
    confirmation: 'A rendelőt és az időpontot telefonon egyeztetjük.',
    visit: 'Budapestről érkezik Esztergomba?',
    details: 'Mindkét rendelőnkben hétvégén is fogadunk pácienseket. Ha röntgenre vagy CBCT-felvételre érkezik, a belvárosi rendelőt válassza. A Prímás-szigeten saját, ingyenes parkoló várja.',
    travel: 'Utazás és szállás Esztergomban',
  },
  en: {
    title: 'Crown Dental Budapest',
    status: 'Our Római-part clinic is not open yet. We’ll announce the opening date later. Appointments in Budapest are not yet available.',
    address: 'Planned clinic address',
    book: 'Request a visit in Esztergom',
    confirmation: 'We’ll call to confirm the clinic and appointment time.',
    visit: 'Travelling from Budapest to Esztergom?',
    details: 'Both clinics welcome patients at weekends. For an X-ray or CBCT scan, visit our Belváros clinic. Our Prímás Sziget clinic offers free on-site parking.',
    travel: 'Travel and accommodation in Esztergom',
  },
  sk: {
    title: 'Crown Dental Budapešť',
    status: 'Naša ambulancia na nábreží Római-part ešte nie je otvorená. Dátum otvorenia oznámime neskôr. V Budapešti sa zatiaľ nedá objednať.',
    address: 'Adresa plánovanej ambulancie',
    book: 'Požiadať o termín v Ostrihome',
    confirmation: 'Ambulanciu a čas návštevy vám potvrdíme telefonicky.',
    visit: 'Cestujete z Budapešti do Ostrihomu?',
    details: 'V oboch ambulanciách ordinujeme aj cez víkend. Na RTG alebo CBCT príďte do ambulancie Belváros. Pri ambulancii Prímás Sziget môžete parkovať bezplatne na našom parkovisku.',
    travel: 'Cesta a ubytovanie v Ostrihome',
  },
  de: {
    title: 'Crown Dental Budapest',
    status: 'Unsere Praxis am Római-part ist noch nicht geöffnet. Den Eröffnungstermin geben wir später bekannt. Termine in Budapest sind derzeit noch nicht verfügbar.',
    address: 'Adresse der geplanten Praxis',
    book: 'Termin in Esztergom anfragen',
    confirmation: 'Praxis und Uhrzeit bestätigen wir telefonisch.',
    visit: 'Sie reisen aus Budapest nach Esztergom?',
    details: 'Beide Praxen sind auch am Wochenende geöffnet. Für Röntgen- und DVT-Aufnahmen besuchen Sie uns in der Praxis Belváros. Bei unserer Praxis Prímás Sziget parken Sie kostenlos auf dem eigenen Parkplatz.',
    travel: 'Anreise und Unterkunft in Esztergom',
  },
};

export default async function BudapestPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  const prefix = localePrefix(locale);
  const text = copy[locale];
  return (
    <main className={styles.page}>
      <div className="crown-container pb-12">
        <div className={styles.intro}>
          <div>
            <h1>{text.title}</h1>
            <p>{text.status}</p>
            <p className="mt-3"><strong>{text.address}</strong> · 1039 Budapest, Királyok útja 55.</p>
          </div>
          <div className={styles.booking}>
            <Link href={`${prefix}/idopont`}>{text.book} <ArrowRight size={18} aria-hidden="true" /></Link>
            <p>{text.confirmation}</p>
          </div>
        </div>

        <div className="mb-6 border-t border-[var(--crown-line)] pt-7 sm:pt-10">
          <h2>{text.visit}</h2>
          <p className="mt-3 max-w-3xl">{text.details}</p>
          <div className={styles.links}>
            <Link href={`${prefix}/kezelesek#arlista`}>{clinicCopy[locale].allTreatments}</Link>
            <Link href={`${prefix}/utazas-szallas`}>{text.travel}</Link>
          </div>
        </div>
        <ClinicCards locale={locale} />
      </div>
    </main>
  );
}
