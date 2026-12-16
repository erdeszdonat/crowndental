// Optional local smoke check. Run with Playwright available on NODE_PATH and a local Next server.
// Only requests to the local site using GET are allowed. Never submit valid contact details.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const origin = new URL(process.argv[2] || 'http://127.0.0.1:3005').origin;
assert.ok(['localhost', '127.0.0.1'].includes(new URL(origin).hostname));
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL, headless: true });
const failed = [];
try {
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(() => {
    localStorage.setItem('crown_cookie_consent', JSON.stringify({
      necessary: true, analytics: false, marketing: false, policyVersion: '2026-11-12', decidedAt: new Date().toISOString(),
    }));
  });
  await context.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/book-appointment') failed.push('Unexpected appointment request');
    return url.origin === origin && request.method() === 'GET' ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', error => failed.push(error.message));
  page.setDefaultTimeout(12000);
  const panel = page.locator('.crown-booking-panel');
  const select = panel.locator('#booking-treatment');
  const advance = panel.locator('button[type=submit]');
  const visit = async path => {
    const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, path);
    await panel.locator('fieldset:enabled').waitFor();
  };
  const checkFit = async () => {
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 840 });
      assert.equal(await panel.evaluate(el =>
        el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth + 1),
      true, page.url() + ' at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 840 });
  };
  for (const locale of ['hu', 'sk', 'en', 'de']) {
    const base = (locale === 'hu' ? '' : '/' + locale) + '/idopont';
    await visit(base + '?kezeles=fogszabalyozas');
    const canonical = 'https://www.crowndental.hu' + base;
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), canonical);
    const schema = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts, url) =>
      scripts.map(el => JSON.parse(el.textContent)).find(data => data['@id'] === url + '#webpage'), canonical);
    assert.equal(schema.potentialAction['@type'], 'AskAction');
    assert.equal(schema.potentialAction.target.urlTemplate, canonical);
    assert.equal(schema.potentialAction.inLanguage, locale);
    assert.equal(new Set(schema.about.map(entity => entity['@id'])).size, 2);
    assert.equal(await select.inputValue(), 'fogszabalyozas');
    const label = await select.locator('option:checked').innerText();
    await checkFit();
    await advance.click();
    await panel.locator('#booking-name').waitFor();
    assert.ok((await panel.innerText()).includes(label));
    assert.equal(await panel.locator('input[type=checkbox]').isChecked(), false);
    await advance.click();
    await panel.locator('#booking-email-error').waitFor();
    assert.equal(await panel.locator('[aria-invalid=true]').count(), 3);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'booking-name');
    await checkFit();
    await panel.locator('#booking-name').fill('Example');
    await panel.locator('#booking-phone').fill('123');
    await panel.locator('#booking-email').fill('invalid');
    await advance.click();
    await panel.locator('#booking-phone-error').waitFor();
    assert.equal(await panel.locator('[aria-invalid=true]').count(), 2);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'booking-phone');
    await panel.locator('button[type=button]').first().click();
    await select.selectOption('fogtomes');
    await advance.click();
    assert.equal(await panel.locator('#booking-name').inputValue(), 'Example');
    assert.equal(await panel.locator('#booking-phone').inputValue(), '123');
    assert.equal(await panel.locator('#booking-email').inputValue(), 'invalid');
    await visit(base + '?kezeles=cbct');
    assert.equal(await panel.locator('#booking-name').count(), 1);
    assert.ok((await panel.innerText()).includes('Petőfi Sándor utca 11.'));
    assert.equal(await page.locator('.crown-booking a[data-clinic="primas-sziget"]').count(), 0);
    await checkFit();
    await visit(base + '?kezeles=apdt');
    assert.equal(await panel.locator('#booking-laser-area').count(), 1);
    await checkFit();
    console.log(locale, 'treatment, contact errors, edit, scans and laser checks passed');
  }
  for (const [slug, expected] of [
    ['letort-fog-fogtomes-vagy-korona', 'allapotfelmeres'],
    ['fogszabalyozas-koronaval-vagy-implantatummal', 'fogszabalyozas'],
  ]) {
    await visit('/idopont?cikk=' + slug);
    assert.equal(await select.inputValue(), expected);
    await visit('/idopont?cikk=' + slug + '&kezeles=fogtomes');
    assert.equal(await select.inputValue(), 'fogtomes');
  }
  assert.deepEqual(failed, []);
  console.log('Legacy article and explicit treatment links passed. No appointment requests.');
} finally {
  await browser.close();
}
