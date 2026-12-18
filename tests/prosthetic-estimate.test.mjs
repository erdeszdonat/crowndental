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

const { estimateFees, estimateSummary, estimateLabels, parseEstimate } = load('./prostheticEstimate');
const { listPriceInEuro, approximateEuro, parseEuroRate } = load('./euroEstimate');
const { articleEstimate } = load('./prostheticArticles');
const { patientGuideLinks } = load('./patientGuideLinks');
const locales = ['hu', 'sk', 'en', 'de'];
const quote = (material, jaw) => ({ kind: 'fogsor', material, ...(jaw && { jaw }) });
const implant = (brand, count) => ({ kind: 'implantatum', brand, count });
const retained = { ...quote('retained', 'upper'), base: 'metal', brand: 'alpha', count: 2, abutment: 'multi', abutmentCount: 2 };
const crowned = { ...implant('alpha', 1), abutment: 'standard', abutmentCount: 1, crown: 'ceramic', crownCount: 1 };
const plain = value => JSON.parse(JSON.stringify(value));
const rate = { source: 'ECB', date: '2026-12-15', hufPerEur: 400 };

test('only visible fields are accepted, including whole implant counts from 1 to 4', () => {
  for (const candidate of [
    null, [], {}, 'bad', { ...quote('metal', 'upper'), total: 1 }, { ...implant('alpha', 1), summary: 'fake' },
    quote('composite'), quote('metal', 'left'), quote('reline', 'both'), quote('unsure', 'upper'),
    quote('retained', 'lower'), quote('toString', 'upper'), implant('unknown', 1),
    ...[0, -1, 1.5, '2', 5, Infinity, NaN].map(count => implant('dio', count)),
    { ...retained, cost: 1 }, { ...retained, base: 'reline' }, { ...retained, count: 9 }, { ...retained, jaw: 'other' },
    { ...retained, crown: 'ceramic', crownCount: 1 }, { ...retained, abutment: 'other' }, { ...retained, abutmentCount: 0 },
    { ...crowned, abutment: 'skip' }, { ...crowned, abutmentCount: 1.5 }, { ...crowned, crownCount: '1' },
    { ...crowned, crownCount: 17 }, { ...crowned, crown: 'none' }, { ...crowned, crown: 'metal' },
    { ...crowned, abutmentCount: 48 }, { ...crowned, crownCount: 0 }, { ...crowned, abutment: 'standard+multi' },
    { ...crowned, summaryHu: 'fake' }, { ...crowned, total: 1 }, { ...crowned, base: 'metal' },
    ...[-1, 1.5, '2', 33, Infinity, NaN, null].map(extractionCount => ({ ...crowned, extractionCount })),
    { ...retained, extractionCount: 1, extractionPrice: 1 }, { ...quote('retained'), extractionCount: 2 },
    { ...quote('metal', 'both'), extractionCount: 1 }, { ...quote('reline'), extractionCount: 1 },
  ]) assert.equal(parseEstimate(candidate), null, JSON.stringify(candidate));
});

