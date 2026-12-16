import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { articleTranslations } from '../lib/blogRouteData.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const modules = new Map();
function load(name) {
  if (!/^\.\/[a-zA-Z]+$/.test(name)) throw new Error('Unexpected import: ' + name);
  if (!modules.has(name)) {
    const exports = {};
    vm.runInNewContext(ts.transpileModule(read('lib/' + name.slice(2) + '.ts'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText, { exports, require: load });
    modules.set(name, exports);
  }
  return modules.get(name);
}

const { estimateFees, estimateSummary, parseEstimate } = load('./prostheticEstimate');
const { listPriceInEuro, approximateEuro, parseEuroRate } = load('./euroEstimate');
const { articleEstimate } = load('./prostheticArticles');
const { patientGuideLinks } = load('./patientGuideLinks');
const locales = ['hu', 'sk', 'en', 'de'];
const quote = (material, jaw) => ({ kind: 'fogsor', material, ...(jaw && { jaw }) });
const implant = (brand, count) => ({ kind: 'implantatum', brand, count });
const plain = value => JSON.parse(JSON.stringify(value));
const rate = { source: 'ECB', date: '2026-12-15', hufPerEur: 400 };

test('only visible fields are accepted, including whole implant counts from 1 to 4', () => {
  for (const candidate of [
    null, [], {}, 'bad', { ...quote('metal', 'upper'), total: 1 }, { ...implant('alpha', 1), summary: 'fake' },
    quote('composite'), quote('metal', 'left'), quote('reline', 'both'), quote('unsure', 'upper'),
    quote('retained', 'lower'), quote('toString', 'upper'), implant('unknown', 1),
    ...[0, -1, 1.5, '2', 5, Infinity, NaN].map(count => implant('dio', count)),
  ]) assert.equal(parseEstimate(candidate), null, JSON.stringify(candidate));
});

test('both jaws cost twice the listed price, metal frames have a starting price and relining is a single fee', () => {
  for (const material of ['metal', 'composite']) {
    for (const jaw of ['both', 'lower', 'upper']) {
      const selection = quote(material, jaw);
      assert.deepEqual(plain(parseEstimate(selection)), selection);
      const result = estimateFees(selection);
      const expected = (material === 'metal' ? 150000 : 110000) * (jaw === 'both' ? 2 : 1);
      assert.deepEqual(plain(result.total), { min: expected, max: expected });
      assert.equal(result.startingAt, material === 'metal');
      if (material === 'metal') assert.match(estimateSummary(selection, 'hu'), /Ft-tól/);
    }
  }
  assert.equal(estimateFees(quote('reline')).total.min, 25000);
  for (const material of ['retained', 'unsure', 'reline']) {
    assert.deepEqual(plain(parseEstimate(quote(material))), quote(material));
    if (material === 'reline') continue;
    assert.equal(estimateFees(quote(material)), null);
    for (const locale of locales) assert.doesNotMatch(estimateSummary(quote(material), locale), /[0-9]/);
  }
});

test('each implant has one abutment, alternatives are never added together and all summaries exclude crowns', () => {
  for (const brand of ['alpha', 'dio', 'compare']) for (const count of [1, 2, 3, 4]) {
    const selection = implant(brand, count);
    assert.deepEqual(plain(parseEstimate(selection)), selection);
    const result = estimateFees(selection);
    assert.deepEqual(plain(result.support), { min: 15000 * count, max: 30000 * count });
    assert.equal(result.options.length, brand === 'compare' ? 2 : 1);
    for (const option of result.options) {
      const base = option.name === 'DIO' ? 240000 : 180000;
      assert.deepEqual(plain(option.total), { min: (base + 15000) * count, max: (base + 30000) * count });
    }
    for (const [locale, exclusion] of Object.entries({ hu: /korona.*nélkül/, sk: /bez korunky/, de: /ohne Krone/, en: /excluding crowns/ })) {
      const summary = estimateSummary(selection, locale);
      assert.match(summary, exclusion);
      assert.equal(summary.includes('Alpha Bio'), brand !== 'dio');
      assert.equal(summary.includes('DIO'), brand !== 'alpha');
      assert.doesNotMatch(summary, /€|EUR/);
    }
  }
});

test('all four public price lists agree with the calculator in HUF and at the same sample EUR rate', () => {
  const compared = estimateFees(implant('compare', 1));
  const calculate = [
    estimateFees(quote('composite', 'upper')).total, estimateFees(quote('metal', 'upper')).total, estimateFees(quote('reline')).total,
    compared.options[1].base, compared.options[0].base, compared.support,
  ];
  for (const locale of locales) {
    const categories = JSON.parse(read('messages/' + locale + '.json')).treatments.priceCategories;
    const items = categories.flatMap(c => c.items).filter(item => ['fogsor', 'implantatum'].includes(item.slug));
    assert.equal(items.length, calculate.length);
    items.forEach((item, index) => {
      const values = item.price.replace(/[\s.,]/g, '').match(/\d+/g).map(Number);
      assert.deepEqual(plain(calculate[index]), { min: values[0], max: values.at(-1) });
      assert.equal(listPriceInEuro(item.price, locale, rate), approximateEuro(calculate[index], locale, rate));
    });
  }
});

test('currency conversion requires a valid ECB response and never converts non-HUF prices', () => {
  for (const bad of [null, {}, { source: 'other' }, { date: '2026-02-29' }, { date: 'bad' },
    { hufPerEur: null }, { hufPerEur: 0 }, { hufPerEur: -1 }, { hufPerEur: '400' }, { hufPerEur: NaN }]) {
    assert.equal(parseEuroRate(bad && Object.keys(bad).length ? { ...rate, ...bad } : bad), null);
  }
  assert.deepEqual(plain(parseEuroRate(rate)), rate);
  assert.equal(listPriceInEuro('110.000 Ft', 'hu', rate), '≈ 275 €');
  assert.equal(listPriceInEuro('15,000–30,000 HUF', 'en', rate), '≈ 38–75 €');
  for (const price of ['Free of charge', 'Individuelles Angebot', 'Díjmentes', '500 EUR', '0 Ft', '10-5 Ft']) {
    assert.equal(listPriceInEuro(price, 'en', rate), null);
  }
});

test('only reviewed guide groups receive a calculator and implant-retained restorations never open on a component price', () => {
  const groups = articleTranslations.filter(group => articleEstimate(group.hu));
  assert.equal(groups.length, 9);
  for (const group of groups) {
    assert.deepEqual(Object.keys(group).sort(), [...locales].sort());
    assert.ok(parseEstimate(articleEstimate(group.hu)));
    if (/snap-on|all-on-4/.test(group.en)) assert.equal(estimateFees(articleEstimate(group.hu)), null);
  }
  assert.equal(articleEstimate(patientGuideLinks.dentures.slug).material, 'reline');
  for (const slug of [patientGuideLinks.orthodontics.slug, patientGuideLinks.imagingImplant.slug,
    'fogaszati-hid-vagy-implantatum', 'uj-fogsor-vagy-implantatum', 'toString']) {
    assert.equal(articleEstimate(slug), undefined);
  }
});
