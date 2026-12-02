import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import * as pdfLib from 'pdf-lib';
import ts from 'typescript';

const master = readFileSync(new URL('../lib/staffDocuments/assets/orvosi-igazolas.pdf', import.meta.url));
const source = readFileSync(new URL('../lib/staffDocuments/fillPdf.ts', import.meta.url), 'utf8');
const exports = {};
const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS } }).outputText;
runInNewContext(js, { exports, require: id => { assert.equal(id, 'pdf-lib'); return pdfLib; }, Uint8Array });
const { fillStaffPdf } = exports;
const { PDFDocument, PDFName, decodePDFRawStream } = pdfLib;

async function readForm(bytes) {
  const pdf = await PDFDocument.load(bytes);
  const form = pdf.getForm();
  const appearance = name => {
    const widget = form.getTextField(name).acroField.getWidgets()[0];
    const stream = pdf.context.lookup(widget.getNormalAppearance());
    return new TextDecoder().decode(decodePDFRawStream(stream).decode());
  };
  return { pdf, form, appearance };
}

test('editable values and normal appearances include the same Hungarian text and hard breaks', async () => {
  const data = { nev: 'Őri Űzött', korisme: 'Árvíztűrő tükörfúrógép.\r\nŐsz és űr.' };
  const saved = await fillStaffPdf(master, data);
  const { pdf, form, appearance } = await readForm(saved);
  assert.equal(form.getTextField('nev').getText(), data.nev);
  assert.equal(form.getTextField('korisme').getText(), data.korisme.replace('\r\n', '\n'));
  assert.equal(form.getTextField('anyja_neve').getText() ?? '', '');
  assert.equal(form.getFields().length, 12);
  assert.equal(pdf.getPage(0).node.Annots().size(), 12);
  assert.equal(form.getTextField('korisme').isMultiline(), true);
  assert.equal(form.getTextField('nev').isReadOnly(), false);
  assert.match(appearance('nev'), /<01500072006900200170007a00f600740074> Tj/i);
  assert.match(appearance('korisme'), /<01500073007a002000e90073002001710072002e> Tj/i);
  assert.equal(appearance('korisme').match(/ Tj/g)?.length, 2);
  assert.equal(form.acroForm.dict.lookup(PDFName.of('NeedAppearances')).toString(), 'false');

  const cleared = await readForm(await fillStaffPdf(saved, { nev: '' }));
  assert.equal(cleared.form.getTextField('nev').getText() ?? '', '');
  assert.doesNotMatch(cleared.appearance('nev'), /0150/i);
  assert.equal(cleared.form.getTextField('korisme').getText(), form.getTextField('korisme').getText());
});

test('blank input stays printable, long paragraphs wrap and impossible entries report the affected field', async () => {
  const blank = await readForm(await fillStaffPdf(master, {}));
  assert.ok(blank.form.getFields().every(field => !field.getText()));
  const paragraph = 'Árvíztűrő tükörfúrógép, árvíztűrő tükörfúrógép. '.repeat(5);
  const wrapped = await readForm(await fillStaffPdf(master, { korisme: paragraph }));
  assert.ok(wrapped.appearance('korisme').match(/ Tj/g).length > 1);
  assert.equal(wrapped.form.getTextField('korisme').getText(), paragraph);
  for (const [field, value] of [['nev', 'M'.repeat(160)], ['nev', 'Két\nsor'], ['nev', '😀'], ['korisme', 'Sor\n'.repeat(35)]]) {
    await assert.rejects(() => fillStaffPdf(master, { [field]: value }), error => error.name === 'StaffPdfFieldError' && error.field === field);
  }
  await assert.rejects(() => fillStaffPdf(master, { nem_letezo_mezo: 'próba' }));
});
