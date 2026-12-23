import * as policy from '../lib/cancellationPolicy.mjs';
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const read = (f) =>
  fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const cache = new Map();
const compiled = new Map();
function load(file, imports = {}, globals = {}) {
  const m = { exports: {} };
  if (!compiled.has(file)) compiled.set(file, ts.transpileModule(read(file), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText);
  vm.runInNewContext(compiled.get(file), {
    module: m,
    exports: m.exports,
    Request,
    Response,
    URL,
    Date,
    console: { error() {}, warn() {} },
    process: {
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "https://example.invalid",
        SUPABASE_SERVICE_ROLE_KEY: "fixture",
      },
    },
    require: (n) => {
      if (n in imports) return imports[n];
      if (/^\.\.\/\.\.\/\.\.\/messages\/(hu|en|de|sk)\.json$/.test(n)) {
        return { default: JSON.parse(read(n.slice(9))) };
      }
      if (n.startsWith("./") || n.startsWith("@/lib/")) {
        const f =
          "lib/" + n.replace(/^\.\//, "").replace(/^@\/lib\//, "") + ".ts";
        if (!cache.has(f)) cache.set(f, load(f));
        return cache.get(f);
      }
      throw Error("Unmocked " + n);
    },
    ...globals,
  });
  return m.exports;
}
const cards = load("lib/nfcCards.ts"),
  clinics = load("lib/appointmentClinics.ts"),
  copy = load("lib/nfcCopy.ts"),
  actions = load("lib/nfcCardActions.ts", {}, { URLSearchParams });

test("clinic card actions point at two different verified Google listings and exact destinations", () => {
  for (const [clinic, place, feature, street] of [
    ["belvaros", "ChIJCzDxmYthakcRRz4aze9BR8A", "0x476a618b99f1300b:0xc04741efcd1a3e47", "Petőfi Sándor utca 11"],
    ["primas-sziget", "ChIJJ0i7k7xhakcRD50KoJJdAIo", "0x476a61bc93bb4827:0x8a005d92a00a9d0f", "Helischer József út 6"],
  ]) {
    const links = actions.nfcClinicLinks(clinic);
    const directions = new URL(links.directions);
    assert.equal(directions.origin + directions.pathname, "https://www.google.com/maps/dir/");
    assert.equal(directions.searchParams.get("destination_place_id"), place);
    assert.ok(directions.searchParams.get("destination").includes(street));
    assert.equal(links.review, `https://www.google.com/maps/place//data=!4m3!3m2!1s${feature}!12e1`);
  }
});

test("personal card buttons name the hygienist in every supported language", () => {
  for (const [id, name, hu] of [
    ["ujvari-lili", "Lili", "Lilihez"],
    ["berber-waller-oxana", "Oxána", "Oxánához"],
    ["wierl-eva", "Éva", "Évához"],
  ]) {
    assert.equal(actions.nfcPersonalBook("hu", id), `Időpontot kérek ${hu}`);
    for (const locale of ["en", "sk", "de"]) assert.ok(actions.nfcPersonalBook(locale, id).includes(name));
  }
});
const laserIds = ['afta', 'lagylezer', 'apdt'];
const oxanaIds = ['air-polishing', 'premium-biofilm-terapia', 'itop', 'itop-kontroll'];
const coreIds = ['fogkoleszedes', 'fogfeherites', 'fogekszer', 'konzultacio'];
const expectedSpecialist = id => laserIds.includes(id) ? 'wierl-eva' : oxanaIds.includes(id) ? 'berber-waller-oxana' : null;
test("personal cards request one colleague and clinic cards allow any qualified hygienist without a location", () => {
  for (const person of cards.HYGIENISTS) assert.equal(Object.hasOwn(person, 'clinicId'), false);
  for (const c of cards.NFC_CARDS) {
    if (c.hygienistId) assert.equal(c.clinicId, null);
    for (const treatment of Object.keys(cards.HYGIENE_TREATMENTS)) {
      const specialist = expectedSpecialist(treatment);
      assert.equal(cards.specialistForTreatment(treatment), specialist);
      const r = cards.resolveNfcBooking(c.id, c.hygienistId, treatment);
      if (specialist && c.hygienistId && c.id !== specialist) {
        assert.equal(r, null);
        assert.ok(!cards.cardTreatments(c).some(([id]) => id === treatment));
        continue;
      }
      assert.equal(r.requested_clinic_id, null);
      assert.equal(r.requested_hygienist_id, specialist ?? c.hygienistId);
      assert.equal(r.hygiene_treatment_id, treatment);
      assert.equal(r.nfc_card_id, c.id);
      if (!c.hygienistId) for (const person of cards.HYGIENISTS) {
        const selected = cards.resolveNfcBooking(c.id, person.id, treatment);
        if (specialist && person.id !== specialist) assert.equal(selected, null);
        else {
          assert.equal(selected.requested_hygienist_id, person.id);
          assert.equal(selected.requested_clinic_id, null);
        }
      }
    }
  }
  for (const args of [
    ["ujvari-lili", "wierl-eva", "fogfeherites"],
    ["ujvari-lili", null, "implantatum"],
    ["belvaros", "ujvari-lili", "implantatum"],
    ["bad", null, "fogfeherites"],
    ["belvaros", null, "toString"],
    ["belvaros", "bad", "fogfeherites"],
    ["primas-sziget", null, "not-a-treatment"],
    ["primas-sziget", null, ["fogko"]],
  ]) assert.equal(cards.resolveNfcBooking(...args), null);
});
test('personal cards expose the exact practitioner menus and canonical localized laser names', () => {
  const { laserBookingLabels } = load('lib/laserBooking.ts');
  for (const [id, exclusive] of [['ujvari-lili', []], ['wierl-eva', laserIds], ['berber-waller-oxana', oxanaIds]]) {
    const menu = cards.cardTreatments(cards.getNfcCard(id));
    assert.deepEqual(Array.from(menu, ([treatmentId]) => treatmentId).sort(), [...coreIds, ...exclusive].sort());
    for (const [treatmentId, names] of menu) if (laserIds.includes(treatmentId)) {
      for (const locale of ['hu', 'en', 'sk', 'de']) assert.equal(names[locale], laserBookingLabels(locale)[treatmentId]);
    }
  }
  for (const id of ['fogko', 'fogszabalyozas', null, [], '__proto__']) assert.equal(cards.specialistForTreatment(id), null);
});

function booking({ existing = null, mailOk = true, deny = false } = {}) {
  const inserts = [],
    emails = [],
    queries = [];
  let current = existing;
  const db = {
    from: (table) => {
      queries.push(table);
      const q = {
        insert: (row) => {
          inserts.push(row);
          current = { ...row, id: 123 };
          return q;
        },
        select: () => q,
        eq: () => q,
        single: async () =>
          existing ? { error: { code: "23505" } } : { data: { id: 123 } },
        maybeSingle: async () => ({ data: existing }),
        update: () => ({ eq: async () => ({ error: null }) }),
      };
      return q;
    },
  };
  const security = {
    rejectUntrustedMutation: () =>
      deny ? Response.json({}, { status: 403 }) : null,
    enforceRateLimit: async () => null,
    claimIdempotency: () => true,
    getIdempotencyKey: () => "nfc-test",
    completeIdempotency: () => {},
    releaseIdempotency: () => {},
    cleanText: (v, n) => (typeof v === "string" ? v.slice(0, n) : ""),
    normalizeLocale: (v) => (["hu", "en", "sk", "de"].includes(v) ? v : "hu"),
    normalizeEmail: (v) => v,
    isValidEmail: (v) =>
      typeof v === "string" && v.endsWith("@example.invalid"),
    isValidPhone: () => true,
    noStoreJson: (v, i) => Response.json(v, i),
  };
  const api = load("app/api/book-appointment/route.ts", {
    "@/lib/cancellationPolicy.mjs": policy,
    "@supabase/supabase-js": { createClient: () => db },
    "@/lib/nfcCards": cards,
    "@/lib/nfcCopy": copy,
    "@/lib/appointmentClinics": clinics,
    "@/lib/analyticsServer": { captureAnalyticsSession: async () => null },
    "@/lib/bookingAvailability": {
      isBudapestBookingAvailable: () => false,
      isBudapestCity: (v) => v === "Budapest",
    },
    "@/lib/addToAudience": {
      sendTransactionalEmail: async (p) => {
        emails.push(p);
        return { ok: mailOk };
      },
    },
    "@/lib/marketingSubscribers": {
      upsertMarketingSubscriber: () => {
        throw Error("unexpected marketing");
      },
    },
    "@/lib/names": { getPreferredGreetingName: (n) => n },
    "@/lib/marketingTokens": {
      createAppointmentConsentToken: () => "fixture-token",
    },
    "@/lib/serverSecurity": security,
  });
  const run = async (overrides = {}) =>
    api.POST(
      new Request("https://www.crowndental.hu/api/book-appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Fixture <script>",
          phone: "+36123456789",
          email: "fixture@example.invalid",
          city: "Esztergom",
          treatment: "Fake client label",
          locale: "hu",
          nfcCardId: "berber-waller-oxana",
          requestedHygienistId: "berber-waller-oxana",
          hygieneTreatmentId: "fogfeherites",
          privacyAcknowledged: true,
          cancellationPolicyVersion: policy.CANCELLATION_POLICY_VERSION,
          ...overrides,
        }),
      }),
    );
  return {
    run,
    inserts,
    emails,
    queries,
    get stored() {
      return current;
    },
  };
}
test("imaging requests store the clinic and canonical localized label, independently of client location and hygiene fields", async () => {
  const { diagnosticBookingLabels } = load("lib/diagnosticBooking.ts");
  for (const [locale, labels] of Object.entries(diagnosticBookingLabels)) {
    for (const [treatmentId, label] of Object.entries(labels)) {
      const e = booking();
      const response = await e.run({ nfcCardId: undefined, treatmentId, locale, city: "Budapest", requestedClinicId: "primas-sziget" });
      assert.equal(response.status, 200);
      const [saved] = e.inserts;
      assert.equal(saved.treatment, label);
      assert.equal(saved.city, "Esztergom");
      assert.equal(saved.requested_clinic_id, "belvaros");
      assert.equal(saved.hygiene_treatment_id, undefined);
      assert.equal(saved.requested_hygienist_id, undefined);
      assert.match(e.emails[0].html, /Petőfi Sándor utca 11/);
      assert.doesNotMatch(e.emails[0].html, /tel:\+36706042500/);
    }
  }
  const old = booking();
  assert.equal((await old.run({ nfcCardId: undefined, treatment: "Panoramic X-ray", locale: "en" })).status, 200);
  assert.equal(old.inserts[0].requested_clinic_id, "belvaros");
  const regular = booking();
  assert.equal((await regular.run({ nfcCardId: undefined, treatmentId: "egyeb", treatment: "Egyéb: CBCT után" })).status, 200);
  assert.equal(regular.inserts[0].requested_clinic_id, undefined);
});