test('both jaws cost twice the listed price, metal frames have a fixed price and relining is a single fee', () => {
  for (const material of ['metal', 'composite']) {
    for (const jaw of ['both', 'lower', 'upper']) {
      const selection = quote(material, jaw);
      assert.deepEqual(plain(parseEstimate(selection)), selection);
      const result = estimateFees(selection);
      const expected = (material === 'metal' ? 200000 : 110000) * (jaw === 'both' ? 2 : 1);
      assert.deepEqual(plain(result.total), { min: expected, max: expected });
      assert.doesNotMatch(estimateSummary(selection, 'hu'), /Ft-tól/);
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

test('legacy implant selections retain the standard abutment for a separate quote and show only implant prices', () => {
  for (const brand of ['alpha', 'dio', 'compare']) for (const count of [1, 2, 3, 4]) {
    const selection = implant(brand, count);
    assert.deepEqual(plain(parseEstimate(selection)), selection);
    const result = estimateFees(selection);
    assert.deepEqual(plain(result.parts), []);
    assert.deepEqual(plain(result.unpricedAbutment), { type: 'standard', count });
    assert.equal(result.options.length, brand === 'compare' ? 2 : 1);
    for (const option of result.options) {
      const base = option.name === 'DIO' ? 240000 : 180000;
      assert.deepEqual(plain(option.total), { min: base * count, max: base * count });
    }
    for (const [locale, exclusion] of Object.entries({ hu: /Korona nélkül/, sk: /Bez korunky/, de: /Ohne Krone/, en: /Exclude crowns/ })) {
      const summary = estimateSummary(selection, locale);
      assert.match(summary, exclusion);
      assert.ok(summary.includes(estimateLabels[locale].quote));
      assert.ok(summary.includes(estimateLabels[locale].subtotal));
      assert.equal(summary.includes('Alpha Bio'), brand !== 'dio');
      assert.equal(summary.includes('DIO'), brand !== 'alpha');
      assert.doesNotMatch(summary, /€|EUR/);
    }
  }
});

test('implant crowns reuse the ordinary crown prices and all selected quantities survive the transfer', () => {
  for (const [crown, price] of [['ceramic', 55000], ['zirconia', 65000]]) {
    for (const abutment of ['standard', 'multi', 'skip']) {
      const selection = { ...crowned, crown, abutment, abutmentCount: abutment === 'skip' ? 0 : 1 };
      assert.deepEqual(plain(parseEstimate(selection)), selection);
      const result = estimateFees(selection);
      const expected = 180000 + price;
      assert.deepEqual(plain(result.options[0].total), { min: expected, max: expected });
      assert.deepEqual(plain(result.parts.map(part => part.type)), [crown]);
      assert.deepEqual(plain(result.unpricedAbutment), abutment === 'skip' ? null : { type: abutment, count: 1 });
      for (const locale of locales) assert.ok(estimateSummary(selection, locale).replace(/\D/g, '').endsWith(String(expected)));
    }
  }
  const plan = { ...crowned, count: 3, crownCount: 4, abutment: 'multi', abutmentCount: 2, brand: 'compare' };
  const expected = [3 * 180000, 3 * 240000].map(base => base + 4 * 55000);
  assert.deepEqual(plain(estimateFees(plan).options.map(option => option.total.min)), expected);
  assert.match(estimateSummary(plan, 'hu'), /3 × implantátum.*2 × Multi-unit.*4 × Fémkerámia.*Alpha Bio.*DIO/);
  const skipped = { ...plan, abutment: 'skip', abutmentCount: 0, crown: 'none', crownCount: 0 };
  assert.deepEqual(plain(estimateFees(skipped).parts), []);
  assert.match(estimateSummary(skipped, 'hu'), /Felépítmény nélkül.*Korona nélkül/);
});

test('retained denture subtotals include implants once and dentures per jaw, excluding abutments', () => {
  assert.equal(estimateFees(retained).options[0].total.min, 560000);
  for (const jaw of ['both', 'lower', 'upper']) for (const base of ['metal', 'composite']) {
    const selection = { ...retained, jaw, base, brand: 'compare', count: 8, abutmentCount: 6 };
    assert.deepEqual(plain(parseEstimate(selection)), selection);
    const fees = estimateFees(selection);
    const denture = (base === 'metal' ? 200000 : 110000) * (jaw === 'both' ? 2 : 1);
    assert.deepEqual(plain(fees.parts.map(part => part.type)), [base]);
    assert.deepEqual(plain(fees.unpricedAbutment), { type: 'multi', count: 6 });
    for (const option of fees.options) {
      const expected = (option.name === 'DIO' ? 240000 : 180000) * 8 + denture;
      assert.deepEqual(plain(option.total), { min: expected, max: expected });
      for (const locale of locales) {
        const summary = estimateSummary(selection, locale);
        assert.match(summary, /8 × .*6 × .*Multi-unit.*Alpha Bio.*DIO/);
        assert.ok(summary.replace(/\D/g, '').includes(String(expected)));
      }
    }
  }
});

test('only selected same-visit extractions are added once per tooth and itemised in the booking estimate', () => {
  for (const plan of [implant('alpha', 1), crowned, { ...retained, jaw: 'both', brand: 'compare' }]) {
    const original = estimateFees(plan);
    assert.deepEqual(plain(estimateFees({ ...plan, extractionCount: 0 })), plain(original));
    for (const extractionCount of [1, 3, 32]) {
      const selected = { ...plan, extractionCount };
      assert.deepEqual(plain(parseEstimate(selected)), selected);
      const fees = estimateFees(selected);
      const amount = extractionCount * 55000;
      assert.deepEqual(plain(fees.parts.filter(part => part.type === 'extraction')), [
        { type: 'extraction', count: extractionCount, cost: { min: amount, max: amount } },
      ]);
      for (const [i, option] of fees.options.entries()) {
        assert.equal(option.total.min, original.options[i].total.min + amount);
        assert.equal(option.total.max, original.options[i].total.max + amount);
      }
      for (const locale of locales) {
        const label = estimateLabels[locale].extraction;
        const lines = estimateSummary(selected, locale).split('\n');
        assert.equal(lines.length, 3);
        assert.ok(lines[1].startsWith(extractionCount + ' × ' + label));
        assert.ok(lines[1].replace(/\D/g, '').endsWith(String(amount)));
        assert.ok(lines[2].startsWith(estimateLabels[locale].subtotal));
        assert.ok(!estimateSummary(plan, locale).includes(label));
      }
    }
  }
});

test('changing the abutment type or count never changes the public subtotal or adds a price to booking summaries', () => {
  for (const plan of [crowned, retained]) {
    const baseline = estimateFees({ ...plan, abutment: 'skip', abutmentCount: 0 });
    for (const abutment of ['standard', 'multi']) for (const abutmentCount of [1, 2, 4]) {
      const selection = { ...plan, abutment, abutmentCount };
      const result = estimateFees(selection);
      assert.deepEqual(plain(result.options), plain(baseline.options));
      assert.deepEqual(plain(result.parts), plain(baseline.parts));
      assert.deepEqual(plain(result.unpricedAbutment), { type: abutment, count: abutmentCount });
      for (const locale of locales) {
        const summary = estimateSummary(selection, locale);
        const labels = estimateLabels[locale];
        assert.ok(summary.includes(abutmentCount + ' × ' + labels[abutment] + ' (' + labels.quote + ')'));
        assert.ok(summary.includes(labels.subtotal));
        assert.equal(summary.match(/Ft|HUF/g)?.length, 1);
      }
    }
  }
});

test('all four public price lists agree with the calculator in HUF and at the same sample EUR rate', () => {
  const compared = estimateFees(implant('compare', 1));
  const calculate = {
    'composite-denture': estimateFees(quote('composite', 'upper')).total,
    'metal-denture': estimateFees(quote('metal', 'upper')).total,
    'denture-reline': estimateFees(quote('reline')).total,
    'dio-implant': compared.options[1].base, 'alpha-implant': compared.options[0].base,
    'metal-ceramic-crown': estimateFees(crowned).parts[0].cost,
    'zirconia-crown': estimateFees({ ...crowned, crown: 'zirconia' }).parts[0].cost,
    'surgical-extraction': estimateFees({ ...implant('alpha', 1), extractionCount: 1 }).parts[0].cost,
  };
  for (const locale of locales) {
    const categories = JSON.parse(read('messages/' + locale + '.json')).treatments.priceCategories;
    const items = categories.flatMap(c => c.items).filter(item => Object.hasOwn(calculate, item.feeId));
    assert.deepEqual(items.map(item => item.feeId).sort(), Object.keys(calculate).sort());
    for (const item of items) {
      const values = item.price.replace(/[\s.,]/g, '').match(/\d+/g).map(Number);
      assert.deepEqual(plain(calculate[item.feeId]), { min: values[0], max: values.at(-1) });
      assert.equal(listPriceInEuro(item.price, locale, rate), approximateEuro(calculate[item.feeId], locale, rate));
    }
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
