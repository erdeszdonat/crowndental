// Same fee schedule, distinct acceptance flows. Preserve the method on file for each request.
const CHECKBOX_VERSION = '2026-12-16-v1';
export const CANCELLATION_POLICY_VERSION = '2026-12-16-v2';

export function isCancellationVersion(version) {
  return version === CANCELLATION_POLICY_VERSION || version === CHECKBOX_VERSION;
}

export function hasCancellationAcceptance(record) {
  return isCancellationVersion(record?.cancellation_policy_version) &&
    typeof record.cancellation_accepted_at === 'string' && Number.isFinite(Date.parse(record.cancellation_accepted_at));
}

// This is the agreed conditional fee, never a charge or an invoice.
export function cancellationFeeHuf(minutes) {
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return null;
  return Math.ceil(minutes / 30) * 15000;
}

const copy = {
  hu: {
    shortRule: '24 órán belüli lemondás vagy távolmaradás esetén minden megkezdett félóra 15 000 Ft.',
    shortLink: 'Lemondási feltételek',
    submit: 'Elfogadom és időpontot kérek',
    heading: 'Időpont lemondása',
    rule: 'A visszaigazolt időpontot legalább 24 órával a kezdés előtt telefonon vagy e-mailben díjmentesen lemondhatja. Későbbi lemondás vagy meg nem jelenés esetén a lefoglalt idő minden megkezdett félórája után 15 000 Ft rendelkezésre állási díjat számítunk fel.',
    examples: 'Ez 45 percnél 30 000 Ft, 2 óránál 60 000 Ft.',
    link: 'Lemondási feltételek az ÁSZF-ben',
    required: 'Kérjük, fogadja el a lemondási feltételeket és a díjat.',
    request: 'Ez még csak időpontkérés. A foglalás véglegesítése előtt egyeztetjük Önnel az időtartamot és a késői lemondás pontos díját.',
    deadline: 'A díjmentes lemondás határideje magyar idő szerint',
    duration: 'Lefoglalt idő', minutes: 'perc', amount: 'Díj késői lemondás vagy meg nem jelenés esetén',
  },
  de: {
    shortRule: 'Bei Absage weniger als 24 Stunden vor Beginn oder bei Nichterscheinen berechnen wir 15.000 HUF je angefangene halbe Stunde.',
    shortLink: 'Stornobedingungen',
    submit: 'Zustimmen und Termin anfragen',
    heading: 'Terminabsage',
    rule: 'Sie können einen bestätigten Termin mindestens 24 Stunden vor Beginn telefonisch oder per E-Mail kostenfrei absagen. Bei späterer Absage oder Nichterscheinen berechnen wir für jede angefangene halbe Stunde der gebuchten Zeit eine Ausfallgebühr von 15 000 HUF.',
    examples: 'Bei 45 Minuten sind das 30 000 HUF, bei 2 Stunden 60 000 HUF.',
    link: 'Absagebedingungen in den AGB',
    required: 'Bitte stimmen Sie den Absagebedingungen und der Gebühr zu.',
    request: 'Dies ist zunächst eine Terminanfrage. Vor der Bestätigung stimmen wir die Dauer und die genaue Ausfallgebühr mit Ihnen ab.',
    deadline: 'Frist für eine kostenlose Absage (Ortszeit Budapest)',
    duration: 'Gebuchte Dauer', minutes: 'Minuten', amount: 'Gebühr bei verspäteter Absage oder Nichterscheinen',
  },
  en: {
    shortRule: 'If you cancel with less than 24 hours’ notice or miss your visit, each 30 minutes or part thereof costs HUF 15,000.',
    shortLink: 'Cancellation terms',
    submit: 'Accept and request an appointment',
    heading: 'Cancelling an appointment',
    rule: 'You can cancel a confirmed appointment free of charge by phone or email at least 24 hours before it starts. If you cancel later or miss your appointment, we charge 15 000 HUF for each 30-minute block of the booked time, including any partial block.',
    examples: 'The fee is 30 000 HUF for 45 minutes and 60 000 HUF for 2 hours.',
    link: 'Cancellation policy in the terms and conditions',
    required: 'Please accept the cancellation terms and the fee.',
    request: 'This is only an appointment request. We will agree the duration and exact late cancellation fee with you before confirming the booking.',
    deadline: 'Free cancellation deadline (Budapest time)',
    duration: 'Booked time', minutes: 'min', amount: 'Fee for late cancellation or a missed appointment',
  },
  sk: {
    shortRule: 'Pri zrušení menej ako 24 hodín vopred alebo pri nedostavení sa účtujeme 15 000 HUF za každú začatú polhodinu.',
    shortLink: 'Podmienky zrušenia',
    submit: 'Súhlasím a žiadam o termín',
    heading: 'Zrušenie termínu',
    rule: 'Potvrdený termín môžete bezplatne zrušiť telefonicky alebo e-mailom aspoň 24 hodín pred jeho začiatkom. Pri neskoršom zrušení alebo nedostavení sa účtujeme poplatok 15 000 HUF za každú začatú polhodinu rezervovaného času.',
    examples: 'Pri 45 minútach je to 30 000 HUF, pri 2 hodinách 60 000 HUF.',
    link: 'Podmienky zrušenia termínu vo VOP',
    required: 'Potvrďte súhlas s podmienkami zrušenia termínu a poplatkom.',
    request: 'Toto je zatiaľ iba žiadosť o termín. Pred jeho potvrdením s vami dohodneme trvanie návštevy a presnú výšku poplatku za neskoré zrušenie.',
    deadline: 'Termín bezplatného zrušenia (budapeštiansky čas)',
    duration: 'Rezervovaný čas', minutes: 'min', amount: 'Poplatok za neskoré zrušenie alebo nedostavenie sa',
  },
};