test("booking stores canonical source/professional/clinic separately without analytics consent in all locales", async () => {
  for (const locale of ["hu", "en", "sk", "de"]) {
    const e = booking();
    const r = await e.run({
      locale,
      city: "Budapest",
      requestedClinicId: "belvaros",
    });
    assert.equal(r.status, 200);
    assert.equal(e.inserts.length, 1);
    const saved = e.inserts[0];
    assert.equal(saved.nfc_card_id, "berber-waller-oxana");
    assert.equal(saved.requested_hygienist_id, "berber-waller-oxana");
    assert.equal(saved.requested_clinic_id, null);
    assert.equal(
      saved.treatment,
      cards.HYGIENE_TREATMENTS.fogfeherites[locale],
    );
    assert.equal(saved.analytics_session_id, null);
    assert.equal(saved.city, "Esztergom");
    const html = e.emails[0].html;
    assert.ok(html.includes("Berber-Waller Oxána"));
    assert.ok(html.includes("> Esztergom</p>"));
    assert.ok(!html.includes("Helischer"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.indexOf("+36706042500") < html.indexOf("+36305892468"));
  }
});
test("all new cards leave the appointment site to reception and old receipt retries retain historical context", async () => {
  const legacy = booking({ existing: {
    id: 123, name: "Fixture", email: "fixture@example.invalid", phone: "+36123456789", city: "Esztergom",
    treatment: "Fogfehérítés", nfc_card_id: "ujvari-lili", requested_hygienist_id: "ujvari-lili", requested_clinic_id: "belvaros",
  } });
  assert.equal((await legacy.run()).status, 200);
  assert.match(legacy.emails[0].html, /Helyszín:<\/strong> Esztergom<\/p>/);
  assert.ok(!legacy.emails[0].html.includes("Petőfi Sándor utca"));
  for (const card of cards.NFC_CARDS) {
    const record = { nfc_card_id: card.id, requested_hygienist_id: card.hygienistId, requested_clinic_id: card.clinicId };
    assert.equal(cards.getRequestedBookingClinic(record)?.id ?? null, card.hygienistId ? null : card.clinicId);
    if (card.hygienistId) assert.equal(cards.nfcBookingLabel(record), "Választott kolléga: " + card.name);
    else {
      const e = booking();
      assert.equal((await e.run({ nfcCardId: card.id, requestedHygienistId: null })).status, 200);
      assert.equal(e.stored.requested_clinic_id, null);
      assert.equal(cards.nfcBookingLabel(e.stored), "Kártya: " + card.name);
      assert.match(e.emails[0].html, /Helyszín:<\/strong> Esztergom<\/p>/);
      assert.doesNotMatch(e.emails[0].html, /Helischer|Petőfi Sándor/);
    }
  }
});
test("forged card/provider, invalid treatment and missing privacy acknowledgement are rejected before DB", async () => {
  for (const override of [
    { nfcCardId: "invalid" },
    { requestedHygienistId: "ujvari-lili" },
    { hygieneTreatmentId: "implant" },
    { privacyAcknowledged: false },
  ]) {
    const e = booking();
    assert.equal((await e.run(override)).status, 400);
    assert.equal(e.queries.length, 0);
    assert.equal(e.emails.length, 0);
  }
  const e = booking({ deny: true });
  assert.equal((await e.run()).status, 403);
  assert.equal(e.queries.length, 0);
});
test("ordinary bookings remain unchanged and failed receipt delivery never loses the saved NFC request", async () => {
  const normal = booking();
  assert.equal((await normal.run({ nfcCardId: undefined })).status, 200);
  assert.equal(normal.inserts[0].nfc_card_id, undefined);
  assert.equal(normal.inserts[0].treatment, "Fake client label");
  const first = booking({ mailOk: false });
  const data = await (await first.run()).json();
  assert.equal(data.success, true);
  assert.equal(data.emailSent, false);
  const retry = booking({ existing: first.stored });
  const result = await (await retry.run()).json();
  assert.equal(result.success, true);
  assert.equal(retry.emails.length, 1);
  assert.ok(retry.emails[0].html.includes("Berber-Waller Oxána"));
});
test("NFC report requires admin MFA/origin and validates dates before its service-only RPC", async () => {
  const dates = load("lib/analyticsDates.ts");
  let calls = 0;
  for (const denied of ["origin", "auth", "none"]) {
    const route = load("app/api/admin/nfc/route.ts", {
      "@/lib/staffAuth": {
        requireStaffOrigin: () =>
          denied === "origin" ? Response.json({}, { status: 403 }) : null,
        authorizeStaff: async (_, role) => {
          assert.equal(role, "admin");
          return denied === "auth"
            ? { error: Response.json({}, { status: 403 }) }
            : { error: null };
        },
        staffServiceClient: () => ({
          rpc: async (name, args) => {
            calls++;
            assert.equal(name, "admin_nfc_report");
            assert.equal(args.p_from, "2020-01-01");
            return { data: { cards: [] } };
          },
        }),
      },
      "@/lib/serverSecurity": { noStoreJson: (v, i) => Response.json(v, i) },
      "@/lib/analyticsDates": dates,
    });
    const response = await route.POST(
      new Request("https://admin.crowndental.hu/api/admin/nfc", {
        method: "POST",
        body: JSON.stringify({ from: "2020-01-01", to: "2020-01-01" }),
      }),
    );
    assert.equal(response.status, denied === "none" ? 200 : 403);
    if (denied === "none") {
      assert.equal(
        (
          await route.POST(
            new Request("https://admin.crowndental.hu/api/admin/nfc", {
              method: "POST",
              body: JSON.stringify({ from: "2020-02-31", to: "2099-01-01" }),
            }),
          )
        ).status,
        400,
      );
    }
  }
  assert.equal(calls, 1);
});
test("card routes are allowlisted in analytics while patient paths are discarded", () => {
  const analytics = load("lib/siteAnalytics.ts"),
    validation = load("lib/analyticsValidation.ts");
  for (const c of cards.NFC_CARDS) {
    assert.equal(
      analytics.measurementPage("/de/kartya/" + c.id),
      "kartya/" + c.id,
    );
    assert.ok(validation.PUBLIC_PAGES.has("kartya/" + c.id));
  }
  assert.equal(analytics.measurementPage("/kartya/private-patient"), "other");
  assert.equal(
    analytics.measurementPage("/kartya/ujvari-lili?email=private"),
    "kartya/ujvari-lili",
  );
});

test("persistent booking buttons keep every localized NFC card in its own form", () => {
  for (const locale of ["", "/hu", "/en", "/sk", "/de"])
    for (const card of cards.NFC_CARDS)
      assert.equal(
        cards.isNfcCardPath(locale + "/kartya/" + card.id + "/"),
        true,
      );
  for (const path of [
    "/kartya/unknown",
    "/kartya/ujvari-lili/extra",
    "/idopont",
    "/kartya",
  ])
    assert.equal(cards.isNfcCardPath(path), false);
});

test("online requests default to Esztergom and leave clinic assignment to reception", async () => {
  for (const preference of [undefined, ...clinics.APPOINTMENT_CLINICS.map(clinic => clinic.id)]) {
    const normal = booking();
    const body = { nfcCardId: undefined, city: undefined, requestedClinicId: preference, treatment: "Fogszabályozás konzultáció" };
    assert.equal((await normal.run(body)).status, 200);
    assert.equal(normal.stored.city, "Esztergom");
    assert.equal(normal.stored.requested_clinic_id, undefined);
    assert.equal(normal.stored.confirmed_clinic_id, undefined);
    assert.equal(normal.stored.nfc_card_id, undefined);
    assert.match(normal.emails[0].html, /Helyszín:<\/strong> Esztergom</);

    const retry = booking({ existing: normal.stored });
    assert.equal((await retry.run(body)).status, 200);
    assert.match(retry.emails[0].html, /Helyszín:<\/strong> Esztergom</);
  }
  for (const city of ["Budapest", "Unknown"]) {
    const invalid = booking();
    assert.equal((await invalid.run({ nfcCardId: undefined, city })).status, 400);
    assert.equal(invalid.inserts.length, 0);
  }
});

test("general and personal iTOP requests go to Oxána without preassigning a clinic", async () => {
  for (const visit of ["itop", "itop-kontroll"]) {
    for (const nfcCardId of [undefined, "berber-waller-oxana", "belvaros", "primas-sziget"]) {
      const e = booking();
      const result = await e.run({ nfcCardId, hygieneTreatmentId: visit, treatmentId: visit, requestedClinicId: "belvaros", locale: "sk" });
      assert.equal(result.status, 200);
      assert.equal(e.stored.hygiene_treatment_id, visit);
      assert.equal(e.stored.requested_hygienist_id, "berber-waller-oxana");
      assert.equal(e.stored.requested_clinic_id ?? null, null);
      assert.equal(e.stored.nfc_card_id ?? null, nfcCardId ?? null);
      assert.equal(e.stored.treatment, cards.HYGIENE_TREATMENTS[visit].sk);
      assert.match(e.emails[0].html, /Berber-Waller Oxána/);
    }
  }
});

test('every laser option, duration and price is assigned to Éva in all locales and all eligible request flows', async () => {
  const laser = load('lib/laserBooking.ts');
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const e = booking();
    for (const treatmentId of laserIds) {
      const options = laser.laserBookingOptions(locale, treatmentId);
      assert.ok(options.length);
      for (const laserArea of [undefined, ...options.map(row => row.id)]) {
        const expected = laser.laserRequestLabel(locale, treatmentId, laserArea);
        for (const [nfcCardId, legacy] of [[undefined], ['belvaros'], ['primas-sziget'], ['wierl-eva'], ['wierl-eva', true]]) {
          const request = {
            locale, laserArea, nfcCardId, treatmentId: legacy ? undefined : treatmentId,
            hygieneTreatmentId: legacy ? treatmentId : undefined, requestedHygienistId: undefined,
            treatment: 'CBCT (3D) felvétel', city: 'Budapest', requestedClinicId: 'primas-sziget',
          };
          assert.equal((await e.run(request)).status, 200);
          assert.equal(e.stored.city, 'Esztergom');
          assert.equal(e.stored.nfc_card_id, nfcCardId);
          assert.equal(e.stored.requested_clinic_id, null);
          assert.equal(e.stored.requested_hygienist_id, 'wierl-eva');
          assert.equal(e.stored.hygiene_treatment_id, treatmentId);
          assert.equal(e.stored.treatment, expected);
          const mail = e.emails.at(-1).html;
          assert.ok(mail.includes(expected));
          assert.match(mail, /Wierl Éva/);
          assert.doesNotMatch(mail, /Berber-Waller Oxána|Ujvári Lili|Helischer|Petőfi Sándor/);
          if (treatmentId === 'afta') {
            assert.match(e.stored.treatment, /8[\s.,]*000 (Ft|HUF)/);
            assert.match(e.stored.treatment, /10 (perc|min|Min\.)/);
            assert.doesNotMatch(mail, /10[\s.,]*000 (Ft|HUF)/);
          }
        }
      }
    }
  }
});

