import { randomUUID } from 'node:crypto';
import { authorizeStaff, requireStaffOrigin, staffServiceClient } from '@/lib/staffAuth';
import { noStoreJson } from '@/lib/serverSecurity';
import { getAppointmentClinic } from '@/lib/appointmentClinics';
import { REVIEW_RETRY_MS, sendPatientReview } from '@/lib/patientReview';

const LOCK_MS = 15 * 60_000; // Shared with admin-action and the appointment reminder worker.
const failure = (status: number, error: string) => noStoreJson({ error }, { status });
const conflict = () => failure(409, 'A művelet már nem végezhető el. Frissítse az időpontkérést, és ellenőrizze az állapotát.');
const unavailable = () => failure(503, 'A művelet eredménye nem ellenőrizhető. Frissítse az időpontkérést.');

function appointmentTime(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

export async function POST(request: Request) {
  const originError = requireStaffOrigin(request);
  if (originError) return originError;
  const access = await authorizeStaff(request, 'assistant');
  if (access.error) return access.error;

  const body = await request.json().catch(() => null);
  const { id, action, clinicId, startAt } = body ?? {};
  if (!Number.isSafeInteger(id) || id < 1 || !['attend', 'retry', 'revoke', 'snooze'].includes(action)
    || Object.keys(body).some(key => !['id', 'action', 'clinicId', 'startAt'].includes(key))) {
    return failure(400, 'Érvénytelen időpontkérés vagy művelet.');
  }
  const clinic = getAppointmentClinic(clinicId);
  const start = appointmentTime(startAt);
  const now = new Date();
  const stamp = now.toISOString();

  try {
    const db = staffServiceClient();
    const available = 'confirmation_sending_started_at.is.null,confirmation_sending_started_at.lt.' + new Date(now.getTime() - LOCK_MS).toISOString();
    if (action === 'revoke' || action === 'snooze') {
      // Changing a due timestamp asks the database trigger to calculate the next local callback window.
      const update = db.from('appointments').update(action === 'revoke' ? { review_cancelled_at: stamp } : { callback_due_at: stamp })
        .eq('id', id).eq('is_hidden', false).or(available);
      const guarded = action === 'revoke'
        ? update.lte('review_opt_in_at', stamp).is('review_cancelled_at', null).is('review_sent_at', null)
        : update.eq('status', 'no_answer').is('visit_completed_at', null).lte('callback_due_at', stamp);
      const { data, error } = await guarded.select('id').maybeSingle();
      if (error) return unavailable();
      return data ? noStoreJson({ success: true }) : conflict();
    }

    if (!clinic || !start) return failure(400, 'A visszaigazolt rendelő és időpont megadása szükséges.');
    if (start > stamp) return conflict();

    // One conditional UPDATE verifies the exact visit displayed to staff, marks
    // first attendance and acquires the same exclusion lock as confirmation.
    const token = randomUUID();
    const attempt = db.from('appointments').update({
      confirmation_sending_token: token,
      confirmation_sending_started_at: stamp,
      ...(action === 'attend' ? { visit_completed_at: stamp } : {}),
    }).eq('id', id).eq('is_hidden', false).eq('status', 'processed')
      .eq('confirmed_clinic_id', clinic.id).eq('confirmed_start_at', start).lte('confirmed_start_at', stamp)
      .not('confirmation_email_sent_at', 'is', null).is('review_sent_at', null).or(available);
    const guarded = action === 'attend' ? attempt.is('visit_completed_at', null)
      : attempt.gt('visit_completed_at', new Date(now.getTime() - REVIEW_RETRY_MS).toISOString())
        .lte('visit_completed_at', stamp).lte('review_opt_in_at', stamp).is('review_cancelled_at', null);
    const { data: visit, error } = await guarded
      .select('email,locale,confirmed_clinic_id,visit_completed_at,review_opt_in_at,review_cancelled_at').maybeSingle();
    if (error) return unavailable();
    if (!visit) return conflict();

    const release = { confirmation_sending_started_at: null, confirmation_sending_token: null };
    const finish = (sent: boolean) => db.from('appointments').update({
      ...release, ...(sent ? { review_sent_at: new Date().toISOString() } : {}),
    }).eq('id', id).eq('is_hidden', false).eq('confirmation_sending_token', token).select('id').maybeSingle();

    let saved = false;
    try {
      const completed = Date.parse(visit.visit_completed_at);
      const consent = visit.review_opt_in_at && !visit.review_cancelled_at && Date.parse(visit.review_opt_in_at) <= completed;
      const eligible = consent && visit.confirmed_clinic_id === clinic.id && Date.now() - completed < REVIEW_RETRY_MS;
      const sent = eligible ? await sendPatientReview(id, visit.email, visit.locale, visit.confirmed_clinic_id) : false;
      const result = await finish(sent);
      if (result.error || !result.data) return unavailable();
      saved = true;
      if (action === 'retry' && !eligible) return conflict();
      if (eligible && !sent) return failure(502, 'A megjelenést rögzítettük. Az értékelési levél küldését nem sikerült igazolni. A megjelenés rögzítésétől számított 22 órán belül újrapróbálható.');
      return noStoreJson({ success: true, reviewSent: sent });
    } finally {
      if (!saved) {
        // Never clear a newer owner's lock. If the connection is still down,
        // the original claim expires automatically and the visit stays recorded.
        try { await finish(false); } catch { /* The caller receives a generic failure. */ }
      }
    }
  } catch {
    return unavailable();
  }
}
