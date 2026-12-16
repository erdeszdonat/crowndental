import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as routes from '../lib/blogRouteData.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const modules = new Map([
  ['./blogRouteData.mjs', routes],
  ['@/lib/seo', {}],
]);
function load(name) {
  if (modules.has(name)) return modules.get(name);
  if (!/^\.\/[a-zA-Z]+$/.test(name)) throw new Error('Unexpected import: ' + name);
  const exports = {};
  vm.runInNewContext(ts.transpileModule(read('lib/' + name.slice(2) + '.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, require: load });
  modules.set(name, exports);
  return exports;
}

const { BLOG_TRANSLATION_GROUPS } = load('./blogTranslations');
const { relatedBlogCards, blogTreatmentOptions } = load('./blogRelated');
const { patientGuideLinks } = load('./patientGuideLinks');
const { hygieneGuides } = load('./hygiene');
const { laserGuideSlugs } = load('./laserGuides');

const localSlugs = [
  ...Object.values(patientGuideLinks).map(guide => guide.slug),
  ...Object.values(hygieneGuides),
  'retencios-sin-fogszabalyozas-utan-viseles-es-illeszkedes',
  'rogzitett-fogszabalyozo-elso-het-etkezes-fogapolas',
];
const cards = [
  ...BLOG_TRANSLATION_GROUPS.flatMap(group => Object.entries(group)
    .filter(([, slug]) => !routes.mergedArticleSlugs[slug])
    .map(([language, slug]) => ({ language, slug, title: language + ' ' + slug }))),
  ...localSlugs.map(slug => ({ language: 'hu', slug, title: 'hu ' + slug })),
];

test('the blog recommends only distinct, published articles in the reader’s language', () => {
  for (const { language, slug } of cards) {
    // These articles already have reciprocal in-text links.
    if ([laserGuideSlugs.afta[language], laserGuideSlugs.irritation[language]].includes(slug)) continue;
    const links = relatedBlogCards(cards, language, slug);
    assert.ok(links.length >= 1 && links.length <= 2, slug);
    assert.equal(new Set(links.map(link => link.slug)).size, links.length);
    for (const link of links) {
      assert.notEqual(link.slug, slug);
      assert.equal(link.title, language + ' ' + link.slug);
      assert.ok(cards.some(card => card.language === language && card.slug === link.slug));
    }
  }
});

test('missing translations, unpublished posts and editorial body links are never repeated', () => {
  const slug = 'veneers-cost-total-treatment';
  const sibling = 'composite-vs-porcelain-veneers';
  const subset = cards.filter(card => card.language !== 'en' || [slug, sibling].includes(card.slug));
  const links = relatedBlogCards(subset, 'en', slug);
  assert.equal(links.length, 1);
  assert.equal(links[0].slug, sibling);
  const content = [{ markDefs: [{ href: 'https://www.crowndental.hu/en/blog/' + sibling + '#cost' }] }];
  assert.equal(relatedBlogCards(subset, 'en', slug, content).length, 0);
  assert.equal(relatedBlogCards(cards, 'hu', 'new-unmapped-slug').length, 0);
});

test('comparison articles offer named treatment alternatives in every language', () => {
  for (const [source, expected] of [
    ['fogaszati-hid-vagy-implantatum', ['koronak-hidak', 'implantatum']],
    ['fogaszati-hej-arak-teljes-koltseg', ['direkt-hej', 'indirekt-hej']],
    ['melyik-a-legjobb-fogpotlasi-megoldas-atfogo-utmutato-a-crown-dentaltol', ['koronak-hidak', 'implantatum', 'fogsor']],
  ]) {
    const group = routes.articleTranslations.find(entry => entry.hu === source);
    for (const [language, slug] of Object.entries(group)) {
      const options = blogTreatmentOptions(slug);
      assert.deepEqual([...options], expected);
      const translated = JSON.parse(read('messages/' + language + '.json')).treatments.cards;
      for (const id of options) assert.ok(translated.find(card => card.id === id)?.title);
    }
  }
});

test('blog search finds title and excerpt words in any order even without accents', () => {
  const { matchesBlogSearch } = load('./blogConfig');
  const post = { title: 'Fogszabályozás gyerekeknek', excerpt: 'Mikor érdemes elkezdeni a kezelést?' };
  assert.ok(matchesBlogSearch(post, '  kezelest    FOGSZABALYOZAS '));
  assert.ok(matchesBlogSearch({ title: 'Zubné náhrady' }, 'zubne nahrady'));
  assert.ok(matchesBlogSearch({ title: 'Weiße Zähne' }, 'weisse zahne'));
  assert.ok(matchesBlogSearch(post, '  '));
  assert.equal(matchesBlogSearch(post, 'fogszabályozás implantátum'), false);
});

test('laser treatment pages and informational guides have distinct titles in every language', () => {
  const { laserGuidePosts } = load('./laserGuidePosts');
  const { laserContent } = load('./laserContent');
  for (const [locale, copy] of Object.entries(laserContent)) {
    const titles = [
      ...Object.values(copy.services).map(service => service.metaTitle + ' | Crown Dental'),
      ...laserGuidePosts.filter(post => post.language === locale).map(post => post.seoTitle),
    ];
    assert.equal(new Set(titles).size, titles.length, locale);
  }
});

test('the English crown guide uses current per-tooth fees and leaves an incomplete quote unpriced', () => {
  const { crownQuoteGuideSlug, crownGuideFees, priceGuideMetadata, crownGuideContent } = load('./blogPriceGuides');
  const currentFees = crownGuideFees(JSON.parse(read('messages/en.json')).treatments.priceCategories);
  assert.match(currentFees?.metal.name, /metal-ceramic crown/i);
  assert.match(currentFees?.zirconia.name, /zirconia crown/i);
  const categories = [{ id: 'fogpotlas', items: [
    { feeId: 'temporary', price: '1,234 HUF' },
    { feeId: 'zirconia-crown', price: '72,345 HUF' },
    { feeId: 'metal-ceramic-crown', price: '61,234 HUF' },
  ] }];
  const fees = crownGuideFees(categories);
  assert.equal(fees.metal.price, '61,234 HUF');
  assert.equal(fees.zirconia.price, '72,345 HUF');
  const meta = priceGuideMetadata('en', crownQuoteGuideSlug, fees);
  assert.match(meta.title, /dental crown quote/i);
  assert.ok(meta.description.includes(fees.metal.price) && meta.description.includes(fees.zirconia.price));
  assert.equal(crownGuideFees([{ id: 'fogpotlas', items: [fees.metal] }]), undefined);
  assert.doesNotMatch(priceGuideMetadata('en', crownQuoteGuideSlug).description, /HUF/);
  assert.equal(priceGuideMetadata('de', crownQuoteGuideSlug), undefined);
  const old = 'Dental fees and materials may change over time, so this article deliberately avoids a figure that could become misleading.';
  const source = [{ children: [{ text: old + ' Next sentence.', marks: ['strong'] }] }];
  const revised = crownGuideContent(source);
  assert.doesNotMatch(revised[0].children[0].text, /deliberately avoids/);
  assert.ok(revised[0].children[0].text.endsWith('Next sentence.'));
  assert.equal(revised[0].children[0].marks, source[0].children[0].marks);
  assert.ok(source[0].children[0].text.startsWith(old));
});

test('the Hungarian denture price guide explicitly distinguishes silicone relining from the published general fee', () => {
  const { priceGuideMetadata } = load('./blogPriceGuides');
  const { upperDenturePriceGuideSlug } = load('./patientGuideLinks');
  const meta = priceGuideMetadata('hu', upperDenturePriceGuideSlug);
  assert.match(meta.title, /szilikonos alábélelés.*\?/i);
  assert.match(meta.description, /szilikonos alábélelésre nincs külön ár/i);
  assert.doesNotMatch(meta.description, /\d+\s*Ft/);
  assert.equal(priceGuideMetadata('hu', 'unrelated'), undefined);
});

test('legacy corrections are scoped to affected posts and preserve existing formatting, links and unrelated travel text', () => {
  const { correctBlogClinics } = load('./blogClinicCorrections');
  const post = { content: [{ style: 'normal', children: [
    { text: 'Crown Dental v Budapešti', marks: ['clinic'] },
    { text: 'Cesta z Budapešti' },
  ] }] };
  const article = correctBlogClinics('zubny-implantat-v-madarsku-cena-a-vyhody', post);
  assert.equal(article.content[0].children[0].text, 'Crown Dental v Ostrihome');
  assert.equal(article.content[0].children[0].marks, post.content[0].children[0].marks);
  assert.equal(article.content[0].children[1].text, 'Cesta z Budapešti');
  assert.equal(correctBlogClinics('unrelated', post), post);
  const story = correctBlogClinics('aranykoszorus-mester-pribeh-zakladatela-crown-dental-a-30-rokov-odbornosti', {
    content: [{ style: 'h1', children: [{ text: '5. Budapešť: Nová lokalita, rovnaké hodnoty' }] }],
  });
  assert.equal(story.content[0].style, 'h2');
  assert.match(story.content[0].children[0].text, /Plány na otvorenie/);
  assert.equal(post.content[0].children[0].text, 'Crown Dental v Budapešti');
  assert.doesNotMatch(correctBlogClinics('aranykoszoru', {
    seoDescription: 'Precizitás és minőség Esztergomban és Budapesten.',
  }).seoDescription, /Budapesten/);
});

test('Slovak implant prices follow the public fees and never shadow a newer CMS revision', () => {
  const { slovakImplantGuide, implantGuideSlug } = load('./slovakImplantGuide');
  const categories = JSON.parse(read('messages/sk.json')).treatments.priceCategories;
  const post = { language: 'sk', slug: implantGuideSlug, _updatedAt: '2026-09-12T16:51:10Z', content: [] };
  const rendered = slovakImplantGuide(post, categories);
  const text = rendered.content.flatMap(block => block.children.map(span => span.text)).join('');
  for (const price of ['180 000 Ft', '240 000 Ft', '20 000 Ft', '43 000 Ft', '55 000 Ft', '65 000 Ft']) assert.ok(text.includes(price));
  assert.match(text, /Multi-unit 43 000 Ft/);
  assert.doesNotMatch(text, /15 000–30 000 Ft/);
  const renamed = categories.map(category => ({ ...category, items: category.items.map(item => ({
    ...item, name: 'Renamed', price: item.feeId === 'multi-unit-abutment' ? '46 000 Ft' : item.price,
  })) }));
  assert.match(JSON.stringify(slovakImplantGuide(post, renamed)), /Multi-unit 46 000 Ft/);
  assert.match(text, /Nadstavba a korunka sa účtujú osobitne/);
  const card = slovakImplantGuide({ ...post, content: undefined }, categories);
  assert.equal(card.title, rendered.title);
  assert.equal(card._updatedAt, rendered._updatedAt);
  assert.equal(card.content, undefined);
  const next = { ...post, _updatedAt: '2026-12-17T00:00:00Z' };
  assert.equal(slovakImplantGuide(next, categories), next);
  assert.doesNotMatch(JSON.stringify(slovakImplantGuide(post, [])), /000 Ft|undefined/);
});