test('both Air and premium biofilm as well as both iTOP visits assign Oxána with no clinic selected', async () => {
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const e = booking();
    for (const id of oxanaIds) {
      for (const [nfcCardId, legacy] of [[undefined], ['primas-sziget'], ['belvaros'], ['berber-waller-oxana', true], ['primas-sziget', true]]) {
        const result = await e.run({ nfcCardId, locale, treatmentId: legacy ? undefined : id,
          hygieneTreatmentId: legacy ? id : undefined, requestedHygienistId: null, requestedClinicId: 'belvaros' });
        assert.equal(result.status, 200);
        assert.equal(e.stored.nfc_card_id, nfcCardId);
        assert.equal(e.stored.hygiene_treatment_id, id);
        assert.equal(e.stored.requested_hygienist_id, 'berber-waller-oxana');
        assert.equal(e.stored.requested_clinic_id, null);
        assert.equal(e.stored.treatment, cards.HYGIENE_TREATMENTS[id][locale]);
        assert.match(e.emails.at(-1).html, /Berber-Waller Oxána/);
        assert.doesNotMatch(e.emails.at(-1).html, /Wierl Éva|Ujvári Lili|Helischer|Petőfi Sándor/);
      }
    }
  }
});

test('wrong specialist or personal-card mismatch fails before database or email, including old forms', async () => {
  const e = booking();
  for (const id of [...laserIds, ...oxanaIds]) {
    const wrongPeople = cards.HYGIENISTS.filter(person => person.id !== expectedSpecialist(id));
    for (const person of wrongPeople) {
      for (const nfcCardId of [undefined, 'belvaros', 'primas-sziget', person.id]) {
        for (const legacy of [true, false]) {
          const result = await e.run({ nfcCardId, treatmentId: legacy ? undefined : id,
            hygieneTreatmentId: legacy ? id : undefined, requestedHygienistId: nfcCardId === person.id ? null : person.id });
          assert.equal(result.status, 400, JSON.stringify({ nfcCardId, id, legacy, person }));
        }
      }
    }
  }
  assert.equal(e.queries.length, 0);
  assert.equal(e.emails.length, 0);
});

