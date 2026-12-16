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

  if (locale !== 'hu' && locale !== 'sk') continue;
  test(locale + ': first-visit and extraction answers match public fees and distinguish custom quotes', () => {
    const fees = messages.treatments.priceCategories.flatMap(c => c.items);
    const first = fees.find(row => row.slug === 'allapotfelmeres').price;
    assert.equal(normalize(pages.allapotfelmeres.heroPriceValue), normalize(first));
    const firstFaq = pages.allapotfelmeres.faqs[0].a;
    assert.equal(normalize(firstFaq).match(/\d+Ft/)?.[0], normalize(first));
    assert.ok(pages.allapotfelmeres.faqs.some(row => row.a.includes('Petőfi Sándor utca 11')));
    for (const slug of ['foghuzas', 'szajsebeszet']) {
      const answer = pages[slug].faqs[0].a;
      const price = fees.find(row => row.feeId === 'simple-wisdom').price;
      assert.ok(normalize(answer).includes(normalize(price)));
      assert.match(answer, locale === 'hu' ? /műtét nélkül/ : /bez operácie/);
      assert.match(answer, locale === 'hu' ? /egyedi/ : /individuálnu/);
    }
  });
}
