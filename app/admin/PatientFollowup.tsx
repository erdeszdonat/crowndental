'use client';

import { useRef } from 'react';
import { getAppointmentClinic } from '@/lib/appointmentClinics';
import { callbackLabels, parseCallbackWindow } from '@/lib/bookingCallback';

type Appointment = {
  id: number;
  status: string | null;
  callback_window?: string | null;
  callback_due_at?: string | null;
  prosthetic_estimate?: { summaryHu?: string } | null;
  confirmed_clinic_id?: string | null;
  confirmed_start_at?: string | null;
  confirmation_email_sent_at?: string | null;
  visit_completed_at?: string | null;
  review_opt_in_at?: string | null;
  review_cancelled_at?: string | null;
  review_sent_at?: string | null;
};

type Action = 'attend' | 'retry' | 'revoke' | 'snooze';
// Match the server retry window without importing the mailer's server-only dependencies.
const retryInterval = 22 * 60 * 60_000;
const budapest = new Intl.DateTimeFormat('hu-HU', {
  timeZone: 'Europe/Budapest', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
});

function localTime(value?: string | null) {
  const timestamp = Date.parse(value ?? '');
  return Number.isFinite(timestamp) ? budapest.format(timestamp) : '';
}

// Older unanswered requests have no scheduled time and must stay out of the due queue.
export function isCallbackDue(row: Appointment, now: number) {
  return row.status === 'no_answer' && !row.visit_completed_at && Date.parse(row.callback_due_at ?? '') <= now;
}

export function followupActions(row: Appointment, now: number) {
  const consentAt = Date.parse(row.review_opt_in_at ?? '');
  const consent = consentAt <= now && !row.review_cancelled_at && !row.review_sent_at;
  const confirmed = row.status === 'processed' && Boolean(getAppointmentClinic(row.confirmed_clinic_id))
    && Boolean(row.confirmation_email_sent_at) && Date.parse(row.confirmed_start_at ?? '') <= now;
  const completed = Date.parse(row.visit_completed_at ?? '');
  const elapsed = now - completed;
  return {
    revoke: consent,
    snooze: isCallbackDue(row, now),
    attend: confirmed && !row.visit_completed_at && !row.review_sent_at,
    retry: confirmed && consent && consentAt <= completed && elapsed >= 0 && elapsed < retryInterval,
  };
}

export function FollowupSummary({ row, now }: { row: Appointment; now: number }) {
  const preferred = parseCallbackWindow(row.callback_window);
  const due = row.status === 'no_answer' && localTime(row.callback_due_at);
  const estimate = row.prosthetic_estimate?.summaryHu;
  return <>
    {preferred && <span className="mt-2 block text-xs font-semibold text-sky-800">Kért visszahívás · {callbackLabels.hu[preferred]}</span>}
    {due && <span className={`mt-2 block text-sm font-bold ${isCallbackDue(row, now) ? 'text-amber-800' : 'text-slate-700'}`}>
      {isCallbackDue(row, now) ? 'Esedékes visszahívás' : 'Következő visszahívás'} · {due}
    </span>}
    {typeof estimate === 'string' && estimate && <span className="mt-2 block rounded-lg bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-800 [overflow-wrap:anywhere]">
      <strong>Csatolt árbecslés</strong> · {estimate}
    </span>}
    {row.visit_completed_at && <span className="mt-2 block text-xs font-bold text-emerald-800">Megjelent · {localTime(row.visit_completed_at)}</span>}
  </>;
}

type Props = {
  row: Appointment;
  now: number;
  busy: boolean;
  onBusy: (busy: boolean) => void;
  refresh: () => Promise<void>;
};

