'use client';
import { useEffect, useRef, useState } from 'react';
import { isSmileLanding } from '@/lib/smileConsultation';
import { bookingHref } from '@/lib/bookingTreatment';
import { imagingBookingForPath } from '@/lib/imagingGuides';
import { isNfcCardPath } from '@/lib/nfcCards';
import { CLINIC_LOCATIONS } from '@/lib/clinicLocations';
import ClinicPhoneLinks from '@/components/ClinicPhoneLinks';
import Link from 'next/link';
import { ArrowUpRight, ChevronUp, Phone } from 'lucide-react';
import { useLocale } from 'next-intl';
import { getSiteCopy } from '@/lib/siteCopy';
import { usePathname } from 'next/navigation';

const barLabels = {
  hu: { call: 'Hívás', choose: 'Rendelő kiválasztása', book: 'Időpontkérés' },
  en: { call: 'Call', choose: 'Choose a clinic', book: 'Request a visit' },
  de: { call: 'Anrufen', choose: 'Praxis wählen', book: 'Termin anfragen' },
  sk: { call: 'Zavolať', choose: 'Vybrať ambulanciu', book: 'Požiadať o termín' },
};

function ClinicCallPicker({ labels }: { labels: typeof barLabels.hu }) {
  const disclosure = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const picker = disclosure.current;
    if (!picker) return;
    function dismissOutside(event: PointerEvent) {
      if (picker?.open && event.target instanceof Node && !picker.contains(event.target)) picker.open = false;
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, []);

  return (
    <details ref={disclosure} className="crown-call-picker"
      onBlur={event => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={event => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return;
        event.preventDefault();
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
      }}>
      <summary className="crown-button crown-button-secondary">
        <Phone size={16} strokeWidth={1.7} aria-hidden="true" />
        {labels.call}<span className="sr-only"> – {labels.choose}</span>
        <ChevronUp className="crown-picker-arrow" size={14} aria-hidden="true" />
      </summary>
      <ClinicPhoneLinks className="crown-call-picker-options" showDistrict />
    </details>
  );
}

export default function MobileContactBar() {
  const locale = useLocale();
  const p = locale === 'hu' ? '' : `/${locale}`;
  const copy = getSiteCopy(locale);
  const labels = barLabels[locale as keyof typeof barLabels] ?? barLabels.hu;
  const pathname = usePathname();
  const diagnosticsPage = Boolean(imagingBookingForPath(pathname));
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
      {diagnosticsPage && <a className="crown-button crown-button-secondary" href={'tel:' + CLINIC_LOCATIONS[0].phone} data-clinic="belvaros">
        <Phone size={16} aria-hidden="true" />{labels.call}<span className="sr-only"> · Crown Dental Belváros</span>
      </a>}
      {!diagnosticsPage && !smilePage && <ClinicCallPicker key={pathname} labels={labels} />}
      <Link href={hasLocalBooking ? '#konzultacio' : bookingHref(p, pathname)} data-booking-cta={hasLocalBooking ? 'true' : undefined} className="crown-button">{labels.book}<ArrowUpRight size={16} aria-hidden="true" /></Link>
    </aside>
  );
}
