// Local-only browser test. The browser intercepts every POST. No database or email transport is used.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { CANCELLATION_POLICY_VERSION, cancellationCopy } from '../lib/cancellationPolicy.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const origin = new URL(process.argv[2] || 'http://127.0.0.1:3226').origin;
assert.ok(['localhost', '127.0.0.1'].includes(new URL(origin).hostname));
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL, headless: true });
try {
  const context = await browser.newContext({
    serviceWorkers: 'block', reducedMotion: 'reduce', viewport: { width: 390, height: 860 },
  });
  const errors = [];
  const captured = [];
  await context.addInitScript(() => {
    localStorage.setItem('crown_cookie_consent', JSON.stringify({
      necessary: true, analytics: false, marketing: false, policyVersion: '2026-11-12', decidedAt: new Date().toISOString(),
    }));
  });
  await context.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/api/book-appointment' && request.method() === 'POST') {
      captured.push(request.postDataJSON());
      return route.fulfill({ json: { success: true, emailSent: true } });
    }
    if (url.pathname.startsWith('/api/') || request.method() !== 'GET' || url.searchParams.has('email')) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(error.message));
  const open = async path => {
    const response = await page.goto(origin + path, { waitUntil: 'load' });
    assert.equal(response.status(), 200, path);
  };
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const prefix = locale === 'hu' ? '' : '/' + locale;
    const copy = cancellationCopy(locale);
    for (const nfc of [false, true]) {
      const initialCount = captured.length;
      await open(prefix + (nfc ? '/kartya/belvaros' : '/idopont?kezeles=fogtomes'));
      const form = page.locator(nfc ? '#konzultacio form' : '.crown-booking-panel form');
      const submit = form.locator('button[type="submit"]');
      await form.locator('fieldset:enabled').waitFor();
      const link = page.locator(`a[href="${prefix}/aszf#idopont"]`);
      const notice = form.locator('p').filter({ has: link });
      if (nfc) {
        await form.locator('#nfc-treatment').selectOption('konzultacio');
      } else {
        assert.equal(await submit.getAttribute('name'), null);
        assert.equal(await notice.count(), 0);
        await submit.click();
      }
      await notice.waitFor();
      assert.equal(captured.length, initialCount);
      assert.equal(await form.locator('input[name=cancellationPolicyVersion]').count(), 0);
      assert.equal(await submit.getAttribute('name'), 'cancellationPolicyVersion');
      assert.equal(await submit.getAttribute('value'), CANCELLATION_POLICY_VERSION);
      assert.equal(await submit.getAttribute('aria-describedby'), await notice.getAttribute('id'));
      assert.equal((await submit.textContent()).trim(), copy.submit);
      const noticeText = (await notice.textContent()).trim();
      assert.equal(noticeText, copy.beforeLink + copy.shortLink + copy.afterLink);
      assert.equal((await notice.locator('a').textContent()).trim(), copy.shortLink);
      assert.doesNotMatch(noticeText, /[0-9]|HUF|\bFt\b/i);
      if (locale === 'hu') {
        assert.equal(noticeText, 'Az időpontkéréssel elfogadom a lemondási feltételeket.');
        assert.equal((await submit.textContent()).trim(), 'Időpontot kérek');
      }
      const noteBounds = await notice.boundingBox();
      const buttonBounds = await submit.boundingBox();
      assert.ok(noteBounds && buttonBounds && noteBounds.y + noteBounds.height <= buttonBounds.y, 'notice above request button');
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 860 });
        for (const element of [notice, submit]) {
          assert.ok(await element.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
            el.getBoundingClientRect().right <= innerWidth + 1), locale + ' overflow at ' + width);
        }
      }
      await page.setViewportSize({ width: 390, height: 860 });
      await submit.click();
      assert.equal(captured.length, initialCount);
      await form.locator('input[name=name]').fill('Example Test');
      await form.locator('input[name=phone]').fill('+36000000000');
      await form.locator('input[name=email]').fill('test@example.invalid');
      if (nfc) {
        const privacy = form.locator('input[name=privacy]');
        assert.equal(await privacy.isChecked(), false);
        await submit.click();
        assert.equal(await privacy.evaluate(el => el.validity.valueMissing), true);
        assert.equal(captured.length, initialCount);
        await privacy.check();
        await form.locator('#nfc-treatment').selectOption('fogkoleszedes');
        assert.equal(await privacy.isChecked(), true);
      } else {
        assert.equal(await form.locator('#booking-review-opt-in').isChecked(), false);
        assert.equal(await form.locator('#booking-marketing-opt-in').isChecked(), false);
        await form.locator('button.crown-button-secondary').click();
        await form.locator('#booking-treatment').selectOption('fogszabalyozas');
        assert.equal(await submit.getAttribute('name'), null);
        await submit.click();
        await notice.waitFor();
      }
      // A submit event without the acceptance button must not produce a request.
      await form.evaluate(el => el.requestSubmit());
      assert.equal(await submit.evaluate(el => el === document.activeElement), true);
      assert.equal(captured.length, initialCount);
      if (locale === 'hu' || locale === 'sk') await submit.click();
      else await form.locator('input[name=email]').press('Enter');
      if (nfc) await page.locator('#konzultacio [role=status]').waitFor();
      else await page.waitForURL(origin + prefix + '/idopont/sikeres');
      assert.equal(captured.length, initialCount + 1);
      const body = captured.at(-1);
      assert.equal(body.cancellationPolicyVersion, CANCELLATION_POLICY_VERSION);
      assert.equal(body.locale, locale);
      if (nfc) assert.equal(body.privacyAcknowledged, true);
      else {
        assert.equal(body.reviewOptIn, false);
        assert.equal(body.marketingConsent, false);
      }
    }
    await open(prefix + '/aszf#idopont');
    const terms = page.locator('#idopont');
    await terms.waitFor();
    assert.match((await terms.innerText()).replace(/[.,\s]/g, ''), /15000/);
    console.log(locale, 'booking and NFC validation, final-action acceptance, localized terms and responsive fit passed');
  }
  assert.deepEqual(errors, []);
  console.log(captured.length, 'mocked requests, no network submissions');
} finally {
  await browser.close();
}
