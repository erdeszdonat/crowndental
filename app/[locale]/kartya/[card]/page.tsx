import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Accessibility, ArrowDown, ArrowUpRight, CalendarDays, ChevronRight, Clock3,
  ContactRound, MapPin, Navigation, ParkingCircle, Phone, Star,
} from 'lucide-react';
import { getNfcCard, getHygienist, NFC_CARDS, cardTreatments, specialistForTreatment } from '@/lib/nfcCards';
import { clinicCopy, CLINIC_LOCATIONS } from '@/lib/clinicLocations';
import opening from '@/lib/openingAnnouncement.json';
import { hygieneFee } from '@/lib/hygiene';
import { itopCopy, itopPractitioner, isItopVisit, itopFees } from '@/lib/itop';
import { nfcCopy } from '@/lib/nfcCopy';
import { nfcActionCopy, nfcClinicLinks, nfcPersonalBook } from '@/lib/nfcCardActions';
import { getPublicTeam } from '@/lib/teamServer';
import { localizedTeamText } from '@/lib/team';
import { buildLocalizedMetadata, localePrefix, localizedUrl, normalizeLocale } from '@/lib/seo';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import NfcBookingForm from './NfcBookingForm';
import NfcPortrait from './NfcPortrait';
import NfcShareButton from './NfcShareButton';
import { cardText, shortcuts } from './clinicCard';
import { profiles } from './profiles';
import styles from './card.module.css';

export const revalidate = 300;
type Props = { params: Promise<{ locale: string; card: string }> };
type Clinic = typeof CLINIC_LOCATIONS[number];

export function generateStaticParams() {
  return NFC_CARDS.map(card => ({ card: card.id }));
}

