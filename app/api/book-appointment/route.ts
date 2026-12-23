import { isCancellationVersion, cancellationCopy, cancellationNotice, hasCancellationAcceptance } from '@/lib/cancellationPolicy.mjs';
import { bookingLabels } from '@/lib/bookingLabels';
import { isBookingTreatmentId } from '@/lib/bookingTreatmentIds';
import { resolveNfcBooking, resolveHygieneBooking, hygieneTreatmentId, specialistForTreatment, getRequestedBookingClinic, getHygienist, HYGIENE_TREATMENTS } from '@/lib/nfcCards';
import { diagnosticBookingLabels, diagnosticClinicId, diagnosticIdFromLabel, isDiagnosticTreatmentId } from '@/lib/diagnosticBooking';
import { isLaserTreatmentId, laserBookingOptions, laserRequestLabel } from '@/lib/laserBooking';
import { parseCallbackWindow } from '@/lib/bookingCallback';
import { estimateSummary, parseEstimate } from '@/lib/prostheticEstimate';
import { getAppointmentClinic, getAppointmentContacts } from '@/lib/appointmentClinics';
import { nfcCopy } from '@/lib/nfcCopy';
import { createClient } from '@supabase/supabase-js';
import { captureAnalyticsSession } from '@/lib/analyticsServer';
import { isBudapestBookingAvailable, isBudapestCity } from '@/lib/bookingAvailability';
import { sendTransactionalEmail } from '@/lib/addToAudience';
import { upsertMarketingSubscriber } from '@/lib/marketingSubscribers';
import { getPreferredGreetingName } from '@/lib/names';
import { createAppointmentConsentToken } from '@/lib/marketingTokens';
import {
  claimIdempotency, cleanText, completeIdempotency, enforceRateLimit, getIdempotencyKey, getIdempotencyResponse,
  isValidEmail, isValidPhone, normalizeEmail, normalizeLocale, noStoreJson, releaseIdempotency, type SupportedLocale,
  rejectUntrustedMutation,
} from '@/lib/serverSecurity';

const EMAIL_COPY: Record<SupportedLocale, {
  subject: string; greeting: (name: string) => string; intro: string; details: string;
  clinic: string; treatment: string; phone: string; next: string; signoff: string; team: string;
}> = {
  hu: {
    subject: 'Időpontfoglalási kérését rögzítettük – Crown Dental', greeting: (name) => `Kedves ${name}!`,
    intro: 'Köszönjük, hogy a Crown Dentalt választotta! Foglalási kérését sikeresen rögzítettük.', details: 'Az Ön által megadott adatok',
    clinic: 'Helyszín', treatment: 'Kezelés típusa', phone: 'Telefonszám', next: 'Munkatársaink legkésőbb 24 órán belül felveszik Önnel a kapcsolatot a pontos időpont és a rendelő címének egyeztetéséhez.', signoff: 'Üdvözlettel', team: 'A Crown Dental csapata',
  },
  en: {
    subject: 'We received your appointment request – Crown Dental', greeting: (name) => `Hello ${name}!`,
    intro: 'Thank you for choosing Crown Dental. Your appointment request has been recorded successfully.', details: 'Your details',
    clinic: 'Location', treatment: 'Requested treatment', phone: 'Phone number', next: 'Our team will contact you within 24 hours to confirm the appointment time and clinic address.', signoff: 'Kind regards', team: 'The Crown Dental team',
  },
  sk: {
    subject: 'Vašu žiadosť o termín sme prijali – Crown Dental', greeting: (name) => `Dobrý deň, ${name}!`,
    intro: 'Ďakujeme, že ste si vybrali Crown Dental. Vašu žiadosť o termín sme úspešne zaznamenali.', details: 'Vaše údaje',
    clinic: 'Miesto', treatment: 'Požadované ošetrenie', phone: 'Telefónne číslo', next: 'Náš tím vás bude kontaktovať najneskôr do 24 hodín, a potvrdí vám termín aj adresu ambulancie.', signoff: 'S pozdravom', team: 'Tím Crown Dental',
  },
  de: {
    subject: 'Ihre Terminanfrage wurde erhalten – Crown Dental', greeting: (name) => `Guten Tag ${name}!`,
    intro: 'Vielen Dank, dass Sie sich für Crown Dental entschieden haben. Ihre Terminanfrage wurde erfolgreich erfasst.', details: 'Ihre Angaben',
    clinic: 'Standort', treatment: 'Gewünschte Behandlung', phone: 'Telefonnummer', next: 'Unser Team meldet sich spätestens innerhalb von 24 Stunden, um Ihnen den Termin und die Praxisadresse zu bestätigen.', signoff: 'Mit freundlichen Grüßen', team: 'Ihr Crown Dental Team',
  },
};

