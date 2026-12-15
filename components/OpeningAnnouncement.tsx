import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronDown, MapPin, Phone } from 'lucide-react';
import { CLINIC_LOCATIONS, clinicCopy } from '@/lib/clinicLocations';
import { sanityImageUrl } from '@/lib/sanityImage';
import { localePrefix, type SupportedLocale } from '@/lib/seo';
import { getVeneerLabels } from '@/lib/veneerI18n';
import content from '@/lib/openingAnnouncement.json';
import styles from './OpeningAnnouncement.module.css';

export const openingServicePaths = [
  '/kezelesek/fogszabalyozas', '/kezelesek/allapotfelmeres', '/#dentalhigienia', '/kezelesek/fogfeherites',
] as const;

type Props = {
  locale: SupportedLocale;
  imageUrl?: string;
  hero?: { title: string; description: string };
};

const clinic = CLINIC_LOCATIONS[1];
const localImage = '/images/clinic/primas-sziget.webp';
// The shipped image is the current Sanity asset. A replacement in Studio still takes precedence.
const originalAsset = '7e67cedf834aaf0c6093e80d54b2ae4a23d54492-1536x1024.webp';

export default function OpeningAnnouncement({ locale, imageUrl, hero }: Props) {
  const copy = content[locale];
  const prefix = localePrefix(locale);
  const veneers = getVeneerLabels(locale);
  const Heading = hero ? 'h1' : 'h2';
  const image = !imageUrl || imageUrl.endsWith(originalAsset) ? localImage : sanityImageUrl(imageUrl, 1200);
  const treatmentLinks = [
    ...copy.services.map((label, index) => ({ label, path: openingServicePaths[index] })),
    { label: veneers.directName, path: '/kezelesek/direkt-hej' },
    { label: veneers.indirectName, path: '/kezelesek/indirekt-hej' },
  ];

  return (
    <section aria-labelledby="primas-heading" className={hero ? styles.hero : styles.feature} data-cta-location="primas_opening">
      <div className={`crown-container ${styles.grid}`}>
        <figure className={styles.figure}>
          <div className={styles.photo}>
            <Image src={image} alt={copy.imageAlt} width={1536} height={1024} unoptimized preload={!!hero} />
          </div>
          <figcaption>
            <a href={clinic.mapUrl} target="_blank" rel="noopener noreferrer" aria-label={`${clinicCopy[locale].directions} – ${clinic.address}`}>
              <MapPin size={16} aria-hidden="true" />{clinic.address}<ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </figcaption>
        </figure>

        <div className={styles.text}>
          <Heading id="primas-heading">{hero?.title ?? copy.bannerTitle}</Heading>
          <p className={styles.intro}>{hero?.description ?? copy.bannerText}</p>
          <div className={styles.actions}>
            <Link href={`${prefix}/idopont`} className="crown-button">{clinicCopy[locale].book}<ArrowRight size={17} aria-hidden="true" /></Link>
            <span data-clinic-phones={clinic.id}>
              <a className={styles.phone} href={`tel:${clinic.phone}`} data-clinic={clinic.id} aria-label={`${clinic.name}, ${clinic.phoneLabel}`}>
                <Phone size={17} aria-hidden="true" />{clinic.phoneLabel}
              </a>
            </span>
          </div>
          <p className={styles.note}>{copy.note}</p>
          {hero ? (
            <div className={styles.heroLinks}>
              <a href="#kezelesek">{copy.treatments}<ArrowRight size={15} aria-hidden="true" /></a>
              <a href="#kapcsolat">{copy.hours}<ArrowRight size={15} aria-hidden="true" /></a>
            </div>
          ) : (
            <details className={styles.services}>
              <summary>{copy.treatments}<ChevronDown size={18} aria-hidden="true" /></summary>
              <ul>
                {treatmentLinks.map(({ label, path }) => (
                  <li key={path}><Link prefetch={false} href={prefix + path}>{label}<ArrowUpRight size={15} aria-hidden="true" /></Link></li>
                ))}
              </ul>
              <Link prefetch={false} href={`${prefix}/blog/${copy.slug}`}>{copy.read}<ArrowRight size={15} aria-hidden="true" /></Link>
            </details>
          )}
          {!hero && <Link className={styles.visit} href={`${prefix}/primas-sziget`}>{copy.visit}<ArrowRight size={16} aria-hidden="true" /></Link>}
        </div>
      </div>
    </section>
  );
}
