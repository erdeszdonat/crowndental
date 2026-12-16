import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import ts from 'typescript';

// Only a simulated conditional UPDATE and an in-memory mail transport are
// available to this VM. No application credentials or real network access.
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const sources = new Map();
const copy = value => JSON.parse(JSON.stringify(value));
const time = Date.parse('2026-12-16T13:00:00Z');
const minute = 60_000;
const at = (offset = 0) => new Date(time + offset).toISOString();
const slot = { id: 740382, clinicId: 'belvaros', startAt: at(-60 * minute) };
const attend = { ...slot, action: 'attend' };
const retry = { ...slot, action: 'retry' };
const revoke = { id: slot.id, action: 'revoke' };
const snooze = { id: slot.id, action: 'snooze' };

function fixture(changes = {}, settings = {}) {
  let clock = time, connections = 0, claimed = 0;
  const mails = [], writes = [], steps = [];
  const row = {
    id: slot.id, is_hidden: false, status: 'processed', confirmed_clinic_id: slot.clinicId,
    confirmed_start_at: slot.startAt, confirmation_email_sent_at: at(-120 * minute),
    review_opt_in_at: at(-180 * minute), review_cancelled_at: null, review_sent_at: null,
    confirmation_sending_token: null, confirmation_sending_started_at: null,
    callback_due_at: null, visit_completed_at: null, locale: 'hu', email: 'only@example.invalid',
    name: 'SENSITIVE_NAME', treatment: 'SENSITIVE_TREATMENT', ...changes,
  };
  const db = {
    from(table) {
      assert.equal(table, 'appointments');
      return { update(patch) {
        const predicates = [];
        let columns;
        return {
          eq(key, value) { predicates.push(r => r[key] === value); return this; },
          is(key, value) { predicates.push(r => r[key] === value); return this; },
          not(key, op, value) { assert.equal(op, 'is'); predicates.push(r => r[key] !== value); return this; },
          lte(key, value) { predicates.push(r => r[key] != null && r[key] <= value); return this; },
          gt(key, value) { predicates.push(r => r[key] != null && r[key] > value); return this; },
          or(filter) {
            const prefix = 'confirmation_sending_started_at.is.null,confirmation_sending_started_at.lt.';
            assert.ok(filter.startsWith(prefix));
            predicates.push(r => !r.confirmation_sending_started_at || r.confirmation_sending_started_at < filter.slice(prefix.length));
            return this;
          },
          select(fields) { columns = fields.split(','); return this; },
          async maybeSingle() {
            if (!predicates.every(matches => matches(row))) return { data: null, error: null };
            if (settings.failSave && patch.review_sent_at) return { error: { message: 'PRIVATE' } };
            if (patch.confirmation_sending_token) claimed++;
            Object.assign(row, patch);
            writes.push(copy(patch));
            return { data: Object.fromEntries(columns.map(name => [name, row[name]])), error: null };
          },
        };
      } };
    },
  };
  const cache = new Map();
  const stubs = {
    'node:crypto': crypto,
    '@/lib/serverSecurity': { noStoreJson: (value, init) => Response.json(value, { ...init, headers: { 'Cache-Control': 'no-store' } }) },
    '@/lib/staffAuth': {
      requireStaffOrigin() { steps.push('origin'); return settings.wrongOrigin ? new Response(null, { status: 403 }) : null; },
      async authorizeStaff(req, role) { steps.push(role); return settings.denied ? { error: new Response(null, { status: 403 }) } : {}; },
      staffServiceClient() { connections++; return db; },
    },
  };
  function load(file) {
    if (cache.has(file)) return cache.get(file);
    if (!sources.has(file)) sources.set(file, ts.transpileModule(read(file), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText);
    const exports = {};
    vm.runInNewContext(sources.get(file), {
      exports, URL, URLSearchParams, AbortSignal,
      Date: class extends Date { constructor(...args) { super(...(args.length ? args : [clock])); } static now() { return clock; } },
      process: { env: { RESEND_API_KEY: settings.noKey ? '' : 'fake-test-token' } },
      require(name) {
        if (Object.hasOwn(stubs, name)) return stubs[name];
        if (!/^(?:@\/lib\/|\.\/)[a-zA-Z]+$/.test(name)) throw new Error('Unsupported module');
        return load('lib/' + name.replace(/^(?:@\/lib\/|\.\/)/, '') + '.ts');
      },
      async fetch(url, init) {
        mails.push({ url, headers: init.headers, method: init.method, payload: JSON.parse(init.body) });
        if (settings.provider) return settings.provider(row);
        return Response.json({ id: 'mock-delivery' });
      },
    });
    cache.set(file, exports);
    return exports;
  }
  const route = load('app/api/admin/patient-followup/route.ts');
  return {
    row, writes, mails, steps, advance: delta => { clock += delta; }, count: () => ({ connections, claimed }),
    run: async body => route.POST(new Request('https://www.crowndental.hu/api/admin/patient-followup', {
      method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
    })),
  };
}

test('origin and assistant access run first, then strict input and exact visit checks', async () => {
  for (const settings of [{ wrongOrigin: true }, { denied: true }]) {
    const f = fixture({}, settings);
    assert.equal((await f.run(attend)).status, 403);
    assert.deepEqual(f.steps, settings.denied ? ['origin', 'assistant'] : ['origin']);
    assert.equal(f.count().connections, 0);
  }
  const f = fixture();
  for (const body of ['{', null, { id: 1 }, { id: -1, action: 'attend' }, { ...attend, id: '1' },
    { ...attend, action: 'send' }, { ...attend, clinicId: 'other' }, { ...retry, startAt: null },
    { ...attend, startAt: '2026-12-16' }, { ...attend, email: 'another@example.invalid' }]) {
    assert.equal((await f.run(body)).status, 400);
  }
  for (const patch of [{ clinicId: 'primas-sziget' }, { startAt: at(-5 * minute) }, { startAt: at(minute) }]) {
    assert.equal((await f.run({ ...attend, ...patch })).status, 409);
  }
  assert.equal(f.mails.length + f.writes.length, 0);
});

test('hidden, unconfirmed, future, stale, locked and already attended appointments cannot be marked', async () => {
  for (const change of [{ is_hidden: true }, { is_hidden: null }, { status: 'special' }, { status: 'cancelled' },
    { confirmed_clinic_id: 'primas-sziget' }, { confirmed_start_at: at(minute) }, { confirmation_email_sent_at: null },
    { confirmation_sending_started_at: at(-14 * minute) }, { visit_completed_at: at(-minute) }, { review_sent_at: at(-minute) }]) {
    const f = fixture(change);
    assert.equal((await f.run(attend)).status, 409);
    assert.equal(f.mails.length + f.writes.length, 0);
  }
});

test('a visit without current consent can be recorded once and never triggers a review invitation', async () => {
  for (const change of [{ review_opt_in_at: null }, { review_cancelled_at: at(-minute) }, { review_opt_in_at: at(minute) }]) {
    const f = fixture(change);
    const res = await f.run(attend);
    assert.deepEqual(await res.json(), { success: true, reviewSent: false });
    assert.equal(f.row.visit_completed_at, at());
    assert.equal(f.row.confirmation_sending_token, null);
    assert.equal((await f.run(attend)).status, 409);
    assert.equal((await f.run(retry)).status, 409);
    assert.equal(f.mails.length, 0);
  }
});

test('the verified clinic determines the only review URL in eight plain-text invitations', async () => {
  const subjects = new Set();
  for (const locale of ['hu', 'sk', 'en', 'de']) for (const clinicId of ['belvaros', 'primas-sziget']) {
    const f = fixture({ confirmed_clinic_id: clinicId, locale });
    const res = await f.run({ ...attend, clinicId, startAt: '2026-12-16T13:00:00+01:00' });
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
    assert.deepEqual(await res.json(), { success: true, reviewSent: true });
    assert.deepEqual(f.steps, ['origin', 'assistant']);
    assert.equal(f.writes[0].visit_completed_at, at());
    assert.ok(f.writes[0].confirmation_sending_token);
    assert.equal(f.row.confirmation_sending_token, null);
    assert.equal(f.row.confirmation_sending_started_at, null);
    assert.equal(f.row.review_sent_at, at());
    assert.equal(f.mails.length, 1);
    const { method, url, payload } = f.mails[0];
    assert.equal(method, 'POST');
    assert.equal(url, 'https://api.resend.com/emails');
    assert.deepEqual(Object.keys(payload).sort(), ['from', 'subject', 'text', 'to']);
    assert.equal(payload.from, 'Crown Dental <info@crowndental.hu>');
    assert.equal(payload.to, f.row.email);
    assert.equal(payload.text.match(/https:/g).length, 1);
    assert.ok(payload.text.includes(clinicId === 'belvaros' ? '0xc04741efcd1a3e47' : '0x8a005d92a00a9d0f'));
    assert.doesNotMatch(payload.text + payload.subject, /SENSITIVE|example\.invalid|740382|<html|★★★★★/);
    assert.equal(new URL(payload.text.match(/https:\/\/\S+/)[0]).search, '');
    subjects.add(payload.subject);
    assert.equal((await f.run({ ...retry, clinicId })).status, 409);
    assert.equal((await f.run(revoke)).status, 409);
    assert.equal(f.mails.length, 1);
  }
  assert.equal(subjects.size, 4);
});

test('simultaneous attendance, retry and revocation cannot overlap an active send', async () => {
  const entered = Promise.withResolvers();
  const pending = Promise.withResolvers();
  const f = fixture({}, { provider: () => { entered.resolve(); return pending.promise; } });
  const first = f.run(attend);
  await entered.promise;
  assert.equal(f.row.visit_completed_at, at());
  for (const body of [attend, retry, revoke]) assert.equal((await f.run(body)).status, 409);
  pending.resolve(Response.json({ id: 'mock-result' }));
  assert.equal((await first).status, 200);
  assert.equal(f.count().claimed, 1);
  assert.equal(f.mails.length, 1);
});

test('a failed attempt releases its lock and a retry reuses the original delivery key without shifting the deadline', async () => {
  for (const provider of [() => { throw Error('PRIVATE'); }, () => Response.json({ message: 'PRIVATE' }, { status: 429 }),
    () => Response.json({ id: '' }), () => new Response('PRIVATE')]) {
    const settings = { provider };
    const f = fixture({}, settings);
    const failed = await f.run(attend);
    assert.equal(failed.status, 502);
    assert.doesNotMatch(await failed.text(), /PRIVATE|example.invalid|fake-test-token/);
    assert.equal(f.row.confirmation_sending_token, null);
    assert.equal(f.row.visit_completed_at, at());
    assert.equal(f.row.review_sent_at, null);
    settings.provider = null;
    f.advance(22 * 60 * minute - 1000);
    assert.equal((await f.run(retry)).status, 200);
    assert.equal(f.row.visit_completed_at, at());
    assert.equal(f.mails.length, 2);
    assert.deepEqual(f.mails[0], f.mails[1]);
    assert.match(f.mails[0].headers['Idempotency-Key'], /^crown-review-[0-9a-f]{64}$/);
    assert.equal((await f.run(retry)).status, 409);
  }
});

test('retry expires after 22 hours, rejects missing consent and can recover an expired claim', async () => {
  for (const patch of [{ visit_completed_at: null }, { visit_completed_at: at(-22 * 60 * minute) },
    { review_opt_in_at: null }, { review_cancelled_at: at(-minute) }, { review_sent_at: at(-minute) },
    { visit_completed_at: at(minute) }, { is_hidden: true }, { status: 'no_answer' }]) {
    const f = fixture({ visit_completed_at: at(-2 * minute), ...patch });
    assert.equal((await f.run(retry)).status, 409);
    assert.equal(f.mails.length, 0);
  }
  const f = fixture({ visit_completed_at: at(-18 * minute), confirmation_sending_started_at: at(-16 * minute), confirmation_sending_token: 'old' });
  assert.equal((await f.run(retry)).status, 200);
  assert.equal(f.row.confirmation_sending_started_at, null);
  assert.equal(f.row.visit_completed_at, at(-18 * minute));
});

test('provider and storage failures do not expose data or release a replacement lock', async () => {
  for (const [changes, settings] of [[{ email: 'invalid' }, {}], [{ email: 'a@b.hu,c@d.hu' }, {}], [{}, { noKey: true }]]) {
    const f = fixture(changes, settings);
    assert.equal((await f.run(attend)).status, 502);
    assert.equal(f.mails.length, 0);
    assert.equal(f.row.confirmation_sending_token, null);
  }
  const settings = { failSave: true };
  const f = fixture({}, settings);
  assert.equal((await f.run(attend)).status, 503);
  assert.equal(f.row.confirmation_sending_token, null);
  settings.failSave = false;
  assert.equal((await f.run(retry)).status, 200);
  assert.deepEqual(f.mails[0], f.mails[1]);
  const stale = fixture({}, { provider: row => { row.confirmation_sending_token = 'new-owner'; return Response.json({ id: 'accepted' }); } });
  assert.equal((await stale.run(attend)).status, 503);
  assert.equal(stale.row.confirmation_sending_token, 'new-owner');
});

test('revocation and callback deferral each change only one field, without sending mail', async () => {
  const f = fixture();
  assert.equal((await f.run(revoke)).status, 200);
  assert.deepEqual(f.writes, [{ review_cancelled_at: at() }]);
  assert.equal((await f.run(revoke)).status, 409);
  assert.equal((await f.run(attend)).status, 200);
  assert.equal(f.mails.length, 0);
  const due = { status: 'no_answer', callback_due_at: at(-minute) };
  const active = fixture(due);
  assert.equal((await active.run(snooze)).status, 200);
  assert.deepEqual(active.writes, [{ callback_due_at: at() }]);
  assert.equal(active.mails.length, 0);
  for (const patch of [{ callback_due_at: null }, { callback_due_at: at(minute) }, { status: 'processed' }, { is_hidden: true },
    { visit_completed_at: at(-minute) }, { confirmation_sending_started_at: at(-minute) }]) {
    const invalid = fixture({ ...due, ...patch });
    assert.equal((await invalid.run(snooze)).status, 409);
    assert.equal(invalid.writes.length, 0);
  }
  for (const patch of [{ is_hidden: true }, { review_opt_in_at: null }, { review_sent_at: at(-minute) }]) {
    assert.equal((await fixture(patch).run(revoke)).status, 409);
  }
});
