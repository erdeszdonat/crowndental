import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { clinicCopy } from '@/lib/clinicLocations';
import { localePrefix, type SupportedLocale } from '@/lib/seo';
import styles from './DiagnosticsSpotlight.module.css';

export default function DiagnosticsSpotlight({ locale }: { locale: SupportedLocale }) {
  const t = clinicCopy[locale];
  return (
    <aside className={styles.spotlight} aria-label={t.imagingCentre}>
      <Link href={localePrefix(locale) + '/diagnosztika'} className={styles.link} data-cta-location="landing_offer" prefetch={false}>
        <img src="/images/diagnostics/imaging-centre-mobile.webp" alt="" width="680" height="453" loading="lazy" decoding="async" fetchPriority="low" />
        <span className={styles.copy}>
          <span className={styles.kind}>{t.imagingCentre}</span>
          <strong>{t.imagingHeadline}</strong>
          <span className={styles.note}>{t.imagingWalkIn}</span>
        </span>
        <span className={styles.action}><span>{t.imagingFees}</span><ArrowRight size={18} aria-hidden="true" /></span>
      </Link>
    </aside>
  );
}