test('legacy label-only requests keep the exact specialty and area without matching part of a free-text note', async () => {
  const laser = load('lib/laserBooking.ts');
  const e = booking();
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const base = { nfcCardId: undefined, hygieneTreatmentId: undefined, requestedHygienistId: undefined, locale };
    for (const id of [...laserIds, ...oxanaIds]) {
      const labels = [cards.HYGIENE_TREATMENTS[id][locale]];
      if (laserIds.includes(id)) labels.push(...laser.laserBookingOptions(locale, id).map(row => row.label));
      for (const treatment of labels) {
        assert.equal((await e.run({ ...base, treatment })).status, 200);
        assert.equal(e.stored.requested_hygienist_id, expectedSpecialist(id));
        assert.equal(e.stored.hygiene_treatment_id, id);
        assert.equal(e.stored.requested_clinic_id, null);
        assert.equal(e.stored.treatment, id === 'afta' ? laser.laserRequestLabel(locale, id) : treatment);
      }
    }
    const note = 'Other: ' + cards.HYGIENE_TREATMENTS['air-polishing'][locale];
    assert.equal((await e.run({ ...base, treatment: note })).status, 200);
    assert.equal(e.stored.requested_hygienist_id, undefined);
    assert.equal(e.stored.hygiene_treatment_id, undefined);
  }
});

