import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { laserNavigation } from '@/lib/laserNavigation';
import { laserBookingPath } from '@/lib/laserPrices';
import { localePrefix, type SupportedLocale } from '@/lib/seo';
import styles from './HomeLaser.module.css';

export default function HomeLaser({ locale }: { locale: SupportedLocale }) {
  const t = laserNavigation(locale);
  const prefix = localePrefix(locale);
  return (
    <section className={styles.feature} aria-labelledby="laser-feature-title" id="lagylezer">
      <div className={'crown-container ' + styles.grid}>
        <div className={styles.photo}>
          <Image src="/images/laser/lagylezer.webp" alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1020px) 36vw, 350px" />
        </div>
        <div className={styles.main}>
          <p className={styles.label}>{t.names['lagylezer-terapia']}</p>
          <h2 id="laser-feature-title">{t.headline}</h2>
          <p>{t.lead}</p>
          <strong>{t.afta}</strong>
          <div className={styles.actions}>
            <Link prefetch={false} href={prefix + laserBookingPath('afta')} data-cta-location="treatment_card" className="crown-button">
              {t.action}<ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link prefetch={false} href={prefix + '/kezelesek/lagylezer-terapia'} className={styles.details}>{t.fees}</Link>
          </div>
        </div>
        <Link prefetch={false} href={prefix + '/kezelesek/apdt'} className={styles.side} data-cta-location="treatment_card">
          <h3>{t.names.apdt}</h3>
          <p>{t.apdtInfo}</p>
          <span>{t.apdt}<ArrowUpRight size={18} aria-hidden="true" /></span>
        </Link>
      </div>
    </section>
  );
}