const BOOKING_CITIES = new Set(['Esztergom', 'Budapest']);

function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}

type BookingReceipt = {
  cancellation_policy_version?: string | null;
  cancellation_accepted_at?: string | null;
  id: string;
  name: string;
  nickname?: string | null;
  email: string;
  phone: string;
  city: string;
  treatment: string;
  locale?: string | null;
  requested_hygienist_id?: string | null;
  requested_clinic_id?: string | null;
  nfc_card_id?: string | null;
  request_receipt_email_sent_at?: string | null;
  request_receipt_email_idempotency_key?: string | null;
};

async function sendBookingReceipt(booking: BookingReceipt, providerKey: string) {
  const locale = normalizeLocale(booking.locale);
  const copy = EMAIL_COPY[locale];
  const policyNotice = hasCancellationAcceptance(booking) ? cancellationNotice(locale).html : '';
  const diagnostic = Boolean(diagnosticIdFromLabel(booking.treatment));
  const clinic = diagnostic ? getAppointmentClinic(diagnosticClinicId) : getRequestedBookingClinic(booking);
  const hygienist = getHygienist(booking.requested_hygienist_id);
  const contacts = getAppointmentContacts(clinic?.id, diagnostic);
  const greeting = copy.greeting(escapeHtml(getPreferredGreetingName(booking.name, booking.nickname || '')));
  return sendTransactionalEmail({
    from: 'Crown Dental <info@crowndental.hu>',
    to: booking.email,
    subject: copy.subject,
    html: `<div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden"><div style="background:#0284c7;padding:35px 30px;text-align:center"><h1 style="color:white">${greeting}</h1></div><div style="padding:35px 30px"><p style="font-size:16px;line-height:1.6">${copy.intro}</p><div style="background:#f0f9ff;padding:20px 25px;border-radius:12px"><h3>${copy.details}</h3><p><strong>${copy.clinic}:</strong> ${escapeHtml(clinic?.location || booking.city)}</p>${hygienist ? `<p><strong>${nfcCopy[locale].selected}:</strong> ${escapeHtml(hygienist.name)}</p>` : ''}<p><strong>${copy.treatment}:</strong> ${escapeHtml(booking.treatment)}</p><p><strong>${copy.phone}:</strong> ${escapeHtml(booking.phone)}</p></div><p style="font-size:16px;line-height:1.6">${copy.next}</p>${policyNotice}</div><div style="background:#f8fafc;padding:20px;text-align:center;color:#64748b">${copy.signoff},<br><strong>${copy.team}</strong><br>${contacts.map(contact => `<a href="tel:${contact.phone}">${escapeHtml(contact.name)}: ${contact.phoneLabel}</a>`).join('<br>')}<br>info@crowndental.hu</div></div>`,
  }, providerKey);
}

