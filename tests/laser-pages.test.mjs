import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const modules = new Map();
function readModule(name) {
  if (modules.has(name)) return modules.get(name);
  const exports = {};
  modules.set(name, exports);
  const code = ts.transpileModule(readFileSync(new URL('lib/' + name + '.ts', root), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, { exports, Date, URL, require: id => readModule(id.replace(/^\.\//, '')) });
  return exports;
}

const { laserGuidePosts } = readModule('laserGuidePosts');
const { laserGuideSlugs, laserGuides } = readModule('laserGuides');
const { laserFee, laserPrices, laserFees, laserSlugs } = readModule('laserPrices');
const { socialImage } = readModule('socialImage');
const locales = ['hu','sk','de','en'];

test('all localised laser guides have a matching service, booking CTA, evidence and local cover', () => {
  assert.equal(new Set(laserGuidePosts.map(post => post.slug)).size, 16);
  for (const locale of locales) {
    const prefix = locale === 'hu' ? '' : '/' + locale;
    for (const [key, translations] of Object.entries(laserGuideSlugs)) {
      const post = laserGuidePosts.find(p => p.language === locale && p.slug === translations[locale]);
      assert.ok(post);
      assert.equal(post.laserCta.treatmentHref, prefix + laserGuides[key].treatmentPath);
      const booking = new URL(post.laserCta.href, 'https://www.crowndental.hu');
      assert.equal(booking.pathname, prefix + '/idopont');
      assert.equal(booking.searchParams.get('kezeles'), laserGuides[key].bookingTreatment);
      assert.ok(existsSync(new URL('public' + new URL(post.imageUrl).pathname, root)));
      assert.ok(post.content.filter(block => block.style === 'h2').length >= 3);
      assert.ok(post.content.flatMap(block => block.markDefs).some(mark => mark.href.startsWith('https://')));
      const body = post.content.flatMap(block => block.children.map(child => child.text)).join(' ');
      if (key === 'afta') {
        assert.ok(body.includes(laserFee(locale, 8000)));
        assert.ok(!body.includes(laserFee(locale, 10000)));
      }
      if (key === 'apdt') for (const price of [14900, 19900, 29900, 59900]) assert.ok(body.includes(laserFee(locale, price)));
    }
  }
});

test('each price has exactly one place across the two public treatment pages', () => {
  for (const locale of locales) {
    const rows = laserSlugs.flatMap(slug => laserFees(locale, slug));
    assert.equal(rows.length, 17);
    assert.deepEqual(new Set(rows.map(row => row.id)), new Set(Object.keys(laserPrices)));
    assert.ok(rows.every(row => row.name && row.price > 0 && row.minutes > 0));
  }
});

test('Christmas previews use one real image in all languages and respect the Budapest holiday boundary', () => {
  const fallback = { url: '/my-article.jpg', alt: 'Editorial image' };
  for (const locale of locales) {
    for (const date of ['2026-12-15T12:00:00Z', '2026-12-26T22:59:59Z']) {
      const image = socialImage(locale, fallback, new Date(date));
      assert.equal(image.url, 'https://www.crowndental.hu/brand/crown-dental-karacsony-2026.jpg');
      assert.ok(existsSync(new URL('public' + new URL(image.url).pathname, root)));
      assert.equal(image.width, 1200);
      assert.equal(image.height, 630);
      assert.match(image.alt, /Crown Dental 1994/);
    }
    assert.equal(socialImage(locale, fallback, new Date('2026-12-26T23:00:00Z')), fallback);
  }
});

test('laser prices omit appointment lengths on public pages but retain them for staff', () => {
  const { laserNavigation } = readModule('laserNavigation');
  const { laserBookingOptions, laserDuration } = readModule('laserBooking');
  for (const locale of locales) {
    const { afta, apdt } = laserNavigation(locale);
    assert.ok(afta.endsWith(laserFee(locale, 8000)));
    assert.ok(apdt.endsWith(laserFee(locale, 14900)));
    for (const id of ['afta', 'lagylezer', 'apdt']) {
      for (const row of laserBookingOptions(locale, id)) {
        assert.equal(laserDuration(locale, row.label), row.minutes);
      }
    }
  }
  for (const file of ['components/LaserService.tsx', 'app/[locale]/idopont/BookingClient.tsx']) {
    const source = readFileSync(new URL(file, root), 'utf8');
    assert.doesNotMatch(source, /(?:featured|row|laserVisit)\.(?:minutes|duration)\b/);
  }
});