test('rejects add-ons and forged laser areas before saving or sending a receipt', async () => {
  for (const [treatmentId, laserArea] of [['afta', 'teljes'], ['lagylezer', 'rovid'], ['apdt', 'afta'], ['apdt', 'toString'], ['apdt', ['kvadrans']]]) {
    const e = booking();
    for (const nfcCardId of [undefined, 'belvaros', 'primas-sziget', 'wierl-eva']) {
      assert.equal((await e.run({ nfcCardId, treatmentId, laserArea, hygieneTreatmentId: undefined, requestedHygienistId: 'wierl-eva' })).status, 400);
    }
    assert.equal(e.inserts.length, 0);
    assert.equal(e.emails.length, 0);
  }
});

test('both clinic cards accept the complete appointment catalogue in all four languages without assigning the source clinic', async () => {
  const { bookingTreatmentIds } = load('lib/bookingTreatmentIds.ts');
  const { bookingLabels } = load('lib/bookingLabels.ts');
  const { isLaserTreatmentId, laserRequestLabel } = load('lib/laserBooking.ts');
  const { isDiagnosticTreatmentId } = load('lib/diagnosticBooking.ts');
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const labels = bookingLabels(locale, JSON.parse(read('messages/' + locale + '.json')).booking.treatments);
    for (const nfcCardId of ['belvaros', 'primas-sziget']) {
      const e = booking();
      for (const treatmentId of [...bookingTreatmentIds, 'fogekszer', 'konzultacio']) {
        const response = await e.run({
          locale, nfcCardId, treatmentId, requestedHygienistId: null, hygieneTreatmentId: undefined,
          requestedClinicId: nfcCardId, treatment: 'CBCT (3D) felvétel', city: 'Budapest',
        });
        assert.equal(response.status, 200, [nfcCardId, treatmentId, locale].join(' / '));
        assert.equal(e.stored.city, 'Esztergom');
        assert.equal(e.stored.nfc_card_id, nfcCardId);
        assert.equal(e.stored.requested_clinic_id, null);
        assert.equal(e.stored.hygiene_treatment_id, cards.hygieneTreatmentId(treatmentId));
        assert.equal(e.stored.requested_hygienist_id, expectedSpecialist(treatmentId));
        assert.equal(e.stored.treatment, isLaserTreatmentId(treatmentId)
          ? laserRequestLabel(locale, treatmentId)
          : labels[treatmentId] ?? cards.HYGIENE_TREATMENTS[treatmentId][locale]);
        const receipt = e.emails.at(-1).html;
        assert.doesNotMatch(receipt, /Helischer/);
        if (isDiagnosticTreatmentId(treatmentId)) assert.match(receipt, /Petőfi Sándor utca 11/);
        else assert.doesNotMatch(receipt, /Petőfi Sándor/);
      }
    }
  }
});

