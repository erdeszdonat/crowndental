import Link from 'next/link';
import { getHygienist, specialistForTreatment, type HygieneTreatmentId } from '@/lib/nfcCards';
import { nfcCopy } from '@/lib/nfcCopy';
import { localePrefix, type SupportedLocale } from '@/lib/seo';

export default function BookingSpecialist({ locale, treatment }: {
  locale: SupportedLocale;
  treatment: HygieneTreatmentId;
}) {
  const person = getHygienist(specialistForTreatment(treatment));
  if (!person) return null;
  return (
    <p className="mt-2 text-sm leading-relaxed text-slate-700">
      {nfcCopy[locale].role} ·{' '}
      <Link href={localePrefix(locale) + '/kartya/' + person.id}
        className="font-semibold text-sky-800 underline underline-offset-4">
        {person.name}
      </Link>
    </p>
  );
}