export default function PatientFollowup({ row, now, busy, onBusy, refresh }: Props) {
  const sending = useRef(false);
  const allowed = followupActions(row, now);
  const clinic = getAppointmentClinic(row.confirmed_clinic_id)?.name;
  const start = localTime(row.confirmed_start_at);
  const review = row.review_sent_at ? 'Értékelési kérés elküldve · ' + localTime(row.review_sent_at)
    : row.review_cancelled_at ? 'Értékelési hozzájárulás visszavonva · ' + localTime(row.review_cancelled_at)
    : row.review_opt_in_at ? 'A páciens hozzájárult az egyszeri értékelési e-mailhez · ' + localTime(row.review_opt_in_at)
    : 'A páciens nem kért értékelési e-mailt.';
  if (!row.review_opt_in_at && !row.visit_completed_at && !allowed.attend && !allowed.snooze) return null;

  async function submit(action: Action) {
    if (busy || sending.current || !allowed[action]) return;
    const messages = {
      attend: `A páciens megjelent ezen az időponton?\n${clinic} · ${start}\nA rögzítés után a státusz már nem módosítható.\n` +
        (allowed.revoke ? 'A rendszer automatikusan küld egy e-mailt a páciensnek, hogy értékelhesse ezt a rendelőt a Google-on.' : 'Értékelési e-mailt nem küldünk.'),
      retry: `Elküldöd a páciens által kért értékelési e-mailt ehhez a rendelőhöz?\n${clinic} · ${start}`,
      revoke: 'A páciens visszavonta az értékelési kéréshez adott hozzájárulását? A rögzítés után nem küldünk értékelési e-mailt.',
      snooze: 'Ismét nem sikerült elérni a pácienst? A rendszer új visszahívást ütemez, e-mail küldése nélkül.',
    };
    if (!window.confirm(messages[action])) return;
    sending.current = true;
    onBusy(true);
    let warning = '';
    try {
      const visit = action === 'attend' || action === 'retry';
      const response = await fetch('/api/admin/patient-followup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: row.id, action,
          ...(visit ? { clinicId: row.confirmed_clinic_id, startAt: row.confirmed_start_at } : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        warning = result.error || 'A művelet nem sikerült.';
      } else if (visit && allowed.revoke && result.reviewSent === false) {
        warning = 'A megjelenést rögzítettük, de az értékelési e-mail elküldését nem sikerült megerősíteni. Ellenőrizd a frissített állapotot.';
      }
    } catch {
      warning = 'A művelet eredménye nem ellenőrizhető. Újabb próbálkozás előtt ellenőrizd a lista frissített állapotát.';
    } finally {
      await refresh();
      sending.current = false;
      onBusy(false);
    }
    if (warning) window.alert(warning);
  }

  const button = 'min-h-11 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm font-semibold text-sky-900 hover:bg-sky-50 disabled:opacity-60';
  return (
    <section aria-label="Visszahívás és megjelenés" className="space-y-3 rounded-xl border border-sky-100 bg-white p-3 text-sm text-slate-700">
      <p>{review}</p>
      {row.visit_completed_at && allowed.revoke && (
        <p className="text-amber-900">{allowed.retry
          ? 'Az értékelési e-mail küldése nincs visszaigazolva. Újrapróbálható eddig · ' + budapest.format(Date.parse(row.visit_completed_at) + retryInterval)
          : 'Az értékelési e-mail küldése nincs visszaigazolva. Újrapróbálkozás nem elérhető.'}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {allowed.snooze && <button className={button} type="button" disabled={busy} onClick={() => submit('snooze')}>Ismét nem értem el · Új visszahívás</button>}
        {allowed.attend && <button className={button} type="button" disabled={busy} onClick={() => submit('attend')}>Megjelent</button>}
        {allowed.retry && <button className={button} type="button" disabled={busy} onClick={() => submit('retry')}>Értékelési e-mail újrapróbálása</button>}
        {allowed.revoke && <button className={button} type="button" disabled={busy} onClick={() => submit('revoke')}>Hozzájárulás visszavonásának rögzítése</button>}
      </div>
    </section>
  );
}
