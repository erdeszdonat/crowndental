import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  beginText, endText, PDFDocument, PDFHexString, type PDFPage, popGraphicsState,
  pushGraphicsState, rgb, setFillingRgbColor, setFontAndSize, setTextMatrix, showText,
} from 'pdf-lib';
import calendarFont from './assets/calendar-font.json' with { type: 'json' };
import type { StaffDocumentKind } from './catalog';

const assets = join(process.cwd(), 'lib', 'staffDocuments', 'assets');
const months = ['január', 'február', 'március', 'április', 'május', 'június', 'július',
  'augusztus', 'szeptember', 'október', 'november', 'december'];
const weekdays = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'];
const calendarCodes: Record<string, number> = calendarFont.codes;
const lineColor = rgb(0.565, 0.6, 0.58);
const templates = {
  'huto-homerseklet': 'huto-homerseklet.pdf',
  'mosasi-naplo': 'mosasi-naplo.pdf',
  'fertotlenitoszer-cimkek': 'fertotlenitoszer-cimkek.pdf',
  'orvosi-igazolas': 'orvosi-igazolas.pdf',
} satisfies Record<StaffDocumentKind, string>;

// These short calendar strings share the embedded TrueType subset and Unicode
// map already used by the paper master. No runtime font lookup is required.
function text(page: PDFPage, x: number, top: number, value: string, size: number, muted = false) {
  const encoded = Array.from(value, char => calendarCodes[char].toString(16).padStart(2, '0')).join('');
  page.pushOperators(
    pushGraphicsState(), beginText(),
    muted ? setFillingRgbColor(.31, .35, .33) : setFillingRgbColor(.12, .16, .15),
    setFontAndSize(calendarFont.resource, size),
    setTextMatrix(1, 0, 0, 1, x, page.getHeight()-top),
    showText(PDFHexString.of(encoded)), endText(), popGraphicsState(),
  );
}

function refrigeratorRows(page: PDFPage, year: number, month: number, prefix: string) {
  // setUTCFullYear handles the complete four-digit year range, including 0001–0099.
  const day = new Date(0);
  day.setUTCFullYear(year, month, 0);
  const count = day.getUTCDate();
  const top = 170, bottom = page.getHeight()-36;
  const row = (bottom-top)/count;
  const right = page.getWidth()-36;
  const line = (x1: number, y1: number, x2: number, y2: number) => page.drawLine({
    start: { x: x1, y: page.getHeight()-y1 }, end: { x: x2, y: page.getHeight()-y2 },
    color: lineColor, thickness: .55,
  });

  line(36, 144, right, 144);
  for (const x of [36, 264, right]) line(x, 144, x, bottom);
  line(36, top, right, top);
  for (let i = 1; i <= count; i++) {
    day.setUTCDate(i);
    const baseline = top+(i-.5)*row+3.1;
    text(page, 47, baseline, prefix+i.toString().padStart(2, '0')+'.', 10.1);
    text(page, 159, baseline, weekdays[day.getUTCDay()], 9.2, true);
    line(36, top+i*row, right, top+i*row);
  }
}

export async function generateStaffDocument(kind: StaffDocumentKind, month: string): Promise<Uint8Array> {
  if (!Object.hasOwn(templates, kind)) throw new RangeError('Unknown staff document');
  if (kind !== 'orvosi-igazolas' && !/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new RangeError('Expected a calendar month in YYYY-MM format');
  }
  const [template, logo] = await Promise.all([
    readFile(join(assets, templates[kind])),
    readFile(join(assets, 'logo.pdf')),
  ]);
  const pdf = await PDFDocument.load(template, { updateMetadata: false });
  pdf.setLanguage('hu-HU');
  const page = pdf.getPage(0);
  const [mark] = await pdf.embedPdf(logo);
  const stamp = (x: number, top: number, size: number) => page.drawPage(mark, {
    x, y: page.getHeight()-top-size, width: size, height: size,
  });
  const [yearText, monthText] = month.split('-');
  const prefix = yearText+'.'+monthText+'.';
  if (kind === 'fertotlenitoszer-cimkek') {
    // Match the supplied A4 cut sheet, including its 28-point outer margins.
    const width = (page.getWidth()-56)/3, height = (page.getHeight()-56)/8;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 3; col++) {
        const x = 28+col*width, y = 28+row*height;
        stamp(x+6, y+2.6, 27);
        text(page, x+42, y+71.5, prefix, 8.6);
      }
    }
  } else {
    stamp(35, 29, 61);
    if (kind !== 'orvosi-igazolas') {
      const monthNumber = Number(monthText);
      text(page, 80, 124, yearText+'. '+months[monthNumber-1], 11.6);
      if (kind === 'huto-homerseklet') refrigeratorRows(page, Number(yearText), monthNumber, prefix);
    }
  }
  return pdf.save();
}