async function cardContext({ params }: Props) {
  const { locale: raw, card: id } = await params;
  const card = getNfcCard(id);
  if (!card) notFound();
  const locale = normalizeLocale(raw);
  const clinic = CLINIC_LOCATIONS.find(site => site.id === card.clinicId);
  return { card, clinic, locale, person: getHygienist(card.hygienistId), copy: nfcCopy[locale], text: cardText[locale] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { card, clinic, locale, copy, text } = await cardContext(props);
  return {
    ...buildLocalizedMetadata({
      locale, path: 'kartya/' + card.id,
      title: (clinic?.name || card.name + ' · Crown Dental') + ' | ' + copy.book,
      description: card.hygienistId ? profiles[locale][card.hygienistId] : clinic?.address + ' ' + text.lead,
      ...(clinic && { image: '/images/clinic/' + clinic.path + '.webp', imageHeight: clinic.id === 'belvaros' ? 702 : 800 }),
    }),
    robots: { index: false, follow: true },
  };
}

const key = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');

function contactLink(clinic: Clinic, url: string) {
  // All fields come from the public directory. The contact is generated locally.
  const text = [
    'BEGIN:VCARD', 'VERSION:3.0', 'N:;' + clinic.name + ';;;', 'FN:' + clinic.name, 'ORG:' + clinic.name,
    'TEL;TYPE=WORK,VOICE:' + clinic.phone, 'EMAIL;TYPE=WORK:info@crowndental.hu',
    'ADR;TYPE=WORK:;;' + clinic.streetAddress + ';Esztergom;;2500;Hungary', 'URL:' + url, 'END:VCARD', '',
  ].join('\r\n');
  return 'data:text/vcard;charset=utf-8,' + encodeURIComponent(text);
}

export default async function CardPage(props: Props) {
  const { card, clinic, locale, copy, text, person } = await cardContext(props);
  if (!clinic && !person) notFound();
  const actions = nfcActionCopy[locale];
  const info = clinicCopy[locale];
  const prefix = localePrefix(locale);
  const links = clinic && nfcClinicLinks(clinic.id);
  const cardUrl = localizedUrl(locale, 'kartya/' + card.id);
  const profile = person && (await getPublicTeam().catch(() => []))
    .find(member => member.role === 'dental_hygienist' && key(member.name) === key(person.name));
  const bio = profile && localizedTeamText(profile.bio, locale);
  const island = clinic?.id === 'primas-sziget';
  const personal = person ? cardTreatments(card) : [];
  const treatments = [
    { title: person?.id === itopPractitioner ? profiles[locale].advanced : copy.groups.laser,
      items: personal.filter(([id]) => specialistForTreatment(id)) },
    { title: profiles[locale].basics, items: personal.filter(([id]) => !specialistForTreatment(id)) },
  ].filter(group => group.items.length > 0);

  return (
    <main className={styles.page} data-cta-location="nfc_card">
      <section className={styles.hero} data-card={clinic ? clinic.id : 'personal'} aria-labelledby="card-title">
        <div className={styles.stage}>
          {clinic && <div className={styles.image}>
            <Image src={'/images/clinic/' + clinic.path + '.webp'} alt={island ? opening[locale].imageAlt : text.photo}
              fill sizes="(min-width: 1280px) 825px, (min-width: 800px) 65vw, 100vw" loading="eager" fetchPriority="high" />
          </div>}
          {person && <div className={styles.portrait}>
            <NfcPortrait src={profile?.photoUrl} name={person.name} sizes="(min-width: 800px) 312px, 162px" primary />
          </div>}
          <div className={styles.identity}>
            <p className={styles.kicker}>Crown Dental <span /> {person ? copy.role : 'Esztergom'}</p>
            <h1 id="card-title">{card.name}</h1>
            {clinic && links && <a className={styles.address} href={links.directions} target="_blank" rel="noopener noreferrer">
              <MapPin size={17} aria-hidden="true" />{clinic.address}
            </a>}
            {person && <p className={styles.intro}>{profiles[locale][person.id]}</p>}
            <a href="#konzultacio" data-booking-cta className={styles.cta}>
              <CalendarDays size={20} aria-hidden="true" />{person ? nfcPersonalBook(locale, person.id) : copy.book}
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            {clinic && links && <div className={styles.actions}>
              <a href={'tel:' + clinic.phone} data-clinic={clinic.id}><Phone aria-hidden="true" />{actions.call}</a>
              <a href={links.directions} target="_blank" rel="noopener noreferrer"><Navigation aria-hidden="true" />{actions.directions}</a>
              <a href={links.review} target="_blank" rel="noopener noreferrer"><Star aria-hidden="true" />{actions.review}</a>
            </div>}
            {person && <p className={styles.note}>{copy.personalLocationNote}</p>}
          </div>
        </div>
        <div className={styles.tools}>
          {clinic && <a download={'Crown-Dental-' + clinic.id + '.vcf'} href={contactLink(clinic, cardUrl)}>
            <ContactRound size={17} aria-hidden="true" />{text.contact}
          </a>}
          <NfcShareButton href={cardUrl} title={clinic?.name || card.name} label={actions.share}
            copied={actions.copied} shareLink={actions.shareLink} className={styles.share} />
        </div>
      </section>
      <div className={styles.body}>
        <div className={styles.options}>
          <div className={styles.sectionTitle}>
            <p>{person ? card.name : actions.clinicRole}</p>
            <h2>{person ? copy.groups.hygiene : text.menu}</h2>
          </div>
          {clinic ? <div className={styles.shortcuts}>
            {shortcuts.map(id => (
              <a key={id} href="#konzultacio" data-nfc-treatment={id} data-booking-cta>
                {text.treatments[id]}<ChevronRight aria-hidden="true" />
              </a>
            ))}
          </div> : treatments.map(({ title, items }) => (
            <div key={title} className={styles.shortcuts} data-personal="true">
              {treatments.length > 1 && <h3>{title}</h3>}
              {items.map(([id, names]) => (
                <a key={id} href="#konzultacio" data-nfc-treatment={id} data-booking-cta>
                  {names[locale]}{isItopVisit(id) && ' · ' + hygieneFee(locale, itopFees[id])}<ChevronRight aria-hidden="true" />
                </a>
              ))}
            </div>
          ))}
          {clinic && <div className={styles.more}>
            <a href="#konzultacio" data-booking-cta>{text.list}<ArrowDown size={16} aria-hidden="true" /></a>
            <Link href={prefix + '/kezelesek'}>{info.allTreatments}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>}
          {person?.id === itopPractitioner && <Link href={prefix + '/kezelesek/itop'} className={styles.about}>
            {itopCopy[locale].title}<ArrowUpRight size={16} aria-hidden="true" />
          </Link>}
          {bio && <details className={styles.bio}><summary>{copy.about}</summary><p>{bio}</p></details>}
          {person && <div className={styles.personalContact}><p>{copy.contact}</p><ClinicPhoneLinks /></div>}
        </div>
        <NfcBookingForm card={card} locale={locale} />
      </div>
      {clinic && links && <section className={styles.visit} aria-label={opening[locale].visit}>
        <div>
          <div>
            <h2><MapPin aria-hidden="true" />{clinic.name}</h2>
            <a href={links.directions} target="_blank" rel="noopener noreferrer">{clinic.address}</a>
            <a href={'tel:' + clinic.phone} data-clinic={clinic.id}>{clinic.phoneLabel}</a>
            <Link href={prefix + '/' + clinic.path}>{info.details}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <div>
            <h2><Clock3 aria-hidden="true" />{text.hours}</h2>
            <dl>
              <div><dt>{info.weekdays}</dt><dd>{clinic.weekdayOpens} – 18:00</dd></div>
              <div><dt>{info.weekend}</dt><dd>08:00 – 20:00</dd></div>
            </dl>
          </div>
          <div>
            <h2><Navigation aria-hidden="true" />{text.arrival}</h2>
            <p><ParkingCircle aria-hidden="true" />{island ? info.freeParking : info.paidParking}</p>
            <p><Accessibility aria-hidden="true" />{info.accessible}</p>
          </div>
        </div>
      </section>}
    </main>
  );
}
