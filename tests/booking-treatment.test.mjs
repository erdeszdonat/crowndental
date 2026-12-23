import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
function load(file, imports = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(read(file), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, URL, require(name) {
    if (!(name in imports)) throw Error('Unmocked dependency: ' + name);
    return imports[name];
  } });
  return exports;
}
const laserPrices = load('lib/laserPrices.ts');
const laserBooking = load('lib/laserBooking.ts', { './laserPrices': laserPrices });
const laserGuides = load('lib/laserGuides.ts');
const diagnostics = load('lib/diagnosticBooking.ts');
const ids = load('lib/bookingTreatmentIds.ts', { './diagnosticBooking': diagnostics });
const imagingGuides = load('lib/imagingGuides.ts');
const guides = load('lib/patientGuideLinks.ts', { './hygiene': load('lib/hygiene.ts'), './imagingGuides': imagingGuides });
const { bookingHref, contextualArticleLink, bookingTreatmentId, bookingTreatmentIds, articleBookingTreatment } =
  load('lib/bookingTreatment.ts', { './bookingTreatmentIds': ids, './diagnosticBooking': diagnostics, './imagingGuides': imagingGuides, './laserGuides': laserGuides, './patientGuideLinks': guides });

test('one contact check returns every invalid field in focus order with localized corrections', () => {
  const { bookingContactErrors, bookingContactFields, invalidBookingContacts } =
    load('lib/bookingContact.ts', { './contactValidation': load('lib/contactValidation.ts') });
  const fixture = { name: 'Example', phone: '+421 900 000 000', email: 'user@example.invalid' };
  assert.deepEqual([...invalidBookingContacts(fixture, false)], []);
  const allInvalid = invalidBookingContacts({ name: '  ', phone: '123', email: 'user@domain' }, false);
  assert.deepEqual([...allInvalid], ['name', 'phone', 'email']);
  assert.deepEqual([...allInvalid], [...bookingContactFields].map(field => field.name));
  assert.deepEqual([...invalidBookingContacts(fixture, true)], ['email']);
  assert.deepEqual([...invalidBookingContacts({ ...fixture, phone: 'not a number' }, false)], ['phone']);
  for (const locale of ['hu', 'sk', 'en', 'de']) {
    for (const field of allInvalid) assert.ok(bookingContactErrors[locale][field]);
  }
});

test('mobile and article links offer the same visit as the published guide, even for comparisons', () => {
  const { patientGuidePosts } = load('lib/patientGuidePosts.ts', {
    './patientGuideLinks': guides, './patientGuideBlocks': load('lib/patientGuideBlocks.ts'),
  });
  for (const [key, expected] of Object.entries({
    chippedTooth: 'allapotfelmeres', orthodontics: 'fogszabalyozas', itop: 'itop',
    sensitiveCleaning: 'fogko', filling: 'fogtomes', dentures: 'fogsor',
  })) {
    const { slug, title, content } = patientGuidePosts.find(post => post.slug === guides.patientGuideLinks[key].slug);
    const target = '/idopont?kezeles=' + expected;
    assert.ok(content.some(block => block.markDefs.some(link => link.href === target)), slug);
    assert.equal(bookingHref('', '/blog/' + slug), target, slug);
    assert.equal(articleBookingTreatment(slug, title), expected, slug);
  }
  for (const key of ['hygiene', 'voucher']) {
    const { slug, label } = guides.patientGuideLinks[key];
    assert.equal(articleBookingTreatment(slug, label), undefined);
  }
  assert.equal(articleBookingTreatment('kolko-stoja-umele-zuby-v-madarsku-2026', 'Koľko stoja umelé zuby v Maďarsku?'), 'fogsor');
});

test('links on published imaging articles book the same scan as their editorial CTA', () => {
  for (const { slug, bookingTreatment } of imagingGuides.imagingPatientGuides) {
    assert.equal(bookingHref('', '/blog/' + slug + '/'), '/idopont?kezeles=' + bookingTreatment);
    assert.equal(articleBookingTreatment(slug), bookingTreatment);
    assert.equal(imagingGuides.imagingBookingForPath('/en/blog/' + slug), undefined);
  }
});

