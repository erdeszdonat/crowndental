import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
function load(name) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(read('lib/' + name + '.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports });
  return exports;
}
const { discoveryStage, funnelStages } = load('funnelStages');
const { priceSection } = load('priceSections');

test('discovery clicks expose only fixed categories, never an article, treatment or fragment', () => {
  for (const prefix of ['', '/sk', '/en', '/de']) {
    const article = prefix + '/blog/example';
    const service = prefix + '/kezelesek/example';
    const index = prefix + '/kezelesek';
    for (const [from, to, fragment, stage] of [
      [article, article + '-two', '', 'article_related'],
      [article, service, '', 'article_treatment'],
      [article, index, '#example', 'article_prices'],
      [service, index, '#example', 'treatment_prices'],
    ]) {
      assert.equal(discoveryStage(from, to, fragment), stage);
      assert.ok(funnelStages.includes(stage));
    }
    assert.equal(discoveryStage(article, index, ''), undefined);
    assert.equal(discoveryStage(article, article, '#example'), undefined);
    assert.equal(discoveryStage(article, prefix + '/idopont', ''), undefined);
    assert.equal(discoveryStage(prefix + '/blog', article, ''), undefined);
  }
});

test('each localized treatment has a price category and key hero prices match the fee list', () => {
  const amounts = text => text.replace(/(\d)[., ](?=\d{3})/g, '$1').match(/\d+/g);
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const { treatments, treatmentPages } = JSON.parse(read('messages/' + locale + '.json'));
    for (const key of Object.keys(treatmentPages).filter(k => k !== 'shared')) {
      assert.ok(treatments.priceCategories.some(c => c.id === priceSection(key)), locale + '/' + key);
    }
    for (const key of ['fogtomes', 'fogfeherites']) {
      const row = treatments.priceCategories.flatMap(c => c.items).find(i => i.slug === key);
      assert.deepEqual(amounts(treatmentPages[key].heroPriceValue), amounts(row.price));
    }
  }
  assert.equal(priceSection('__proto__'), 'arlista');
  assert.equal(priceSection(), 'arlista');
});