test('each hygienist can be selected on either clinic card or the standard form, including scaling under the main booking ID', async () => {
  for (const nfcCardId of [undefined, 'belvaros', 'primas-sziget']) {
    for (const person of cards.HYGIENISTS) {
      const e = booking();
      for (const treatmentId of ['fogko', 'fogfeherites']) {
        const r = await e.run({ nfcCardId, treatmentId, requestedHygienistId: person.id, hygieneTreatmentId: undefined,
          treatment: 'CBCT (3D) felvétel', requestedClinicId: 'primas-sziget' });
        assert.equal(r.status, 200);
        assert.equal(e.stored.nfc_card_id, nfcCardId);
        assert.equal(e.stored.requested_hygienist_id, person.id);
        assert.equal(e.stored.hygiene_treatment_id, treatmentId === 'fogko' ? 'fogkoleszedes' : treatmentId);
        assert.equal(e.stored.treatment, JSON.parse(read('messages/hu.json')).booking.treatments[treatmentId]);
        assert.equal(e.stored.requested_clinic_id, null);
        assert.ok(e.emails.at(-1).html.includes(person.name));
        assert.doesNotMatch(e.emails.at(-1).html, /Helischer|Petőfi Sándor/);
      }
    }
  }
});

test('clinic notes and laser selections are limited to the relevant treatment and escaped in mail', async () => {
  const e = booking();
  const base = { nfcCardId: 'primas-sziget', requestedHygienistId: null, hygieneTreatmentId: undefined };
  assert.equal((await e.run({ ...base, treatmentId: 'egyeb', otherNote: '<test>' + 'x'.repeat(320) })).status, 200);
  assert.equal(e.stored.treatment.length, 280);
  assert.match(e.stored.treatment, /^Egyéb \/ Nem tudom pontosan: <test>/);
  assert.match(e.emails.at(-1).html, /&lt;test&gt;/);
  assert.equal((await e.run({ ...base, treatmentId: 'apdt', laserArea: 'kvadrans', otherNote: '<test>' })).status, 200);
  assert.equal(e.stored.treatment, load('lib/laserBooking.ts').laserRequestLabel('hu', 'apdt', 'kvadrans'));
  assert.doesNotMatch(e.emails.at(-1).html, /&lt;test&gt;/);
});