export function cancellationCopy(locale) {
  const language = ['de', 'en', 'sk'].includes(locale) ? locale : 'hu';
  const c = copy[language];
  return { ...c, currency: language === 'hu' ? 'Ft' : 'HUF', summary: c.rule + ' ' + c.examples,
    url: 'https://www.crowndental.hu' + (language === 'hu' ? '' : '/' + language) + '/aszf#idopont' };
}

// All bookings use the clinic's local time. Subtract elapsed hours, including across clock changes.
export function cancellationDeadline(dateTime) {
  const match = /^(\d{4})\.(\d{2})\.(\d{2})\. (\d{2}):(\d{2})$/.exec(dateTime);
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const local = Date.UTC(year, month - 1, day, hour, minute);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const wallTime = (instant) => {
    const parts = Object.fromEntries(formatter.formatToParts(instant).map(part => [part.type, part.value]));
    return parts.year + '.' + parts.month + '.' + parts.day + '. ' + parts.hour + ':' + parts.minute;
  };
  // Budapest uses CET or CEST. As in PostgreSQL, prefer standard time for an ambiguous hour.
  const instant = [local - 3600000, local - 7200000].find(value => wallTime(value) === dateTime);
  return instant === undefined ? null : wallTime(instant - 86400000);
}

// Only validated dates and integers are interpolated into the static email translations.
/** @param {string} locale @param {number | null} [minutes] @param {string} [dateTime] */
export function cancellationNotice(locale, minutes = null, dateTime = '') {
  const c = cancellationCopy(locale);
  const fee = cancellationFeeHuf(minutes);
  const value = fee === null ? '' : String(fee).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ' + c.currency;
  const lead = fee === null ? c.request : c.duration + ': ' + Number(minutes) + ' ' + c.minutes + '. ' + c.amount + ': ' + value + '.';
  const cutoff = fee === null ? null : cancellationDeadline(dateTime);
  const deadline = cutoff ? c.deadline + ': ' + cutoff : '';
  const body = fee === null ? c.summary : c.rule;
  return {
    text: [lead, deadline, body, c.url].filter(Boolean).join('\n'),
    html: `<div style="margin:20px 0;padding:16px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;color:#0f172a;font-size:15px;line-height:1.55"><strong>${lead}</strong>${deadline ? `<div style="margin-top:8px">${deadline}</div>` : ''}<p style="margin:8px 0">${body}</p><a style="color:#075985" href="${c.url}">${c.link}</a></div>`,
  };
}
