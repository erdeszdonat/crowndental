import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Phone } from 'lucide-react';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import opening from '@/lib/openingAnnouncement.json';
import { localePrefix, type SupportedLocale } from '@/lib/seo';
import styles from './contact.module.css';

const clinics = [CLINIC_LOCATIONS[1], CLINIC_LOCATIONS[0]];

const news = {
  hu: 'A Prímás-szigeti rendelő megnyitásáról',
  en: 'The opening of our Prímás Sziget clinic',
  sk: 'O otvorení ambulancie Prímás Sziget',
  de: 'Zur Eröffnung unserer Praxis auf der Prímás-Insel',
};

export default function ClinicCards({ locale }: { locale: SupportedLocale }) {
  const local = clinicCopy[locale];
  const prefix = localePrefix(locale);
  return (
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
                ? <Link href={`${prefix}/blog/${opening[locale].slug}`}>{news[locale]}</Link>
                : <Link href={`${prefix}/diagnosztika`}>{local.imagingLink}</Link>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