// Older forms sent only a translated treatment label. Never infer a
// specialist from part of a free-text note or trust a client-supplied fee.
function legacySpecialistVisit(label: string, locale: SupportedLocale) {
  if (!label) return null;
  for (const [id, names] of Object.entries(HYGIENE_TREATMENTS)) {
    if (!specialistForTreatment(id)) continue;
    if (names[locale] === label) return { id };
    if (isLaserTreatmentId(id)) {
      const area = laserBookingOptions(locale, id).find(row => row.label === label);
      if (area) return { id, area: area.id };
    }
  }
  return null;
}

function settleBookingIdempotency(idempotencyKey: string, payload: Record<string, unknown>, emailSent: boolean) {
  if (emailSent) completeIdempotency('booking', idempotencyKey, payload, 24 * 60 * 60_000);
  else releaseIdempotency('booking', idempotencyKey);
}

export async function POST(request: Request) {
  const originError = rejectUntrustedMutation(request);
  if (originError) return originError;
  const rateLimitError = await enforceRateLimit(request, 'book-appointment', { limit: 8, windowMs: 60 * 60_000 });
  if (rateLimitError) return rateLimitError;

  let idempotencyKey = '';
  try {
    const body = await request.json();
    idempotencyKey = getIdempotencyKey(request, body.idempotencyKey);
    if (!claimIdempotency('booking', idempotencyKey)) {
      const replay = getIdempotencyResponse<Record<string, unknown>>('booking', idempotencyKey);
      if (replay) return noStoreJson(replay);
      return noStoreJson({ error: 'Ezt a foglalási kérést már feldolgoztuk.' }, { status: 409 });
    }

    const fromCard = body.nfcCardId !== undefined;
    const locale = normalizeLocale(body.locale || body.marketingConsentLocale);
    const suppliedTreatment = cleanText(body.treatment, 280);
    // Open personal/older card forms may still use the hygiene-only field.
    const suppliedId: unknown = body.treatmentId === undefined && (fromCard || specialistForTreatment(body.hygieneTreatmentId))
      ? body.hygieneTreatmentId : body.treatmentId;
    const legacy = suppliedId === undefined && !fromCard ? legacySpecialistVisit(suppliedTreatment, locale) : null;
    const treatmentId = suppliedId === 'lagylezer-terapia' ? 'lagylezer' : suppliedId ?? legacy?.id;
    const hygieneId = hygieneTreatmentId(treatmentId);
    const nfc = fromCard ? resolveNfcBooking(body.nfcCardId, body.requestedHygienistId, treatmentId) : null;
    const conflictingHygiene = body.hygieneTreatmentId !== undefined &&
      (!hygieneId || hygieneTreatmentId(body.hygieneTreatmentId) !== hygieneId);
    const selectedHygienist = body.requestedHygienistId != null && body.requestedHygienistId !== '';
    const needsHygieneBooking = !fromCard && !!hygieneId && (selectedHygienist || !!specialistForTreatment(hygieneId));
    const hygiene = needsHygieneBooking ? resolveHygieneBooking(body.requestedHygienistId, treatmentId) : null;
    if ((fromCard && (!nfc || conflictingHygiene || body.privacyAcknowledged !== true)) ||
        (needsHygieneBooking && !hygiene)) {
      releaseIdempotency('booking', idempotencyKey);
      return noStoreJson({ error: 'Érvénytelen kártya, kolléga, kezelés vagy adatkezelési visszajelzés.' }, { status: 400 });
    }
    const laserVisit = isLaserTreatmentId(treatmentId) ? treatmentId : null;
    // Legacy, label-only imaging bookings are still supported. A client label
    // must not redirect a card or named hygienist request to another treatment.
    const diagnostic = isDiagnosticTreatmentId(treatmentId) ? treatmentId
      : !nfc && !hygiene && !laserVisit ? diagnosticIdFromLabel(suppliedTreatment) : undefined;
    const city = nfc || hygiene || diagnostic || laserVisit || body.city === undefined ? 'Esztergom' : cleanText(body.city, 80);
    const clinicFields = nfc ?? hygiene ?? (diagnostic ? { requested_clinic_id: diagnosticClinicId } : {});
    const name = cleanText(body.name, 120);
    const nickname = cleanText(body.nickname, 80);
    const email = normalizeEmail(body.email);
    const phone = cleanText(body.phone, 40);
    const hygieneVisit = nfc?.hygiene_treatment_id ?? hygiene?.hygiene_treatment_id;
    // Laser appointments also carry a hygiene ID. The area-specific label
    // must take priority, and a forged area must still fail validation.
    const laserArea = body.laserArea === undefined ? legacy?.area : body.laserArea;
    let treatment = laserVisit ? laserRequestLabel(locale, laserVisit, laserArea)
      : hygieneVisit ? HYGIENE_TREATMENTS[hygieneVisit][locale]
      : diagnostic ? diagnosticBookingLabels[locale][diagnostic] : suppliedTreatment;
    if (((nfc && body.treatmentId !== undefined) || hygiene) && !laserVisit && !diagnostic && isBookingTreatmentId(treatmentId)) {
      const { default: messages } = await import(`../../../messages/${locale}.json`);
      const label = bookingLabels(locale, messages.booking.treatments)[treatmentId];
      const note = treatmentId === 'egyeb' ? cleanText(body.otherNote, 280 - label.length - 2) : '';
      treatment = note ? `${label}: ${note}` : label;
    }
    const marketingConsent = body.marketingConsent === true;
    const callbackWindow = parseCallbackWindow(body.callbackWindow);
    const selection = parseEstimate(body.prostheticEstimate);
    if (callbackWindow === undefined || (body.prostheticEstimate != null &&
        (!selection || selection.kind !== treatmentId || nfc || diagnostic || hygiene || laserVisit))) {
      releaseIdempotency('booking', idempotencyKey);
      return noStoreJson({ error: 'Érvénytelen visszahívási idősáv vagy árbecslés.' }, { status: 400 });
    }
    if (selection) {
      // Only a translated service name may reach the existing receipt. Keep the
      // calculation, callback preference and review consent in the appointment.
      const { default: messages } = await import(`../../../messages/${locale}.json`);
      treatment = messages.booking.treatments[selection.kind];
    }

    if (!name || !BOOKING_CITIES.has(city) || !treatment || !isValidEmail(email) || !isValidPhone(phone)) {
      releaseIdempotency('booking', idempotencyKey);
      return noStoreJson({ error: 'Kérjük, ellenőrizze a kötelező mezőket, az e-mail címet és a telefonszámot.' }, { status: 400 });
    }
    if (isBudapestCity(city) && !isBudapestBookingAvailable()) {
      releaseIdempotency('booking', idempotencyKey);
      return noStoreJson({ error: 'A budapesti rendelő jelenleg még nem foglalható.' }, { status: 400 });
    }

    if (!isCancellationVersion(body.cancellationPolicyVersion)) {
      releaseIdempotency('booking', idempotencyKey);
      return noStoreJson({ error: cancellationCopy(locale).required }, { status: 400 });
    }
    const acceptance = {
      // A still-open checkbox form can finish against the new API without being relabelled.
      cancellation_policy_version: body.cancellationPolicyVersion,
      cancellation_accepted_at: new Date().toISOString(),
    };
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      releaseIdempotency('booking', idempotencyKey);
      return noStoreJson({ error: 'A foglalási szolgáltatás átmenetileg nem érhető el.' }, { status: 503 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
    const receiptEmailIdempotencyKey = `booking-receipt/${idempotencyKey}`;
    // Analytics is optional and must never prevent a patient's request from being saved.
    let analyticsSessionId: string | null = null;
    try { analyticsSessionId = await captureAnalyticsSession(supabase, body.analytics); } catch {}
    const { data: appointment, error } = await supabase
      .from('appointments')
      .insert({
        name, nickname, email, phone, city, treatment, locale, idempotency_key: idempotencyKey,
        request_receipt_email_idempotency_key: receiptEmailIdempotencyKey,
        analytics_session_id: analyticsSessionId,
        callback_window: callbackWindow,
        prosthetic_estimate: selection ? { selection, summaryHu: estimateSummary(selection, 'hu') } : null,
        review_opt_in_at: body.reviewOptIn === true ? new Date().toISOString() : null,
        ...acceptance,
        ...clinicFields,
      })
      .select('id')
      .single();

    if (error || !appointment?.id) {
      if (error?.code === '23505') {
        const { data: existing, error: existingError } = await supabase
          .from('appointments')
          .select('id,name,nickname,email,phone,city,treatment,locale,nfc_card_id,requested_hygienist_id,requested_clinic_id,cancellation_policy_version,cancellation_accepted_at,request_receipt_email_sent_at,request_receipt_email_idempotency_key')
          .eq('idempotency_key', idempotencyKey)
          .maybeSingle();
        if (existing?.id) {
          let emailSent = Boolean(existing.request_receipt_email_sent_at);
          if (!emailSent) {
            const emailResult = await sendBookingReceipt(
              existing as BookingReceipt,
              existing.request_receipt_email_idempotency_key || receiptEmailIdempotencyKey,
            );
            emailSent = emailResult.ok;
            if (emailSent) {
              const { error: markerError } = await supabase
                .from('appointments')
                .update({ request_receipt_email_sent_at: new Date().toISOString() })
                .eq('id', existing.id);
              if (markerError) console.error('Foglalási e-mail jelölési hiba:', markerError.code);
            }
          }
          const replayPayload = {
            success: true, appointmentId: existing.id,
            consentToken: createAppointmentConsentToken(String(existing.id)), marketingConsentSaved: false,
            emailSent,
          };
          settleBookingIdempotency(idempotencyKey, replayPayload, emailSent);
          return noStoreJson(replayPayload);
        }
        if (existingError) console.error('Foglalási ismétlés lekérdezési hiba:', existingError.code);
      }
      releaseIdempotency('booking', idempotencyKey);
      // Database error details can contain the patient's full row.
      console.error('Supabase foglalási mentési hiba:', error?.code);
      return noStoreJson({ error: 'A foglalás mentése átmenetileg nem sikerült.' }, { status: 503 });
    }

    const emailResult = await sendBookingReceipt({
      id: String(appointment.id), name, nickname, email, phone, city, treatment, locale, ...acceptance, ...clinicFields,
    }, receiptEmailIdempotencyKey);
    const emailSent = emailResult.ok;
    if (emailSent) {
      const { error: markerError } = await supabase
        .from('appointments')
        .update({ request_receipt_email_sent_at: new Date().toISOString() })
        .eq('id', appointment.id);
      if (markerError) console.error('Foglalási e-mail jelölési hiba:', markerError.code);
    }

    let marketingConsentSaved: boolean | undefined;
    if (marketingConsent) {
      const marketingResult = await upsertMarketingSubscriber({
        email, name, nickname, phone, clinic: city,
        source: cleanText(body.marketingConsentSource, 80) || 'booking_form', locale,
        explicitConsent: true,
      });
      marketingConsentSaved = marketingResult.ok;
      if (!marketingResult.ok) console.warn('Marketing feliratkozás nem lett mentve:', marketingResult.error);
    }

    const responsePayload = {
      success: true,
      appointmentId: appointment.id,
      consentToken: createAppointmentConsentToken(String(appointment.id)),
      marketingConsentSaved,
      emailSent,
    };
    settleBookingIdempotency(idempotencyKey, responsePayload, emailSent);
    return noStoreJson(responsePayload);
  } catch {
    if (idempotencyKey) releaseIdempotency('booking', idempotencyKey);
    console.error('Foglalási API hiba');
    return noStoreJson({ error: 'Szerverhiba történt az adatok feldolgozásakor.' }, { status: 500 });
  }
}