test('incompatible, unknown and conflicting card selections are rejected before writes or emails', async () => {
  const e = booking();
  for (const overrides of [
    { treatmentId: 'itop', requestedHygienistId: 'wierl-eva' },
    { treatmentId: 'fogtomes', requestedHygienistId: 'wierl-eva' },
    { treatmentId: 'apdt', laserArea: 'afta' },
    { treatmentId: 'afta', laserArea: 'rovid' },
    { treatmentId: 'fogtomes', hygieneTreatmentId: 'fogfeherites' },
    { treatmentId: 'fogko', hygieneTreatmentId: 'fogekszer' },
    { hygieneTreatmentId: 'szajsebeszet' },
    { treatmentId: 'implantatum', nfcCardId: 'ujvari-lili' },
    { treatmentId: 'toString' },
    { treatmentId: '__proto__' },
    { treatmentId: 'fogko', nfcCardId: undefined, requestedHygienistId: 'missing' },
    { treatmentId: 'itop', nfcCardId: undefined, requestedHygienistId: 'ujvari-lili' },
  ]) {
    const result = await e.run({ nfcCardId: 'belvaros', requestedHygienistId: null, hygieneTreatmentId: undefined, ...overrides });
    assert.equal(result.status, 400, JSON.stringify(overrides));
  }
  assert.equal(e.queries.length, 0);
  assert.equal(e.emails.length, 0);
});
