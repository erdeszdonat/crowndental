import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
function load(file, dependencies = {}) {
  const exports = {};
  const code = ts.transpileModule(read(file), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, { exports, require(name) {
    if (!(name in dependencies)) throw Error('Unmocked dependency: ' + name);
    return dependencies[name];
  } });
  return exports;
}

const site = 'https://www.crowndental.hu';
const clinics = load('lib/clinicLocations.ts', {
  '@/lib/appointmentClinics': load('lib/appointmentClinics.ts'),
});
const { buildLocationSchema } = load('lib/clinicSchema.ts', {
  '@/lib/clinicLocations': clinics,
  '@/lib/contact': load('lib/contact.ts'),
  '@/lib/seo': {
    SITE_URL: site,
    localizedUrl: (locale, path) => site + (locale === 'hu' ? '' : '/' + locale) + '/' + path,
  },
});
const { clinicFaqs } = load('app/[locale]/esztergom/clinicFaqs.ts', { '@/lib/clinicLocations': clinics });
const { clinicServicePrice } = load('app/[locale]/esztergom/clinicPrices.ts');

for (const locale of ['hu', 'sk', 'en', 'de']) {
  test(locale + ': the two clinics use their own address, phone, hours and appointment request', () => {
    const prefix = site + (locale === 'hu' ? '' : '/' + locale);
    const locations = [buildLocationSchema(locale, 0), buildLocationSchema(locale, 1)];
    assert.equal(new Set(locations.map(location => location['@id'])).size, 2);
    assert.equal(new Set(locations.map(location => location.hasMap)).size, 2);
    for (const [index, location] of locations.entries()) {
      const clinic = clinics.CLINIC_LOCATIONS[index];
      assert.equal(location['@id'], site + '/' + clinic.path + '#dentist');
      assert.equal(location.telephone, clinic.phoneLabel.replaceAll(' ', ''));
      assert.equal(location.url, prefix + '/' + clinic.path);
      assert.equal(location.mainEntityOfPage['@id'], location.url);
      assert.ok(existsSync(new URL('public' + new URL(location.image).pathname, root)));
      const address = location.address;
      assert.equal(clinic.address, address.postalCode + ' ' + address.addressLocality + ', ' + address.streetAddress);
      assert.equal(location.potentialAction.name, clinics.clinicCopy[locale].book);
      assert.equal(location.potentialAction.target.urlTemplate, prefix + '/idopont');
      assert.equal(location.potentialAction.result, undefined);
      const [weekday, weekend] = location.openingHoursSpecification;
      assert.equal(weekday.opens, index === 0 ? '09:00' : '08:00');
      assert.equal(weekday.closes, '18:00');
      assert.ok(weekend.dayOfWeek.includes('PublicHolidays'));
      assert.equal(weekend.opens, '08:00');
      assert.equal(weekend.closes, '20:00');
    }
    const faqs = clinicFaqs[locale];
    assert.ok(faqs.some(({ a }) => a.includes(clinics.CLINIC_LOCATIONS[0].address)));
    assert.ok(faqs.some(({ a }) => a.includes(clinics.CLINIC_LOCATIONS[0].phoneLabel)));
    assert.ok(faqs.every(({ q, a }) => q.endsWith('?') && a.length > 40));
  });

  test(locale + ': Esztergom service cards follow current fees including diagnostics', () => {
    const { treatments, treatmentPages } = JSON.parse(read('messages/' + locale + '.json'));
    const fees = treatments.priceCategories.flatMap(group => group.items);
    const lookup = key => key.split('.').reduce((value, part) => value[part], treatmentPages);
    const price = path => clinicServicePrice(path, fees, lookup);
    const amount = input => Number(input.replace(/\D/g, ''));
    assert.equal(amount(price('/kezelesek/gyerekfogaszat')), 15000);
    assert.equal(price('/kezelesek/gockutatas'), price('/kezelesek/allapotfelmeres'));
    assert.equal(amount(price('/kezelesek/gockutatas')), 10000);
    assert.equal(amount(price('/kezelesek/koronak-hidak')), 65000);
    for (const scan of ['panorama', 'telerontgen', 'cbct']) {
      assert.equal(price('/diagnosztika#' + scan), fees.find(row => row.diagnostic === scan).price);
    }
    for (const slug of ['gyokerkezeles', 'fogfeherites', 'fogszabalyozas']) {
      assert.ok(price('/kezelesek/' + slug).includes(treatmentPages[slug].heroPriceLabel));
      assert.ok(price('/kezelesek/' + slug).includes(treatmentPages[slug].heroPriceValue));
    }
    assert.equal(price('/kezelesek/esztetikai-fogaszat'), undefined);
  });
}

test('Budapest directs appointments to Esztergom and publishes no local opening schedule', () => {
  const page = read('app/[locale]/budapest/page.tsx');
  assert.match(page, /<ClinicCards locale=\{locale\}/);
  assert.doesNotMatch(page, /8:00 – 20:00|Opening Hours|Nyitvatartás|maps\/dir|maps\/embed/);
  assert.doesNotMatch(read('app/[locale]/budapest/layout.tsx'), /openingHoursSpecification|'Dentist'/);
  const ctas = [...page.matchAll(/book: '([^']+)'/g)];
  assert.equal(ctas.length, 4);
  for (const [, label] of ctas) assert.match(label, /Esztergom|Ostrihom/);
});
