import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import { createElement as element } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'next-intl';

const require = createRequire(import.meta.url);
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
function load(file) {
  const exports = {};
  const code = ts.transpileModule(read(file), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(code, { exports, require });
  return exports;
}

const TreatmentFaq = load('app/[locale]/kezelesek/TreatmentFaq.tsx').default;
const { buildFaqJsonLd } = load('lib/faqSchema.ts');
const slugs = ['allapotfelmeres', 'fogsor', 'implantatum', 'fogtechnikai-megoldasok', 'foghuzas', 'szajsebeszet'];
const normalize = value => value.replace(/[.,\s]/g, '');

for (const locale of ['hu', 'sk', 'en', 'de']) {
  const messages = JSON.parse(read('messages/' + locale + '.json'));
  const pages = messages.treatmentPages;
  test(locale + ': all FAQ answers from structured data are also present in the initial treatment HTML', () => {
    for (const slug of slugs) {
      const html = renderToStaticMarkup(element(IntlProvider, { locale, messages, timeZone: 'Europe/Budapest' }, element(TreatmentFaq, { slug })));
      const questions = buildFaqJsonLd(pages[slug].faqs).mainEntity;
      assert.equal(html.match(/<details\b/g)?.length, questions.length, slug);
      assert.equal(html.match(/<details[^>]*\bopen=/g)?.length, 1, slug);
      assert.ok(html.includes('faq-section'), slug);
      for (const { name, acceptedAnswer } of questions) {
        for (const value of [name, acceptedAnswer.text]) {
          assert.ok(html.includes(renderToStaticMarkup(value)), slug + ': ' + value);
        }
      }
    }
  });

  test(locale + ': treatment CTAs only offer appointments at operating clinics', () => {
    for (const page of [pages.allapotfelmeres, pages['esztetikai-fogaszat']]) {
      assert.doesNotMatch(JSON.stringify([page.ctaDesc, page.processSteps]), /budap/i);
    }
  });

  test(locale + ': fees distinguish general dentistry, oral surgery, major surgery and same-visit implant placement', () => {
    const unit = { hu: 'foganként', sk: 'za zub', en: 'per tooth', de: 'pro Zahn' }[locale];
    const fees = messages.treatments.priceCategories.find(c => c.id === 'szajsebeszet').items;
    const general = fees.find(row => row.feeId === 'simple-wisdom');
    const surgeon = fees.find(row => row.feeId === 'surgical-extraction');
    assert.equal(normalize(general.price).replace(/\D/g, ''), '35000');
    assert.equal(normalize(surgeon.price).replace(/\D/g, ''), '55000');
    const sameVisit = pages.implantatum.faqs.find(row => /foghúzás|vybratie zuba|tooth extraction|Zahnentfernung/i.test(row.q));
    assert.ok(sameVisit);
    assert.ok(normalize(sameVisit.a).includes(normalize(surgeon.price)));
    assert.match(sameVisit.a, /külön soron|samostatnú položku|separately|separat/);
    for (const slug of ['foghuzas', 'szajsebeszet']) {
      const { heroPriceLabel, faqs, services } = pages[slug];
      assert.ok(heroPriceLabel.includes(unit));
      for (const fee of [general, surgeon]) {
        assert.ok(fee.name.includes(unit));
        assert.ok(normalize(faqs[0].a).includes(normalize(fee.price)));
        assert.ok(services.find(row => row.feeId === fee.feeId).price.includes(unit));
      }
      assert.match(faqs[0].a, /műtét nélkül|bez operácie|without surgery|non-surgical|ohne Operation/);
      assert.match(faqs[0].a, /egyedi|individuálnu|individual fee|individuellen Preis/);
      assert.ok(faqs.some(row => row.q === sameVisit.q && row.a === sameVisit.a));
      const major = services.find(row => row.feeId === 'major-surgical-wisdom');
      assert.equal(major.price, fees.find(row => row.feeId === major.feeId).price);
      assert.doesNotMatch(major.price, /\d/);
      assert.match(major.desc, /vizsgálat|vyšetrení|examining|Untersuchung/);
      assert.match(major.desc, /előtt egyeztetjük|dohodneme vopred|before treatment|vor der Behandlung/);
    }
  });

  if (locale !== 'hu' && locale !== 'sk') continue;
  test(locale + ': first-visit answers match the public fee and identify the imaging location', () => {
    const fees = messages.treatments.priceCategories.flatMap(c => c.items);
    const first = fees.find(row => row.slug === 'allapotfelmeres').price;
    assert.equal(normalize(pages.allapotfelmeres.heroPriceValue), normalize(first));
    const firstFaq = pages.allapotfelmeres.faqs[0].a;
    assert.equal(normalize(firstFaq).match(/\d+Ft/)?.[0], normalize(first));
    assert.ok(pages.allapotfelmeres.faqs.some(row => row.a.includes('Petőfi Sándor utca 11')));
  });
}
