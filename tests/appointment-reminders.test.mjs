import * as policy from '../lib/cancellationPolicy.mjs';
import { withCrownSignature } from '../lib/emailBrand.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const compiled = new Map();
function load(file, imports = {}, globals = {}) {
  if (!compiled.has(file)) compiled.set(file, ts.transpileModule(fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText);
  const testModule = { exports: {} };
  vm.runInNewContext(compiled.get(file), { module: testModule, exports: testModule.exports, require: n => { if (!(n in imports)) throw Error(n); return imports[n]; }, Request, Response, URL, AbortSignal, Date, console: { error() {} }, process: { env: { RESEND_API_KEY: 'test-key' } }, setTimeout: fn => fn(), ...globals });
  return testModule.exports;
}
const clinics = load('lib/appointmentClinics.ts');
const builder = load('lib/appointmentReminder.ts', { './cancellationPolicy.mjs': policy, './appointmentClinics': clinics, './diagnosticBooking': load('lib/diagnosticBooking.ts') });
const snapshot = { name: 'Teszt Páciens <script>', email: 'fixture@example.invalid', locale: 'hu', treatment: 'Fogszabályozás', dateTime: '2026.11.14. 10:30', clinicId: 'primas-sziget', includeImagingNotice: false };

test('personalized reminders use the chosen clinic, both contact numbers and escaped full names in all locales', () => {
  for (const locale of ['hu','en','de','sk']) for (const clinicId of ['primas-sziget','belvaros']) {
    const payload = builder.buildAppointmentReminder({ ...snapshot, locale, clinicId });
    assert.ok(payload.html.includes('Teszt Páciens &lt;script&gt;'));
    assert.ok(payload.text.includes('2026.11.14. 10:30'));
    assert.ok(payload.html.includes('href="tel:' + clinics.getAppointmentClinic(clinicId).phone + '"'));
    assert.ok(payload.text.indexOf(clinics.getAppointmentClinic(clinicId).phoneLabel) < payload.text.indexOf(clinics.getAppointmentContacts(clinicId)[1].phoneLabel));
    assert.doesNotMatch(payload.text, /CBCT/);
  }
  assert.match(builder.buildAppointmentReminder({ ...snapshot, includeImagingNotice: true }).text, /CBCT/);
});

test('an imaging reminder gives only the booked downtown clinic and phone', () => {
  const reminder = builder.buildAppointmentReminder({ ...snapshot, clinicId: 'belvaros', treatment: 'Panoráma röntgen' });
  assert.match(reminder.html, /tel:\+36305892468/);
  assert.match(reminder.text, /Petőfi Sándor utca 11/);
  assert.doesNotMatch(reminder.text + reminder.html, /Prímás Sziget/);
});

function worker({ authorized = true, authError = null, mailStatus = 200, networkError = false, saveError = false, missingKey = false } = {}) {
  let claimed = false; const calls = []; const emails = [];
  const api = load('app/api/appointment-reminders/route.ts', {
    '@/lib/emailBrand.mjs': { withCrownSignature },
    '@/lib/appointmentReminder': builder,
    '@/lib/staffAuth': { staffServiceClient: () => ({ rpc: async (name, args) => {
      calls.push({ name, args });
      if (name === 'crown_reminder_authorized') return { data: authorized, error: authError };
      if (name === 'claim_appointment_reminder') { if (claimed) return { data: null }; claimed = true; return { data: { id: 'fixture-job', token: 'lease', snapshot } }; }
      if (name === 'finish_appointment_reminder') return { data: !saveError, error: saveError ? {} : null };
      throw Error(name);
    } }) },
  }, { process: { env: missingKey ? {} : { RESEND_API_KEY: 'test-key' } }, fetch: async (url, options) => { emails.push({ url, options }); if (networkError) throw Error('network'); return Response.json(mailStatus === 200 ? { id: 'provider-fixture' } : { error: 'failure' }, { status: mailStatus }); } });
  const run = (authorization = 'Bearer ' + 'a'.repeat(64), query = '') => api.POST(new Request('https://www.crowndental.hu/api/appointment-reminders' + query, { method: 'POST', headers: authorization ? { authorization } : {} }));
  return { calls, emails, run };
}

test('scheduler auth and readiness checks never send email or claim appointments', async () => {
  const noToken = worker(); assert.equal((await noToken.run('')).status, 401); assert.equal(noToken.calls.length, 0);
  for (const options of [{ authorized: false }, { authError: {} }, { missingKey: true }]) {
    const w = worker(options); assert.ok((await w.run()).status >= 400); assert.equal(w.emails.length, 0); assert.equal(w.calls.filter(c => c.name === 'claim_appointment_reminder').length, 0);
  }
  const ready = worker(); assert.equal((await ready.run(undefined, '?check=1')).status, 200); assert.equal(ready.emails.length, 0);
});

test('successful worker records provider acceptance and stable per-job idempotency', async () => {
  const w = worker(); const response = await w.run(); assert.equal(response.status, 200); assert.deepEqual(await response.json(), { sent: 1, failed: 0 });
  assert.equal(w.emails[0].options.headers['Idempotency-Key'], 'crown-appointment-reminder-v1-fixture-job');
  const acknowledgement = w.calls.find(c => c.name === 'finish_appointment_reminder').args;
  assert.equal(acknowledgement.provider_message_id, 'provider-fixture'); assert.equal(acknowledgement.token, 'lease');
});

test('provider failure is not marked sent; an acknowledgement failure is surfaced for safe retry', async () => {
  for (const options of [{ mailStatus: 429 }, { networkError: true }]) {
    const w = worker(options); assert.equal((await w.run()).status, 503);
    const ack = w.calls.find(c => c.name === 'finish_appointment_reminder').args;
    assert.equal(ack.provider_message_id, null); assert.ok(ack.error_code);
  }
  const w = worker({ saveError: true }); assert.equal((await w.run()).status, 503); assert.equal(w.emails.length, 1);
});

test('reminders repeat only a verified accepted conditional fee, in both text and HTML', () => {
  const agreed = { ...snapshot, cancellation_policy_version: policy.CANCELLATION_POLICY_VERSION,
    cancellation_accepted_at: '2026-12-16T08:00:00Z', cancellation_terms_confirmed_at: '2026-12-16T08:15:00Z',
    confirmed_duration_minutes: 120, cancellation_fee_huf: 60000 };
  for (const locale of ['hu','sk','en','de']) {
    const mail = builder.buildAppointmentReminder({ ...agreed, locale });
    for (const body of [mail.html, mail.text]) {
      assert.ok(body.includes(policy.cancellationCopy(locale).url));
      assert.ok(body.includes('60 000'));
      assert.ok(body.includes('120'));
    }
  }
  for (const input of [snapshot, { ...agreed, cancellation_fee_huf: 1 }, { ...agreed, cancellation_accepted_at: null }, { ...agreed, cancellation_terms_confirmed_at: null }]) {
    const mail = builder.buildAppointmentReminder(input);
    assert.doesNotMatch(mail.html + mail.text, /60 000|aszf#idopont/);
  }
});
