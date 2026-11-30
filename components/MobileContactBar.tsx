'use client';
import { useEffect, useState } from 'react';
import { isSmileLanding } from '@/lib/smileConsultation';
import { bookingHref } from '@/lib/bookingTreatment';
import { isNfcCardPath } from '@/lib/nfcCards';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { getSiteCopy } from '@/lib/siteCopy';
import { usePathname } from 'next/navigation';

export default function MobileContactBar() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const copy = getSiteCopy(locale);
  const pathname = usePathname();
  const smilePage = isSmileLanding(pathname);
  const hasLocalBooking = smilePage || isNfcCardPath(pathname);
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    if (!smilePage || typeof IntersectionObserver === 'undefined') return;
    const form = document.querySelector('#konzultacio');
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, [smilePage, pathname]);
  if (smilePage && formVisible) return null;
  return (
    <aside className="crown-mobile-contact" data-smile-bar={smilePage || undefined} aria-label={copy.contact} data-cta-location="mobile_bar">
      {!smilePage && <ClinicPhoneLinks tone="light" compact />}
      <Link href={hasLocalBooking ? '#konzultacio' : bookingHref(p, pathname)} data-booking-cta={hasLocalBooking ? 'true' : undefined} className="crown-button">{copy.book}<ArrowUpRight size={18} aria-hidden="true" /></Link>
    </aside>
  );
}
