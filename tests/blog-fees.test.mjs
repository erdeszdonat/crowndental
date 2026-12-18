import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(name) {
  if (!/^\.\/[A-Za-z]+$/.test(name)) throw new Error('Unsupported dependency: ' + name);
  const source = readFileSync(new URL('../lib/' + name.slice(2) + '.ts', import.meta.url), 'utf8');
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, require: load });
  return exports;
}

const { correctBlogClinics } = load('./blogClinicCorrections');
const { correctBlogFees } = load('./blogFeeCorrections');
const makePost = (time, ...children) => ({
  _updatedAt: '2026-09-12T16:51:' + time + 'Z', content: [{ _type: 'block', children }],
});

const unpublishedFees = /\b(?:20|43)[ .,\u00a0\u202f]?000\b/;

test('denture and implant guides show public fees and refer patients to an individual abutment quote', () => {
  for (const [slug, time, key, publicFee, implant, quote] of [
    ['mennyibe-kerul-mufogsor-magyarorszagon-2026-arkalauz', '15', 'e59abb9a1a44', '200 000 Ft', '180 000 Ft', 'egyedi árajánlatot'],
    ['dentures-cost-hungary-2026-price-guide', '10', 'd230999f743e', '200,000 HUF', '180,000 HUF', 'quote the abutments individually'],
    ['zahnersatz-prothesen-kosten-ungarn-2026-preisratgeber', '10', 'bb748668f1c1', '200.000 HUF', '180.000 HUF', 'individuelles Angebot'],
    ['fogimplantatum-magyarorszagon-arak-elonyok-kulfoldi-pacienseknek', '15', '26805c02b1a9', '55 000 Ft', '180 000 Ft', 'egyedi árajánlatot'],
    ['dental-implants-hungary-costs-benefits-international-patients', '10', 'e3d4d4444710', '55,000 HUF', '180,000 HUF', 'quote the abutment separately'],
    ['zahnimplantate-ungarn-kosten-vorteile-internationale-patienten', '12', '3a3dd726d829', '55.000 HUF', '180.000 HUF', 'individuelles Angebot'],
  ]) {
    const source = makePost(time, { _key: key, text: 'Original' });
    const updated = correctBlogClinics(slug, source);
    const text = updated.content[0].children[0].text;
    for (const phrase of [publicFee, implant, quote]) assert.ok(text.includes(phrase), slug + ' ' + phrase);
    assert.doesNotMatch(text, unpublishedFees);
    assert.doesNotMatch(text, /200 000 Ft-tól|from 200,000|ab 200\.000/);
    assert.equal(source.content[0].children[0].text, 'Original');
    assert.equal(correctBlogFees(slug, { _updatedAt: source._updatedAt })._updatedAt, updated._updatedAt);
    assert.equal(correctBlogFees(slug, updated), updated);
  }
});

test('the Slovak price guide keeps its links, strong marks, geographic correction and separate market comparison', () => {
  const slug = 'kolko-stoja-umele-zuby-v-madarsku-2026';
  const post = makePost('10',
    { _key: 'k91', text: '150.000 Ft', marks: ['strong'] },
    { _key: 'k98', text: 'implantátum', marks: ['k97'] },
    { _key: 'k103', text: 'Original' },
    { _key: 'k177', text: '150.000 Ft', marks: ['strong'] },
    { _key: 'k190', text: '42.000 Ft' },
    { _key: 'k194', text: '1.000.000 Ft' },
    { _key: 'elsewhere', text: 'Naše kliniky v Esztergome a Budapešti' },
  );
  const [a, link, quote, b, ceramic, comparison, clinics] = correctBlogClinics(slug, post).content[0].children;
  assert.equal(a.text, '200 000 Ft');
  assert.equal(b.text, a.text);
  assert.match(quote.text, /individuálnu cenovú ponuku/);
  assert.doesNotMatch(quote.text, unpublishedFees);
  assert.equal(ceramic.text, '55 000 Ft');
  assert.equal(a.marks, post.content[0].children[0].marks);
  assert.deepEqual(link.marks, ['k97']);
  assert.equal(comparison.text, '1.000.000 Ft');
  assert.match(clinics.text, /dve ambulancie v Ostrihome/);
});

test('the Slovak denture guide distinguishes extraction providers and keeps the original treatment link', () => {
  const slug = 'kolko-stoja-umele-zuby-v-madarsku-2026';
  const post = makePost('10', { _key: 'k72', text: 'foghúzás', marks: ['k71'] },
    { _key: 'k74', text: '25.000 Ft do 35.000 Ft' }, { _key: 'k75', text: 'Original' });
  const updated = correctBlogClinics(slug, post);
  const [link, simple, surgeon] = updated.content[0].children;
  assert.deepEqual(link.marks, ['k71']);
  assert.equal(simple.text, '35 000 Ft');
  assert.match(surgeon.text, /55 000 Ft za zub/);
  assert.doesNotMatch(surgeon.text, /90[ .]?000/);
  assert.equal(correctBlogFees(slug, { _updatedAt: post._updatedAt })._updatedAt, updated._updatedAt);
});

test('linked crown and implant prices update only in the audited revision, never in unrelated spans or newer articles', () => {
  const slug = 'dental-bridge-or-implant';
  const post = makePost('10',
    { _key: '25538237bb73', text: 'crowns from HUF 42,000', marks: ['link'] },
    { _key: 'cf6d13164c59', text: 'implant placement from HUF 190,000' },
    { _key: 'other', text: 'HUF 190,000 for braces' },
  );
  const [crown, implant, other] = correctBlogClinics(slug, post).content[0].children;
  assert.equal(crown.text, 'crowns from 55,000 HUF');
  assert.deepEqual(crown.marks, ['link']);
  assert.equal(implant.text, 'implant placement from 180,000 HUF');
  assert.equal(other.text, 'HUF 190,000 for braces');
  assert.equal(correctBlogClinics('unrelated', post), post);
  const newer = { ...post, _updatedAt: '2026-12-16T12:53:00Z' };
  assert.equal(correctBlogClinics(slug, newer), newer);
});
