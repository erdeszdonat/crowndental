import { createHash } from 'node:crypto';
import { getAppointmentClinic } from './appointmentClinics';
import { isValidEmail } from './contactValidation';
import { nfcClinicLinks } from './nfcCardActions';

// Resend deduplicates for 24 hours. Count from the original attendance claim,
// including any time spent waiting for a failed or interrupted delivery.
export const REVIEW_RETRY_MS = 22 * 60 * 60_000;

const reviewCopy = {
  hu: {
    subject: 'Hogyan értékelné a Crown Dentalt?',
    invitation: 'Kérésére küldjük a Google-értékeléshez vezető linket. Ha szeretné, ossza meg őszinte tapasztalatát a rendelőről.',
    notice: 'Az értékelés önkéntes és nyilvános. Kérjük, ne írjon bele személyes vagy egészségügyi adatokat.',
  },
  en: {
    subject: 'How was your experience at Crown Dental?',
    invitation: 'Here is the Google review link you requested. If you wish, please share your honest experience of our clinic.',
    notice: 'Reviews are optional and public. Please leave out personal and medical details.',
  },
  sk: {
    subject: 'Ako hodnotíte svoju skúsenosť s Crown Dental?',
    invitation: 'Na vašu žiadosť posielame odkaz na hodnotenie na Googli. Ak chcete, podeľte sa o svoju úprimnú skúsenosť s našou ambulanciou.',
    notice: 'Hodnotenie je dobrovoľné a verejné. Neuvádzajte v ňom osobné ani zdravotné údaje.',
  },
  de: {
    subject: 'Wie war Ihre Erfahrung bei Crown Dental?',
    invitation: 'Hier ist der gewünschte Link zur Google-Bewertung. Wenn Sie möchten, teilen Sie Ihre ehrliche Erfahrung mit unserer Praxis.',
    notice: 'Die Bewertung ist freiwillig und öffentlich. Bitte geben Sie keine persönlichen oder medizinischen Daten an.',
  },
};

// Use only the recipient, language and confirmed site returned by the atomic
// claim. No patient identifier, appointment or treatment is added to the link.
export async function sendPatientReview(id: number, recipient: unknown, locale: unknown, confirmedClinic: unknown) {
  const clinic = getAppointmentClinic(confirmedClinic);
  const apiKey = process.env.RESEND_API_KEY;
  const to = typeof recipient === 'string' ? recipient.trim() : '';
  if (!clinic || !apiKey || !isValidEmail(to) || /[,;<>]/.test(to)) return false;
  const copy = reviewCopy[locale === 'en' || locale === 'sk' || locale === 'de' ? locale : 'hu'];
  const text = [copy.invitation, clinic.name + '\n' + nfcClinicLinks(clinic.id).review, copy.notice, 'Crown Dental'].join('\n\n');
  const digest = createHash('sha256').update('crown-visit-review/' + id).digest('hex');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': 'crown-review-' + digest },
      body: JSON.stringify({ from: 'Crown Dental <info@crowndental.hu>', to, subject: copy.subject, text }),
    });
    if (!response.ok) return false;
    const delivery = await response.json();
    return typeof delivery?.id === 'string' && delivery.id.trim().length > 0;
  } catch {
    // The provider may already have accepted the request. Retrying must use
    // the same key even after a timeout or an unreadable response.
    return false;
  }
}
