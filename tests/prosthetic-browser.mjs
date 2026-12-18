// Optional local browser check. Supply Playwright on NODE_PATH, then a local Next URL.
// GET only, no booking submission, and a synthetic exchange rate for repeatable comparisons.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { articleTranslations } from '../lib/blogRouteData.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const origin = new URL(process.argv[2] || 'http://127.0.0.1:3005').origin;
assert.ok(['localhost', '127.0.0.1'].includes(new URL(origin).hostname));
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL, headless: true });
const errors = [];
let rates = 0;
let offline = false;
try {
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block', viewport: { width: 390, height: 860 } });
  await context.addInitScript(() => localStorage.setItem('crown_cookie_consent', JSON.stringify({
    necessary: true, analytics: false, marketing: false, policyVersion: '2026-11-12', decidedAt: new Date().toISOString(),
  })));
  await context.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/book-appointment') errors.push('Unexpected appointment request');
    if (url.origin !== origin || request.method() !== 'GET' || url.pathname === '/api/book-appointment') return route.abort();
    if (url.pathname === '/api/exchange-rate') {
      rates++;
      if (url.search || request.headers().referer) errors.push('Rate request includes page data');
      return offline ? route.fulfill({ status: 503, json: { error: 'rate_unavailable' } })
        : route.fulfill({ json: { hufPerEur: 400, date: '2026-12-15', source: 'ECB' } });
    }
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  const card = page.locator('#arkalkulator');
  const select = card.locator('select');
  const output = card.locator('[aria-live="polite"]');
  const price = async () => (await output.innerText()).replace(/[.,\s]/g, '');
  const open = async path => {
    const previous = rates;
    const response = await page.goto(origin + path, { waitUntil: 'load' });
    assert.equal(response.status(), 200, path);
    await page.waitForLoadState('networkidle');
    assert.equal(rates, previous, 'Initial page load requested an exchange rate');
  };
  const screenshot = async name => {
    const folder = process.env.CALCULATOR_SCREENSHOTS;
    if (!folder) return;
    const viewport = page.viewportSize();
    await page.setViewportSize({ width: viewport.width, height: 1650 });
    await card.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await card.screenshot({ path: folder + '/' + name + '.png', animations: 'disabled' });
    await page.setViewportSize(viewport);
  };
  const fit = async locale => {
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 860 });
      const overflow = await card.evaluate(element => [element, ...element.querySelectorAll('h2, label, button, strong, p, a, [aria-live]')]
        .filter(el => el.scrollWidth > el.clientWidth + 2 || el.getBoundingClientRect().right > innerWidth + 2)
        .map(el => [el.tagName, el.textContent.slice(0, 60)]));
      assert.deepEqual(overflow, [], page.url() + ' at ' + width + 'px ' + JSON.stringify(overflow));
      if (width === 320 || width === 1280) await screenshot(locale + '-compare-' + width);
    }
    await page.setViewportSize({ width: 390, height: 860 });
  };
  for (const locale of ['hu', 'sk', 'en', 'de']) {
    const base = locale === 'hu' ? '' : '/' + locale;
    const quote = { hu: 'Egyedi ajánlat', en: 'Individual quote', de: 'Individuelles Angebot', sk: 'Individuálna ponuka' }[locale];
    const subtotal = { hu: 'Részösszeg a felépítmények díja nélkül', en: 'Subtotal excluding abutments',
      de: 'Zwischensumme ohne Aufbauten', sk: 'Medzisúčet bez nadstavieb' }[locale];
    const verifyQuote = async () => {
      const row = output.getByText(quote, { exact: true }).locator('..');
      assert.doesNotMatch(await row.innerText(), /Ft|HUF|€|EUR/);
      assert.ok((await output.textContent()).includes(subtotal));
    };
    await open(base + '/kezelesek/fogsor#arkalkulator');
    assert.equal(await card.count(), 1);
    const illustrations = card.locator('img');
    assert.equal(await illustrations.count(), 2);
    await card.scrollIntoViewIfNeeded();
    assert.deepEqual(await illustrations.evaluateAll(images => Promise.all(images.map(async image => {
      await image.decode();
      return [image.getAttribute('src'), image.naturalWidth, Boolean(image.alt)];
    }))), [['/images/prosthetics/denture.webp', 760, true], ['/images/prosthetics/implant-model.webp', 760, true]]);
    assert.equal(await card.locator('a[href$="#kalkulacio"]').getAttribute('href'), base + '/idopont?kezeles=fogsor#kalkulacio');
    assert.equal(await card.locator('a[href$="#fogpotlas"]').getAttribute('href'), base + '/kezelesek#fogpotlas');
    assert.match(await price(), /110000/);
    await screenshot(locale + '-denture-mobile');
    await select.nth(1).selectOption('both');
    assert.match(await price(), /220000/);
    await select.first().selectOption('metal');
    assert.match(await price(), /400000/);
    await select.first().selectOption('reline');
    assert.equal(await select.count(), 1);
    assert.match(await price(), /25000/);
    for (const material of ['unsure', 'retained']) {
      await select.first().selectOption(material);
      assert.equal(await select.count(), material === 'retained' ? 5 : 1);
      assert.doesNotMatch(await price(), /\d/);
    }
    await select.nth(1).selectOption('upper');
    await select.nth(2).selectOption('metal');
    assert.doesNotMatch(await price(), /\d/);
    await select.nth(4).selectOption('2');
    assert.match(await price(), /560000/);
    await select.nth(5).selectOption('multi');
    assert.match(await price(), /560000/);
    await select.nth(1).selectOption('both');
    assert.match(await price(), /760000/);
    await select.nth(6).selectOption('1');
    assert.match(await price(), /760000/);
    await select.nth(2).selectOption('composite');
    assert.match(await price(), /580000/);
    assert.equal(await select.last().inputValue(), '0');
    await select.last().selectOption('3');
    assert.match(await price(), /165000.*745000/);
    await select.nth(4).selectOption('0');
    assert.doesNotMatch(await price(), /\d/);
    await select.nth(4).selectOption('2');
    assert.equal(await select.last().inputValue(), '0');
    assert.match(await price(), /580000/);
    await select.last().selectOption('1');
    assert.match(await price(), /55000.*635000/);
    await verifyQuote();
    await screenshot(locale + '-retained-mobile');
    await card.locator('button[aria-pressed]').nth(1).click();
    assert.equal(await select.last().inputValue(), '0');
    await select.first().selectOption('compare');
    await select.nth(1).selectOption('4');
    assert.match(await price(), /720000/);
    assert.match(await price(), /960000/);
    const euro = card.locator('button:not([aria-pressed])');
    const before = rates;
    offline = true;
    await euro.click();
    await card.locator('[role=status]:not(:empty)').waitFor();
    assert.doesNotMatch(await price(), /€/);
    offline = false;
    await euro.click();
    await card.locator('time[datetime="2026-12-15"]').waitFor();
    assert.match(await price(), /1800€/);
    assert.match(await price(), /2400€/);
    await verifyQuote();
    assert.match(await price(), /720000/);
    await select.last().selectOption('2');
    assert.match(await price(), /110000.*275€.*830000.*1070000/);
    await fit(locale);
    await euro.click();
    assert.doesNotMatch(await price(), /€/);
    await euro.click();
    assert.equal(rates, before + 2);
    await open(base + '/kezelesek/implantatum#arkalkulator');
    assert.equal(await card.locator('a[href$="#kalkulacio"]').getAttribute('href'), base + '/idopont?kezeles=implantatum#kalkulacio');
    assert.equal(await card.locator('a[href$="#szajsebeszet"]').getAttribute('href'), base + '/kezelesek#szajsebeszet');
    assert.match(await price(), /180000/);
    await select.nth(4).selectOption('ceramic');
    assert.match(await price(), /235000/);
    await select.nth(4).selectOption('zirconia');
    assert.match(await price(), /245000/);
    await select.nth(2).selectOption('multi');
    assert.match(await price(), /245000/);
    await select.nth(5).selectOption('2');
    assert.match(await price(), /310000/);
    await verifyQuote();
    await screenshot(locale + '-crowns-mobile');
    await select.nth(2).selectOption('skip');
    assert.equal(await output.getByText(quote, { exact: true }).count(), 0);
    assert.match(await price(), /310000/);
    await select.nth(2).selectOption('standard');
    await select.nth(4).selectOption('none');
    await select.first().selectOption('dio');
    await select.nth(1).selectOption('2');
    assert.match(await price(), /480000/);
    await open(base + '/kezelesek#fogpotlas');
    assert.equal(await page.locator('#fogpotlas a[href$="#arkalkulator"]').getAttribute('href'), base + '/kezelesek/fogsor#arkalkulator');
    assert.equal(await page.locator('#szajsebeszet a[href$="#arkalkulator"]').getAttribute('href'), base + '/kezelesek/implantatum#arkalkulator');
    await page.locator('#fogpotlas button').first().click();
    await page.locator('#fogpotlas time[datetime="2026-12-15"]').waitFor();
    assert.match(await page.locator('#fogpotlas').innerText(), /275\s*€/);
    assert.match(await page.locator('#szajsebeszet').innerText(), /450\s*€/);
    for (const [hu, value] of [['cuppanos-fogsor-arak-', 'composite'], ['a-felpattinthato-fogsor-', 'retained'], ['fogimplantatum-magyarorszagon-', 'compare'], ['mennyibe-kerul-egy-fogkorona-', null]]) {
      const group = articleTranslations.find(row => row.hu.startsWith(hu));
      await open(base + '/blog/' + group[locale]);
      assert.equal(await card.count(), value ? 1 : 0);
      if (value) {
        assert.equal(await select.first().inputValue(), value);
        assert.equal(await page.locator('article a[href="#arkalkulator"]').count(), 1);
        if (value === 'retained' || value === 'compare') {
          const kind = value === 'compare' ? 'implantatum' : 'fogsor';
          const target = base + '/idopont?kezeles=' + kind + '#kalkulacio';
          if (value === 'retained') {
            assert.doesNotMatch(await price(), /\d/);
            await select.nth(2).selectOption('metal');
            await select.nth(4).selectOption('2');
            await select.nth(5).selectOption('multi');
            assert.match(await price(), /560000/);
          } else {
            await select.nth(4).selectOption('ceramic');
            assert.match(await price(), /235000/);
            assert.match(await price(), /295000/);
          }
          await select.last().selectOption('3');
          await card.locator('a[href="' + target + '"]').click();
          const shared = page.locator('section[aria-labelledby="booking-estimate"] p');
          await shared.waitFor();
          assert.equal(page.url(), origin + target);
          assert.equal(await page.locator('#booking-name').inputValue(), '');
          assert.ok((await shared.innerText()).includes(subtotal));
          assert.ok((await shared.innerText()).includes(quote));
          const details = (await shared.innerText()).replace(/[.,\s]/g, '');
          if (value === 'retained') assert.match(details, /Multi-unit.*165000.*725000/);
          else assert.match(details, /165000.*AlphaBio.*400000.*DIO.*460000/);
        }
      }
    }
    console.log(locale + ' calculator, EUR retry, responsive layout, price list and blog passed');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
