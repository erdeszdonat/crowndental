'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import { getContactCopy, OFFICE_EMAIL, PATIENT_EMAIL } from '@/lib/contact';
import opening from '@/lib/openingAnnouncement.json';
import { localePrefix, normalizeLocale } from '@/lib/seo';
import styles from './contact.module.css';

const clinics = [CLINIC_LOCATIONS[1], CLINIC_LOCATIONS[0]];

const copyByLocale = {
  hu: {
    title: 'Kapcsolat és útvonal',
    urgent: 'Ha fáj a foga, hívjon minket. Hétvégén és ünnepnapokon is rendelünk.',
    confirmation: 'A pontos időpontot és a helyszínt telefonon egyeztetjük.',
    news: 'A Prímás-szigeti rendelő megnyitásáról',
    email: 'Írjon nekünk',
    patient: 'Ha röntgenfelvételt, fotót vagy korábbi árajánlatot küld, írja meg pár szóban, miben segíthetünk.',
  },
  en: {
    title: 'Contact and directions',
    urgent: 'If you have a toothache, give us a call. Both clinics are open on weekends and public holidays.',
    confirmation: 'We’ll call to confirm the time and clinic.',
    news: 'The opening of our Prímás Sziget clinic',
    email: 'Email us',
    patient: 'If you’re sending an X-ray, photo or previous quote, add a short note about how we can help.',
  },
  sk: {
    title: 'Kontakt a cesta k nám',
    urgent: 'Ak vás bolí zub, zavolajte nám. Ordinujeme aj cez víkendy a počas maďarských sviatkov.',
    confirmation: 'Termín a miesto ošetrenia si s vami dohodneme telefonicky.',
    news: 'O otvorení ambulancie Prímás Sziget',
    email: 'Napíšte nám',
    patient: 'Ak nám posielate RTG snímku, fotografiu alebo staršiu cenovú ponuku, stručne nám napíšte, s čím vám môžeme pomôcť.',
  },
  de: {
    title: 'Kontakt und Anfahrt',
    urgent: 'Bei Zahnschmerzen rufen Sie uns bitte an. Wir sind auch am Wochenende und an ungarischen Feiertagen für Sie da.',
    confirmation: 'Wir rufen Sie an, um Uhrzeit und Praxis mit Ihnen abzustimmen.',
    news: 'Zur Eröffnung unserer Praxis auf der Prímás-Insel',
    email: 'Schreiben Sie uns',
    patient: 'Wenn Sie uns ein Röntgenbild, ein Foto oder einen früheren Kostenvoranschlag schicken, schreiben Sie bitte kurz dazu, wie wir Ihnen helfen können.',
  },
};

export default function ContactClient() {
  const locale = normalizeLocale(useLocale());
  const prefix = localePrefix(locale);
  const text = copyByLocale[locale];
  const local = clinicCopy[locale];
  const contact = getContactCopy(locale);

  return (
    <main className={styles.page}>
      <div className="crown-container">
        <div className={styles.intro}>
          <div>
            <h1>{text.title}</h1>
            <p>{text.urgent}</p>
          </div>
          <div className={styles.booking}>
            <Link href={`${prefix}/idopont`}>{local.book} <ArrowRight size={18} aria-hidden="true" /></Link>
            <p>{text.confirmation}</p>
          </div>
        </div>

        <div className={styles.clinics} data-clinic-phones="both">
          {clinics.map(clinic => {
            const island = clinic.id === 'primas-sziget';
            return (
              <section key={clinic.id} className={styles.clinic} aria-labelledby={clinic.id}>
                <div className={styles.identity}>
                  <div className={styles.photo}>
                    <Image
                      src={`/images/clinic/${clinic.path}.webp`}
                      alt=""
                      fill
                      sizes="(max-width: 759px) 25vw, (max-width: 1248px) 45vw, 550px"
                    />
                  </div>
                  <div>
                    <h2 id={clinic.id}>{clinic.name}</h2>
                    <a className={styles.phone} href={`tel:${clinic.phone}`} data-clinic={clinic.id} aria-label={`${clinic.name}, ${clinic.phoneLabel}`}>
                      <Phone size={19} aria-hidden="true" /> {clinic.phoneLabel}
                    </a>
                  </div>
                </div>
                <address>
                  {clinic.address}
                  <a href={clinic.mapUrl} target="_blank" rel="noopener noreferrer">
                    {local.directions} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </address>
                <dl className={styles.hours}>
                  <div><dt>{local.weekdays}</dt><dd>{clinic.weekdayOpens}–18:00</dd></div>
                  <div><dt>{local.weekend}</dt><dd>08:00–20:00</dd></div>
                </dl>
                <p className={styles.access}>{island ? local.freeParking : local.paidParking} · {local.accessible}</p>
                <div className={styles.links}>
                  <Link href={`${prefix}/${clinic.path}`}>{local.details}<span className="sr-only">, {clinic.name}</span></Link>
                  {island
                    ? <Link href={`${prefix}/blog/${opening[locale].slug}`}>{text.news}</Link>
                    : <Link href={`${prefix}/diagnosztika`}>{local.imagingLink}</Link>}
                </div>
              </section>
            );
          })}
        </div>
        <p className={styles.fallback}>{opening[locale].fallback}</p>
      </div>

      <section className={styles.email}>
        <div className="crown-container">
          <h2>{text.email}</h2>
          <div className={styles.mailboxes}>
            <div>
              <h3>{contact.patientLabel}</h3>
              <a href={`mailto:${PATIENT_EMAIL}`}>{PATIENT_EMAIL}</a>
              <p>{text.patient}</p>
            </div>
            <div>
              <h3>{contact.officeLabel}</h3>
              <a href={`mailto:${OFFICE_EMAIL}`}>{OFFICE_EMAIL}</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
