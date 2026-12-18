import * as policy from '../lib/cancellationPolicy.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const sources = new Map();
const libs = new Map();
const plain = value => JSON.parse(JSON.stringify(value));
function load(file, imports = {}, globals = {}) {
  const exports = {};
  if (!sources.has(file)) {
    sources.set(file, ts.transpileModule(read(file), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText);
  }
  vm.runInNewContext(sources.get(file), {
    exports, URLSearchParams, Date, Request, Response,
    require(id) {
      if (Object.hasOwn(imports, id)) return imports[id];
      if (/^\.\.\/\.\.\/\.\.\/messages\/(hu|en|de|sk)\.json$/.test(id)) {
        return { default: JSON.parse(read(id.slice(9))) };
      }
      if (!id.startsWith('./') && !id.startsWith('@/lib/')) throw Error('Unmocked import ' + id);
      const path = 'lib/' + id.replace(/^(\.\/|@\/lib\/)/, '') + '.ts';
      if (!libs.has(path)) libs.set(path, load(path));
      return libs.get(path);
    },
    ...globals,
  });
  return exports;
}

const denture = { kind: 'fogsor', material: 'composite', jaw: 'both' };
const implant = { kind: 'implantatum', brand: 'compare', count: 2 };
const retained = {
  kind: 'fogsor', material: 'retained', base: 'metal', jaw: 'upper',
  brand: 'alpha', count: 2, abutment: 'multi', abutmentCount: 2,
};
const withCrown = {
  kind: 'implantatum', brand: 'alpha', count: 1,
  abutment: 'standard', abutmentCount: 1, crown: 'ceramic', crownCount: 1,
};
const withExtractions = { ...retained, extractionCount: 3 };
const { estimateSummary } = load('lib/prostheticEstimate.ts');
const { parseCallbackWindow, callbackLabels, bookingOptionsCopy } = load('lib/bookingCallback.ts');
const locales = ['hu', 'sk', 'en', 'de'];

test('callback windows are optional, localized and limited to the reception codes', () => {
  for (const locale of locales) {
    assert.equal(new Set(Object.values(callbackLabels[locale])).size, 4);
    assert.ok(bookingOptionsCopy[locale].review.includes('Googl'));
  }
  for (const value of ['am', 'pm', 'late']) assert.equal(parseCallbackWindow(value), value);
  for (const value of [undefined, null]) assert.equal(parseCallbackWindow(value), null);
  for (const value of ['any', '17', 'AM', {}, [], '', false]) assert.equal(parseCallbackWindow(value), undefined);
});

function tab() {
  let now = 100;
  const window = new EventTarget();
  window.location = { pathname: '/idopont', search: '?kezeles=fogsor', hash: '#kalkulacio' };
  window.setTimeout = () => 1;
  window.clearTimeout = () => {};
  const api = load('lib/estimateTransfer.ts', {}, { window, Date: { now: () => now } });
  return { ...api, window, advance: ms => { now += ms; } };
}

test('the explicit transfer is consumed once and cannot be read in another tab, on reload or with an unrelated link', () => {
  const first = tab();
  const selection = { ...denture };
  first.prepareEstimateTransfer(selection);
  selection.jaw = 'lower';
  assert.equal(tab().takeEstimateTransfer('fogsor'), null);
  assert.deepEqual(plain(first.takeEstimateTransfer('fogsor')), denture);
  assert.equal(first.takeEstimateTransfer('fogsor'), null);
  for (const change of [
    { hash: '' }, { search: '?kezeles=fogsor&kezeles=implantatum' }, { search: '?kezeles=implantatum' },
    { pathname: '/other/idopont' }, { hash: '#other' },
  ]) {
    const page = tab();
    page.prepareEstimateTransfer(denture);
    const original = page.window.location;
    page.window.location = { ...original, ...change };
    assert.equal(page.takeEstimateTransfer('fogsor'), null);
    page.window.location = original;
    assert.equal(page.takeEstimateTransfer('fogsor'), null);
  }
  for (const event of ['pagehide', 'popstate']) {
    const page = tab();
    page.prepareEstimateTransfer(denture);
    page.window.dispatchEvent(new Event(event));
    assert.equal(page.takeEstimateTransfer('fogsor'), null);
  }
  for (const elapsed of [-1, 60_000]) {
    const page = tab();
    page.prepareEstimateTransfer(denture);
    page.advance(elapsed);
    assert.equal(page.takeEstimateTransfer('fogsor'), null);
  }
  for (const locale of locales) {
    const page = tab();
    page.window.location.pathname = (locale === 'hu' ? '' : '/' + locale) + '/idopont';
    page.window.location.search = '?kezeles=implantatum';
    page.prepareEstimateTransfer(denture);
    page.prepareEstimateTransfer(implant);
    assert.deepEqual(plain(page.takeEstimateTransfer('implantatum')), implant);
  }
});

// All external effects are captured in memory. There is no network, real database or mail transport.
function fixture({ insertError, markerError } = {}) {
  const rows = [], emails = [], marketing = [], analytics = [], logs = [], released = [];
  const db = { from(table) {
    assert.equal(table, 'appointments');
    return {
      insert(row) {
        rows.push(plain(row));
        return { select: () => ({ single: async () => insertError ? { error: insertError } : { data: { id: 123 } } }) };
      },
      update: () => ({ eq: async () => ({ error: markerError }) }),
    };
  } };
  const api = load('app/api/book-appointment/route.ts', {
    '@/lib/cancellationPolicy.mjs': policy,
    '@supabase/supabase-js': { createClient: () => db },
    '@/lib/analyticsServer': { captureAnalyticsSession: async (_, session) => { analytics.push(session); return null; } },
    '@/lib/addToAudience': { sendTransactionalEmail: async payload => { emails.push(payload); return { ok: true }; } },
    '@/lib/marketingSubscribers': { upsertMarketingSubscriber: async payload => { marketing.push(payload); return { ok: true }; } },
    '@/lib/marketingTokens': { createAppointmentConsentToken: () => 'fake-token' },
    '@/lib/names': { getPreferredGreetingName: name => name },
    '@/lib/serverSecurity': {
      rejectUntrustedMutation: () => null, enforceRateLimit: async () => null,
      getIdempotencyKey: () => 'test-only', claimIdempotency: () => true,
      completeIdempotency() {}, releaseIdempotency: (_, id) => released.push(id),
      cleanText: (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '',
      normalizeLocale: locale => locales.includes(locale) ? locale : 'hu',
      normalizeEmail: value => value, ...load('lib/contactValidation.ts'),
      noStoreJson: (value, init) => Response.json(value, init),
    },
  }, {
    process: { env: { NEXT_PUBLIC_SUPABASE_URL: 'https://example.invalid', SUPABASE_SERVICE_ROLE_KEY: 'test-only' } },
    console: { error: (...args) => logs.push(args), warn: (...args) => logs.push(args) },
  });
  return { rows, emails, marketing, analytics, logs, released, send: overrides =>
    api.POST(new Request('https://example.invalid/api/book-appointment', {
      method: 'POST', body: JSON.stringify({
        name: 'Example', phone: '+36123456789', email: 'user@example.invalid', locale: 'hu',
        treatment: 'Fogtömés', treatmentId: 'fogtomes', cancellationPolicyVersion: policy.CANCELLATION_POLICY_VERSION, ...overrides,
      }),
    })) };
}

test('the server recomputes the estimate in Hungarian and keeps it out of mail, analytics, logs and responses', async () => {
  for (const locale of locales) for (const selection of [denture, implant, retained, withCrown, withExtractions]) {
    const e = fixture();
    const res = await e.send({
      locale, treatmentId: selection.kind, treatment: 'forged-price',
      callbackWindow: 'late', prostheticEstimate: selection, summaryHu: 'forged-summary',
      reviewOptIn: true, requestedClinicId: 'primas-sziget', marketingConsent: true,
    });
    assert.equal(res.status, 200);
    const [row] = e.rows;
    assert.deepEqual(row.prosthetic_estimate, { selection, summaryHu: estimateSummary(selection, 'hu') });
    const summary = row.prosthetic_estimate.summaryHu.replace(/\s/g, '');
    if (selection === retained) assert.match(summary, /560000Ft/);
    if (selection === withCrown) assert.match(summary, /235000Ft/);
    if (selection === withExtractions) assert.match(summary, /3×Szájsebészifogeltávolítás.*165000Ft.*725000Ft/);
    assert.ok(Buffer.byteLength(JSON.stringify(row.prosthetic_estimate)) < 4096);
    assert.equal(row.callback_window, 'late');
    assert.equal(row.treatment, JSON.parse(read('messages/' + locale + '.json')).booking.treatments[selection.kind]);
    assert.equal(row.requested_clinic_id, undefined);
    assert.ok(Math.abs(Date.parse(row.review_opt_in_at) - Date.now()) < 60_000);
    assert.equal(e.emails.length, 1);
    assert.equal(e.marketing.length, 1);
    const outgoing = JSON.stringify([e.emails, e.marketing, e.analytics, e.logs, await res.json()]);
    assert.doesNotMatch(outgoing, /forged-|estimate|summaryHu|callbackWindow|reviewOptIn|review_opt_in_at|callback_window|Alpha Bio|DIO|composite|Multi-unit|abutmentCount|crownCount|extractionCount|Szájsebészi fogeltávolítás/i);
    assert.ok(!outgoing.includes(row.prosthetic_estimate.summaryHu));
  }
});

test('only explicit review consent gets a timestamp, independent of marketing and the other optional fields', async () => {
  for (const reviewOptIn of [undefined, false, 'true', 1, null, true]) {
    const e = fixture();
    const res = await e.send({ reviewOptIn, review_opt_in_at: '2000-01-01', marketingConsent: reviewOptIn === false });
    assert.equal(res.status, 200);
    const [row] = e.rows;
    assert.equal(row.callback_window, null);
    assert.equal(row.prosthetic_estimate, null);
    if (reviewOptIn === true) assert.ok(Date.parse(row.review_opt_in_at) > 0);
    else assert.equal(row.review_opt_in_at, null);
    assert.equal(e.marketing.length, reviewOptIn === false ? 1 : 0);
    assert.equal(e.emails.length, 1);
  }
});

test('database failures never expose appointment row details in the response or logs', async () => {
  const error = { code: '23514', message: 'private row', details: JSON.stringify(denture) };
  for (const stage of ['insertError', 'markerError']) {
    const e = fixture({ [stage]: error });
    const res = await e.send({ treatmentId: 'fogsor', prostheticEstimate: denture });
    assert.equal(res.status, stage === 'insertError' ? 503 : 200);
    assert.equal(e.emails.length, stage === 'insertError' ? 0 : 1);
    assert.match(JSON.stringify(e.logs), /23514/);
    assert.doesNotMatch(JSON.stringify([e.logs, await res.json()]), /private row|composite|fogsor/);
  }
});

test('bad callback codes, partial or tampered estimates and treatment mismatches are rejected before side effects', async () => {
  for (const input of [
    { callbackWindow: 'evening' }, { callbackWindow: ['am'] }, { callbackWindow: 123 },
    { treatmentId: 'fogsor', prostheticEstimate: { ...denture, price: 1 } },
    { treatmentId: 'fogsor', prostheticEstimate: { kind: 'fogsor' } },
    { treatmentId: 'implantatum', prostheticEstimate: { ...implant, count: 40 } },
    { treatmentId: 'implantatum', prostheticEstimate: { ...withCrown, crownCount: -1 } },
    { treatmentId: 'implantatum', prostheticEstimate: { ...withCrown, fee: 1 } },
    { treatmentId: 'fogsor', prostheticEstimate: { ...retained, abutment: 'invalid' } },
    { treatmentId: 'fogsor', prostheticEstimate: { ...retained, total: 1 } },
    { treatmentId: 'fogsor', prostheticEstimate: { ...retained, extractionCount: -1 } },
    { treatmentId: 'implantatum', prostheticEstimate: { ...withCrown, extractionCount: 1, extractionPrice: 1 } },
    { treatmentId: 'fogsor', prostheticEstimate: implant },
    { treatmentId: 'fogsor', treatment: 'Panoráma röntgen', prostheticEstimate: denture },
    { treatmentId: 'cbct', prostheticEstimate: denture }, { treatmentId: 'apdt', prostheticEstimate: implant },
    { treatmentId: 'fogsor', prostheticEstimate: denture, nfcCardId: 'belvaros', hygieneTreatmentId: 'fogekszer', privacyAcknowledged: true },
  ]) {
    const e = fixture();
    assert.equal((await e.send(input)).status, 400);
    assert.deepEqual(e.released, ['test-only']);
    assert.deepEqual([...e.rows, ...e.emails, ...e.marketing, ...e.analytics, ...e.logs], []);
  }
});

test('only an explicit current cancellation policy acceptance gets recorded, separately from marketing', async () => {
  for (const cancellationPolicyVersion of [null, undefined, true, 'old', 1]) {
    const e = fixture();
    const res = await e.send({ cancellationPolicyVersion, marketingConsent: true, reviewOptIn: true });
    assert.equal(res.status, 400);
    assert.equal(e.rows.length + e.emails.length + e.marketing.length, 0);
  }
  for (const locale of locales) {
    const e = fixture();
    const res = await e.send({ locale, cancellation_accepted_at: '2000-01-01', cancellation_fee_huf: 1 });
    assert.equal(res.status, 200);
    const [row] = e.rows;
    assert.ok(policy.hasCancellationAcceptance(row));
    assert.ok(Math.abs(Date.parse(row.cancellation_accepted_at) - Date.now()) < 60000);
    assert.equal(row.cancellation_fee_huf, undefined);
    assert.equal(row.confirmed_duration_minutes, undefined);
    assert.ok(e.emails[0].html.includes(policy.cancellationCopy(locale).request));
    assert.ok(e.emails[0].html.includes(policy.cancellationCopy(locale).url));
    assert.equal(e.marketing.length, 0);
  }
});

test('submit acceptance is identifiable and previous checkbox submissions keep their original method', async () => {
  assert.equal(policy.CANCELLATION_POLICY_VERSION, '2026-12-16-v2');
  for (const version of ['2026-12-16-v1', '2026-12-16-v2']) {
    const e = fixture();
    const res = await e.send({ cancellationPolicyVersion: version });
    assert.equal(res.status, 200);
    assert.equal(e.rows[0].cancellation_policy_version, version);
    assert.ok(policy.hasCancellationAcceptance(e.rows[0]));
    assert.ok(!policy.hasCancellationAcceptance({ ...e.rows[0], cancellation_accepted_at: null }));
    assert.equal(e.marketing.length, 0);
  }
  assert.ok(!policy.hasCancellationAcceptance({ cancellation_policy_version: 'unrecognised', cancellation_accepted_at: new Date().toISOString() }));
});
