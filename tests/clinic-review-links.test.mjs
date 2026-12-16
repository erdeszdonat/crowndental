import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as jsx from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import { ExternalLink, MessageSquareText } from 'lucide-react';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
function load(file, dependencies = {}) {
  const exports = {};
  const code = ts.transpileModule(read(file), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(code, { exports, require: name => dependencies[name] });
  return exports;
}

const locations = load('lib/clinicLocations.ts', {
  '@/lib/appointmentClinics': load('lib/appointmentClinics.ts'),
});

test('public clinic links match the two verified Maps listings, without opening the review form', () => {
  const cid = { belvaros: '13855115276822658631', 'primas-sziget': '9944050861565713679' };
  for (const clinic of locations.CLINIC_LOCATIONS) {
    assert.equal(clinic.mapUrl, 'https://www.google.com/maps?cid=' + cid[clinic.id]);
  }
  for (const component of ['footer', 'VeneerPage', 'GoogleReviewsCta']) {
    const source = read('components/' + component + '.tsx');
    assert.match(source, /CLINIC_LOCATIONS\.map\(clinic =>/);
    assert.match(source, /href=\{clinic\.mapUrl\}/);
    assert.doesNotMatch(source, /GOOGLE_BUSINESS_URL|writereview|!12e1/);
  }
});

for (const [locale, action] of Object.entries({
  hu: 'Google-értékelések', en: 'Google reviews', sk: 'Recenzie na Googli', de: 'Google-Bewertungen',
})) {
  test(locale + ' renders both clinic names, streets and their individual Google links in the initial response', () => {
    const { default: Reviews } = load('components/GoogleReviewsCta.tsx', {
      'react/jsx-runtime': jsx,
      'lucide-react': { ExternalLink, MessageSquareText },
      'next-intl': { useLocale: () => locale },
      '@/lib/clinicLocations': locations,
    });
    const html = renderToStaticMarkup(jsx.jsx(Reviews, {}));
    const links = html.match(/<a [^>]+>.*?<\/a>/g) ?? [];
    assert.equal(links.length, 2);
    for (const clinic of locations.CLINIC_LOCATIONS) {
      const link = links.find(tag => tag.includes('href="' + clinic.mapUrl + '"'));
      assert.ok(link?.includes(clinic.name));
      assert.ok(link.includes(clinic.streetAddress));
      assert.ok(link.includes(action));
      assert.ok(link.includes('rel="noopener noreferrer"'));
    }
  });
}
