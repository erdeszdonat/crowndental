import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { PDFDocument } from 'pdf-lib';
import ts from 'typescript';

function load(file, imports = {}) {
  const source = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: name => imports[name], URL, Request, Response, Uint8Array, console });
  return exports;
}

const dates = load('lib/analyticsDates.ts');
const catalog = load('lib/staffDocuments/catalog.ts', { '../analyticsDates': dates });
function downloadFixture(deniedStatus) {
  const generations = [];
  const { GET } = load('app/api/admin/dokumentumok/[kind]/route.ts', {
    '@/lib/staffAuth': { authorizeStaff: async (_request, ...policy) => {
      assert.deepEqual(policy, ['assistant']);
      return deniedStatus ? { error: Response.json({}, { status: deniedStatus }) } : { error: null };
    } },
    '@/lib/serverSecurity': { noStoreJson: (body, init) => Response.json(body, init) },
    '@/lib/staffDocuments/catalog': catalog,
    '@/lib/staffDocuments/pdf': { generateStaffDocument: async (kind, month) => {
      generations.push([kind, month]);
      return Uint8Array.from([37, 80, 68, 70]);
    } },
  });
  return {
    generations,
    get: (kind, query = '') => GET(new Request('https://admin.crowndental.hu/api/admin/dokumentumok/' + kind + query),
      { params: Promise.resolve({ kind }) }),
  };
}

test('default month changes at midnight in Budapest, including at the new year', () => {
  assert.equal(catalog.currentClinicMonth(new Date('2026-12-31T23:10:00Z')), '2027-01');
  assert.equal(catalog.currentClinicMonth(new Date('2026-06-30T22:10:00Z')), '2026-07');
  assert.equal(catalog.currentClinicMonth(new Date('2026-06-30T21:59:59Z')), '2026-06');
});

test('signed-out and incomplete-MFA requests cannot reach PDF generation or validation', async () => {
  for (const status of [401, 428]) {
    const api = downloadFixture(status);
    assert.equal((await api.get('huto-homerseklet', '?month=2028-02')).status, status);
    assert.equal((await api.get('unknown', '?month=bad')).status, status);
    assert.equal((await api.get('orvosi-igazolas', '?view=inline')).status, status);
    assert.equal(api.generations.length, 0);
  }
});

test('only the certificate offers inline filling and both actions return the same private PDF', async () => {
  const api = downloadFixture();
  for (const { id } of catalog.staffDocumentDefinitions) {
    const response = await api.get(id, '?view=inline');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-disposition').split(';')[0], id === 'orvosi-igazolas' ? 'inline' : 'attachment');
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(await response.arrayBuffer(), await (await api.get(id)).arrayBuffer());
  }
});

test('the certificate has blank optional text fields, a multiline diagnosis and space for a handwritten signature', async () => {
  const master = new URL('../lib/staffDocuments/assets/orvosi-igazolas.pdf', import.meta.url);
  const pdf = await PDFDocument.load(readFileSync(master));
  const form = pdf.getForm();
  const fields = ['nev', 'szuletesi_ido', 'taj_szam', 'anyja_neve', 'lakcim', 'beutalo_kodja',
    'naploszam', 'korisme', 'kelt_hely', 'kelt_ev', 'kelt_ho', 'kelt_nap'];
  assert.deepEqual(form.getFields().map(field => field.getName()).sort(), fields.sort());
  for (const name of fields) {
    const field = form.getTextField(name);
    assert.ok(!field.getText(), name);
    assert.equal(field.isRequired(), false, name);
    assert.equal(field.isReadOnly(), false, name);
    assert.equal(field.isMultiline(), name === 'korisme', name);
  }
});

test('only known forms and single valid calendar months reach PDF generation', async () => {
  const api = downloadFixture();
  for (const query of ['?month=', '?month=2026-13', '?month=2026-00', '?month=2026-2', '?month=0000-02', '?month=2028-02&month=2027-02']) {
    assert.equal((await api.get('mosasi-naplo', query)).status, 400, query);
  }
  assert.equal((await api.get('unknown')).status, 404);
  assert.equal(api.generations.length, 0);
});

test('the three monthly downloads identify the selected period and the medical blank is undated', async () => {
  const api = downloadFixture();
  for (const { id, monthly } of catalog.staffDocumentDefinitions) {
    const response = await api.get(id, '?month=2028-02');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'application/pdf');
    assert.equal(response.headers.get('content-disposition'), `attachment; filename="crown-dental-${id}${monthly ? '-2028-02' : ''}.pdf"`);
    assert.match(response.headers.get('cache-control'), /private, no-store/);
    assert.equal(response.headers.get('vary'), 'Cookie');
    assert.deepEqual(api.generations.at(-1), [id, '2028-02']);
  }
});
