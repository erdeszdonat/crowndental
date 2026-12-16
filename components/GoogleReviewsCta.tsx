'use client';

import { ExternalLink, MessageSquareText } from 'lucide-react';
import { useLocale } from 'next-intl';
import { CLINIC_LOCATIONS } from '@/lib/clinicLocations';

const copy = {
  hu: {
    title: 'Pácienseink véleménye a Google-on',
    description: 'Válasszon rendelőt az aktuális értékelések és a személyes beszámolók megtekintéséhez.',
    action: 'Google-értékelések',
  },
  en: {
    title: 'Patient reviews on Google',
    description: 'Choose a clinic to see its current rating and read about patients’ experiences.',
    action: 'Google reviews',
  },
  sk: {
    title: 'Recenzie našich pacientov na Googli',
    description: 'Vyberte si ambulanciu a pozrite si jej aktuálne hodnotenie a skúsenosti pacientov.',
    action: 'Recenzie na Googli',
  },
  de: {
    title: 'Patientenstimmen auf Google',
    description: 'Wählen Sie eine Praxis, um die aktuelle Bewertung und Erfahrungsberichte zu lesen.',
    action: 'Google-Bewertungen',
  },
} as const;

export default function GoogleReviewsCta() {
  const locale = useLocale();
  const text = copy[locale as keyof typeof copy] ?? copy.hu;

  return (
    <section className="border-y border-sky-100 bg-gradient-to-br from-sky-50 via-white to-cyan-50 py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto flex max-w-4xl flex-col items-center rounded-[2rem] border border-sky-100 bg-white px-5 py-8 text-center shadow-xl shadow-sky-900/5 md:p-12">
          <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <MessageSquareText className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-black tracking-tight text-slate-950 md:text-4xl">{text.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">{text.description}</p>
          <div className="mt-7 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
            {CLINIC_LOCATIONS.map(clinic => (
              <a
                key={clinic.id}
                href={clinic.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-2xl bg-sky-700 px-4 py-4 text-left text-white transition hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
              >
                <span>
                  <span className="block font-bold">{clinic.name}</span>
                  <span className="block text-sm text-sky-50">{clinic.streetAddress}</span>
                  <span className="sr-only">{text.action}</span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