test('all locales offer consultation first and orthodontic consultation second, with a distinct later treatment', () => {
  assert.equal(bookingTreatmentIds[0], 'allapotfelmeres');
  assert.equal(bookingTreatmentIds[1], 'fogszabalyozas');
  assert.ok(bookingTreatmentIds.indexOf('fogszabalyozo-kezeles') > 2);
  for (const locale of ['hu', 'en', 'de', 'sk']) {
    const { treatments } = JSON.parse(read('messages/' + locale + '.json')).booking;
    for (const id of bookingTreatmentIds.filter(id => !['direkt-hej','indirekt-hej','hollywood-mosoly'].includes(id))) {
      assert.ok(treatments[id] || diagnostics.diagnosticBookingLabels[locale][id] || laserBooking.laserBookingLabels(locale)[id], locale + ': ' + id);
    }
  }
  assert.equal(bookingTreatmentId('unlisted'), undefined);
});

test('context comes from the current page, including localized and new-tab links', () => {
  for (const prefix of ['', '/en', '/de', '/sk']) {
    const base = prefix + '/idopont';
    for (const [slug, treatment] of [['fogszabalyozas','fogszabalyozas'], ['foghuzas','szajsebeszet'], ['implantatum','implantatum'], ['indirekt-hej','indirekt-hej']]) {
      assert.equal(bookingHref(prefix, prefix + '/kezelesek/' + slug + '/'), base + '?kezeles=' + treatment);
    }
    assert.equal(bookingHref(prefix, prefix + '/blog/opaque'), base + '?cikk=opaque');
    assert.equal(bookingHref(prefix, prefix + '/kapcsolat'), base);
    assert.equal(bookingHref(prefix, prefix + '/kezelesek'), base);
    assert.equal(contextualArticleLink('https://www.crowndental.hu/idopont?utm_source=blog#form', prefix, 'opaque', 'fogszabalyozas'), base + '?utm_source=blog&kezeles=fogszabalyozas#form');
    for (const link of ['/idopont?kezeles=direkt-hej','https://elsewhere.example/idopont','/idopont/sikeres','tel:+36305892468']) {
      assert.equal(contextualArticleLink(link, prefix, 'opaque', 'fogszabalyozas'), link);
    }
  }
});

test('article topics use the title even for opaque slugs, with a neutral result for general subjects', () => {
  for (const [slug, title, expected] of [
    ['rogzitett-fogszabalyozo-elso-het-etkezes-fogapolas', '', 'fogszabalyozas'],
    ['retencios-sin-fogszabalyozas-utan-viseles-es-illeszkedes', '', 'fogszabalyozas'],
    ['opaque', 'Clear aligners or fixed braces?', 'fogszabalyozas'],
    ['opaque', 'Kieferorthopädische Beratung', 'fogszabalyozas'],
    ['opaque', 'Strojček na zuby', 'fogszabalyozas'],
    ['ragyogo-mosoly-egy-ora-alatt-igy-mukodik-a-valodi', 'Hogyan működik a fogfehérítés?', 'fogfeherites'],
    ['opaque', 'Gyermekfogszabályozás: mikor érdemes szakorvoshoz fordulni?', 'fogszabalyozas'],
    ['opaque', 'Fogkorona árak', 'koronak-hidak'],
    ['opaque', 'All-on-4 fogpótlás: rögzített fogsor négy implantátumon', 'implantatum'],
    ['opaque', 'Pattintós fogsor implantátumokon', 'fogsor'],
    ['opaque', 'Fogászati híd vagy implantátum?', undefined],
    ['panorama-rontgen-vagy-cbct', '', 'diagnosztika'],
    ['fogaszati-rontgen-bejelentkezes-nelkul-esztergom', '', 'diagnosztika'],
    ['opaque', 'Lateral cephalometric X-ray', 'telerontgen'],
    ['opaque', 'Crown Dental – történetünk', undefined],
    ['opaque', 'Implantátum vagy fogsor?', undefined],
    ['opaque', 'Dental crowns at Crown Dental', 'koronak-hidak'],
    ['opaque', 'Composite vs. porcelain veneers', 'esztetikai-fogaszat'],
  ]) assert.equal(articleBookingTreatment(slug, title), expected, slug + ' ' + title);
});

