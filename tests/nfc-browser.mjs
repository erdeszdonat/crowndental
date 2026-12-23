// Local production build only. Capture synthetic POSTs in the browser, never in the app.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { CANCELLATION_POLICY_VERSION } from '../lib/cancellationPolicy.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const origin = new URL(process.argv[2] || 'http://127.0.0.1:3233').origin;
assert.ok(['localhost', '127.0.0.1'].includes(new URL(origin).hostname));
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL, headless: true });
const people = ['ujvari-lili', 'berber-waller-oxana', 'wierl-eva'];
const names = { 'ujvari-lili': 'Ujvári Lili', 'berber-waller-oxana': 'Berber-Waller Oxána', 'wierl-eva': 'Wierl Éva' };
const oxana = 'berber-waller-oxana', eva = 'wierl-eva';
const specialistTreatments = {
  'air-polishing': oxana, 'premium-biofilm-terapia': oxana, itop: oxana, 'itop-kontroll': oxana,
  afta: eva, lagylezer: eva, apdt: eva,
};
const basic = ['fogko', 'fogfeherites', 'fogekszer', 'konzultacio'];
const areas = {
  lagylezer: ['afta', 'herpesz', 'nyalkahartya', 'fogsor', 'fogszabalyozo', 'inygyulladas', 'fogagy', 'foghuzas',
    'bolcsessegfog', 'implantacio', 'csontpotlas', 'mutet-utan'],
  apdt: ['1-3-fog', 'kvadrans', 'allcsont', 'teljes'],
};
const treatmentValues = select => select.locator('option').evaluateAll(options => options.map(o => o.value));
const noClinic = async panel => {
  assert.equal(await panel.locator('[name*="clinic" i], [id$="-clinic" i]').count(), 0);
  assert.doesNotMatch(await panel.innerText(), /Petőfi Sándor|Helischer József|Prímás|Belváros/iu);
};
const profile = { name: 'Example Test', phone: '+36000000000', email: 'nfc@example.invalid' };
const posted = [], errors = [];
try {
  const context = await browser.newContext({
    serviceWorkers: 'block', reducedMotion: 'reduce', viewport: { width: 390, height: 844 },
  });
  await context.addInitScript(() => localStorage.setItem('crown_cookie_consent', JSON.stringify({
    necessary: true, analytics: false, marketing: false, policyVersion: '2026-11-12', decidedAt: new Date().toISOString(),
  })));
  await context.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/api/book-appointment' && req.method() === 'POST') {
      posted.push(req.postDataJSON());
      return route.fulfill({ json: { success: true, emailSent: true } });
    }
    if (url.pathname.startsWith('/api/') || req.method() !== 'GET' || url.searchParams.has('email')) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', err => errors.push(err.message));
  const open = async (path, panel) => {
    const res = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
    assert.equal(res?.status(), 200, path);
    await panel.locator('fieldset:enabled').waitFor();
    await noClinic(panel);
  };
  const submit = async (panel, locale, card, treatmentId, person) => {
    const before = posted.length;
    for (const [k,v] of Object.entries(profile)) await panel.locator('input[name=' + k + ']').fill(v);
    if (card) await panel.locator('[name=privacy]').check();
    await panel.locator('button[type=submit]').click();
    if (card) {
      await panel.locator('[role=status]').waitFor();
      await noClinic(panel);
    } else await page.waitForURL(origin + (locale === 'hu' ? '' : '/' + locale) + '/idopont/sikeres');
    assert.equal(posted.length, before + 1);
    const body = posted.at(-1);
    assert.equal(body.cancellationPolicyVersion, CANCELLATION_POLICY_VERSION);
    assert.equal(body.nfcCardId, card);
    assert.equal(body.treatmentId ?? body.hygieneTreatmentId, treatmentId);
    assert.equal(body.requestedHygienistId ?? null, person);
    assert.equal(body.requestedClinicId, undefined);
    assert.equal(body.city, 'Esztergom');
    assert.equal(body.locale, locale);
    assert.ok(body.treatment);
    if (card) assert.equal(body.privacyAcknowledged, true);
    return body;
  };
  const normal = page.locator('.crown-booking-panel'), form = page.locator('#konzultacio');
  const normalTreatment = normal.locator('#booking-treatment'), treatment = form.locator('#nfc-treatment');
  const selectPerson = form.locator('#nfc-person');
  const assigned = async (panel, person) => {
    assert.equal(await panel.locator('#booking-person, #nfc-person').count(), 0);
    const text = await panel.innerText();
    assert.ok(text.includes(names[person]), 'Missing assigned specialist ' + person);
    for (const other of people.filter(id => id !== person)) assert.ok(!text.includes(names[other]), 'Stale specialist ' + other);
    await noClinic(panel);
  };
  const laserChoices = async (panel, id) => {
    const field = panel.locator('#booking-laser-area, #nfc-laser-area');
    if (id === 'afta') {
      assert.equal(await field.count(), 0);
      return;
    }
    assert.deepEqual(await treatmentValues(field), ['', ...areas[id]]);
    assert.equal(await field.inputValue(), '');
    for (const area of areas[id].filter(value => value !== 'afta')) {
      await field.selectOption(area);
      assert.equal(await field.inputValue(), area);
      await assigned(panel, eva);
    }
  };
  const checkShortcuts = async values => {
    const links = await page.locator('a[data-nfc-treatment]').all();
    assert.ok(links.length);
    for (const link of links) {
      const id = await link.getAttribute('data-nfc-treatment');
      assert.ok(values.includes(id), 'Unknown shortcut ' + id);
      await link.click();
      assert.equal(await treatment.inputValue(), id);
      assert.equal(new URL(page.url()).hash, '#konzultacio');
    }
  };
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const prefix = locale === 'hu' ? '' : '/' + locale;
    await open(prefix + '/idopont?kezeles=fogko', normal);
    const expected = (await treatmentValues(normalTreatment)).sort();
    for (const id of basic) assert.ok(expected.includes(id));
    assert.ok(expected.length > 30);
    const personField = normal.locator('#booking-person');
    const upgrade = normal.locator('input[aria-describedby~="booking-upgrade-price"]');
    assert.deepEqual(await treatmentValues(personField), ['', ...people]);
    await personField.selectOption('ujvari-lili');
    await normalTreatment.selectOption('implantatum');
    assert.equal(await personField.count(), 0);
    for (const [id, specialist] of Object.entries(specialistTreatments)) {
      await normalTreatment.selectOption(id);
      await assigned(normal, specialist);
    }
    await normalTreatment.selectOption('fogko');
    assert.equal(await personField.inputValue(), '');
    await personField.selectOption(oxana);
    assert.equal(await normal.locator('#booking-upgrade-person').count(), 0);
    await personField.selectOption(eva);
    assert.match(await normal.locator('#booking-upgrade-person').innerText(), /Berber-Waller Oxána/);
    await upgrade.check();
    assert.equal(await normal.locator('#booking-upgrade-person').count(), 0);
    await assigned(normal, oxana);
    await upgrade.uncheck();
    assert.equal(await personField.inputValue(), '');
    await personField.selectOption('ujvari-lili');
    await upgrade.check();
    await normal.locator('button[type=submit]').click();
    await normal.locator('#booking-name').waitFor();
    await assigned(normal, oxana);
    await submit(normal, locale, undefined, 'air-polishing', oxana);
    await open(prefix + '/idopont?kezeles=air-polishing', normal);
    await upgrade.check();
    await assigned(normal, oxana);
    await normal.locator('button[type=submit]').click();
    await normal.locator('#booking-name').waitFor();
    await assigned(normal, oxana);
    await submit(normal, locale, undefined, 'premium-biofilm-terapia', oxana);
    for (const id of basic) {
      await open(prefix + '/idopont', normal);
      await normalTreatment.selectOption(id);
      assert.deepEqual(await treatmentValues(personField), ['', ...people]);
      await personField.selectOption('ujvari-lili');
      await normal.locator('button[type=submit]').click();
      await normal.locator('#booking-name').waitFor();
      await submit(normal, locale, undefined, id, 'ujvari-lili');
    }
    for (const laser of ['afta', 'lagylezer', 'apdt']) {
      await open(prefix + '/idopont?kezeles=' + laser, normal);
      await assigned(normal, eva);
      await laserChoices(normal, laser);
      const data = await submit(normal, locale, undefined, laser, eva);
      assert.equal(data.laserArea, laser === 'afta' ? laser : areas[laser].at(-1));
    }
    for (const card of ['belvaros', 'primas-sziget']) {
      const path = prefix + '/kartya/' + card;
      await open(path, form);
      const values = await treatmentValues(treatment);
      assert.deepEqual([...values].sort(), expected);
      assert.equal(new Set(values).size, expected.length);
      assert.equal(await treatment.locator('option').evaluateAll(opts => opts.some(o => !o.text.trim())), false);
      assert.equal(await selectPerson.count(), 0);
      await checkShortcuts(values);
      for (const id of basic) {
        await treatment.selectOption(id);
        assert.deepEqual(await treatmentValues(selectPerson), ['', ...people]);
      }
      await selectPerson.selectOption('ujvari-lili');
      for (const [id, specialist] of Object.entries(specialistTreatments)) {
        await treatment.selectOption(id);
        await assigned(form, specialist);
      }
      await treatment.selectOption('implantatum');
      assert.equal(await selectPerson.count(), 0);
      assert.doesNotMatch(await form.innerText(), /Berber-Waller Oxána/);
      await treatment.selectOption('fogko');
      assert.equal(await selectPerson.inputValue(), '');
      const chosen = card === 'belvaros' ? 'berber-waller-oxana' : 'ujvari-lili';
      await selectPerson.selectOption(chosen);
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        assert.ok(await form.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().right <= innerWidth + 1), locale + ' ' + card + ' overflow at ' + width);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await submit(form, locale, card, 'fogko', chosen);
      await open(path, form);
      await treatment.selectOption('fogfeherites');
      await selectPerson.selectOption('wierl-eva');
      await treatment.selectOption('implantatum');
      await submit(form, locale, card, 'implantatum', null);
      for (const id of card === 'belvaros' ? ['air-polishing', 'lagylezer'] : ['premium-biofilm-terapia', 'apdt']) {
        await open(path, form);
        await treatment.selectOption('fogko');
        await selectPerson.selectOption('ujvari-lili');
        await treatment.selectOption(id);
        await assigned(form, specialistTreatments[id]);
        if (areas[id]) await laserChoices(form, id);
        const data = await submit(form, locale, card, id, specialistTreatments[id]);
        assert.equal(data.laserArea, areas[id]?.at(-1));
      }
    }
    for (const person of people) {
      await open(prefix + '/kartya/' + person, form);
      assert.equal(await selectPerson.count(), 0);
      const visits = await treatmentValues(treatment);
      await checkShortcuts(visits);
      const own = Object.keys(specialistTreatments).filter(id => specialistTreatments[id] === person);
      assert.deepEqual([...visits].sort(), ['', ...basic.map(id => id === 'fogko' ? 'fogkoleszedes' : id), ...own].sort());
      const visit = person === oxana ? 'itop' : person === eva ? 'lagylezer' : 'fogkoleszedes';
      await treatment.selectOption(visit);
      await assigned(form, person);
      if (person === eva) {
        await laserChoices(form, 'lagylezer');
        await treatment.selectOption('apdt');
        await laserChoices(form, 'apdt');
        await treatment.selectOption('lagylezer');
        await form.locator('#nfc-laser-area').selectOption('afta');
        await assigned(form, eva);
        assert.equal(await treatment.inputValue(), 'afta');
        const data = await submit(form, locale, person, 'afta', eva);
        assert.equal(data.laserArea, 'afta');
      } else {
        await submit(form, locale, person, visit, person);
      }
    }
    console.log(locale, 'standard booking,', expected.length - 1, 'clinic options, both clinics and three individual cards passed');
  }
  for (const id of ['itop-kontroll', 'apdt', 'egyeb', 'cbct']) {
    await open('/kartya/primas-sziget', form);
    await treatment.selectOption(id);
    if (id === 'egyeb') await form.locator('#nfc-other').fill('Example');
    if (id === 'apdt') await form.locator('#nfc-laser-area').selectOption({ index: 1 });
    const data = await submit(form, 'hu', 'primas-sziget', id, specialistTreatments[id] ?? null);
    if (id === 'egyeb') assert.equal(data.otherNote, 'Example');
    if (id === 'apdt') assert.ok(data.laserArea);
  }
  assert.deepEqual(errors, []);
  console.log(posted.length, 'mocked requests, no network submissions');
} finally {
  await browser.close();
}