test('each hygiene service remains separately bookable from its article, treatment page and localized price list', () => {
  for (const [slug, article, price] of [
    ['air-polishing', 'Kávéfolt vagy fogkő? Mit tisztít le az air polishing a fogakról?', 20000],
    ['premium-biofilm-terapia', 'Mit mutat meg a lepedékfestés, ha már megmosta a fogát?', 25000],
  ]) {
    assert.equal(articleBookingTreatment('opaque', article), slug);
    assert.equal(bookingTreatmentId(slug), slug);
    for (const lang of ['hu','de','en','sk']) {
      const prefix = lang === 'hu' ? '' : '/' + lang;
      assert.equal(bookingHref(prefix, prefix + '/kezelesek/' + slug), prefix + '/idopont?kezeles=' + slug);
      const { treatments, booking } = JSON.parse(read('messages/' + lang + '.json'));
      const row = treatments.priceCategories.flatMap(group => group.items).find(item => item.slug === slug);
      assert.equal(Number(row.price.replace(/\D/g, '')), price);
      assert.ok(row.name.includes(booking.treatments[slug]));
      assert.equal(treatments.cards.filter(card => card.id === slug).length, 1);
    }
  }
});

test('imaging links resolve with the same four scan fees in all price lists and the quote estimator', () => {
  const { PRICE_LIST } = load('lib/quotePricing.ts');
  const quoteKeys = { kisrontgen: 'Röntgen felvétel (kisröntgen)', panorama: 'Panoráma röntgen', telerontgen: 'Teleröntgen', cbct: '3D CT felvétel' };
  const amount = value => Number(value.replace(/\D/g, ''));
  for (const locale of ['hu','en','sk','de']) {
    const prefix = locale === 'hu' ? '' : '/' + locale;
    assert.equal(bookingHref(prefix, prefix + '/diagnosztika/'), prefix + '/idopont?kezeles=diagnosztika');
    const rows = JSON.parse(read('messages/' + locale + '.json')).treatments.priceCategories.flatMap(c => c.items).filter(row => row.diagnostic);
    assert.equal(rows.length, 4);
    for (const { id, fee } of diagnostics.diagnosticScans) {
      assert.equal(bookingTreatmentId(id), id);
      assert.equal(amount(rows.find(row => row.diagnostic === id).price), fee);
      assert.equal(amount(PRICE_LIST[quoteKeys[id]]), fee);
    }
  }
});

test('laser pages, localized guides and all stand-alone prices preselect the right appointment', () => {
  for (const locale of ['hu', 'sk', 'en', 'de']) {
    const prefix = locale === 'hu' ? '' : '/' + locale;
    for (const [slug, id] of [['lagylezer-terapia', 'lagylezer'], ['apdt', 'apdt']]) {
      assert.equal(bookingHref(prefix, prefix + '/kezelesek/' + slug), prefix + '/idopont?kezeles=' + id);
    }
    for (const [key, slugs] of Object.entries(laserGuides.laserGuideSlugs)) {
      const expected = laserGuides.laserGuides[key].bookingTreatment;
      assert.equal(bookingHref(prefix, prefix + '/blog/' + slugs[locale]), prefix + '/idopont?kezeles=' + expected);
      assert.equal(articleBookingTreatment(slugs[locale], 'Foghúzás'), expected);
    }
    for (const [id, price] of Object.entries(laserPrices.laserPrices)) {
      const url = new URL(laserPrices.laserBookingPath(id), 'https://www.crowndental.hu');
      if (id === 'rovid') {
        assert.notEqual(url.pathname, '/idopont');
        continue;
      }
      const treatment = bookingTreatmentId(url.searchParams.get('kezeles'));
      assert.ok(laserBooking.isLaserTreatmentId(treatment));
      const area = url.searchParams.get('terulet') ?? undefined;
      const label = laserBooking.laserRequestLabel(locale, treatment, area);
      assert.ok(label.includes(laserPrices.laserFee(locale, price)));
      assert.equal(laserBooking.laserDuration(locale, label), laserPrices.laserMinutes[id]);
    }
  }
});
