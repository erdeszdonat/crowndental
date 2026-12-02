import {
  beginMarkedContent, beginText, endMarkedContent, endText, PDFArray, PDFDict,
  PDFDocument, PDFHexString, PDFName, PDFNumber, PDFString, PDFTextField,
  setFillingGrayscaleColor, setFontAndSize, setTextMatrix, showText,
} from 'pdf-lib';

const key = PDFName.of;
const minPrintSize = 8;
const padding = 2;

export class StaffPdfFieldError extends Error {
  readonly field: string;
  constructor(field: PDFTextField, detail: string) {
    const label = field.acroField.dict.lookupMaybe(key('TU'), PDFString, PDFHexString)?.decodeText();
    super(`„${label || field.getName()}”: ${detail}`);
    this.name = 'StaffPdfFieldError';
    this.field = field.getName();
  }
}

function readInputFont(resources: PDFDict) {
  const fonts = resources.lookup(key('Font'), PDFDict);
  const font = fonts.lookup(key('CrownInput'), PDFDict);
  const descendant = font.lookup(key('DescendantFonts'), PDFArray).lookup(0, PDFDict);
  const descriptor = descendant.lookup(key('FontDescriptor'), PDFDict);
  const ranges = descendant.lookup(key('W'), PDFArray);
  // The masters use the Unicode code point as the Identity-H CID. Every
  // supported character has an explicit entry in the CID font's width table.
  const widths = new Map<number, number>();
  for (let i = 0; i < ranges.size();) {
    const first = ranges.lookup(i++, PDFNumber).asNumber();
    const entry = ranges.lookup(i++);
    if (entry instanceof PDFArray) {
      for (let j = 0; j < entry.size(); j++) widths.set(first+j, entry.lookup(j, PDFNumber).asNumber());
    } else if (entry instanceof PDFNumber) {
      const advance = ranges.lookup(i++, PDFNumber).asNumber();
      for (let cid = first; cid <= entry.asNumber(); cid++) widths.set(cid, advance);
    }
  }
  return {
    widths,
    ascent: descriptor.lookup(key('Ascent'), PDFNumber).asNumber()/1000,
    descent: descriptor.lookup(key('Descent'), PDFNumber).asNumber()/1000,
  };
}

function wrap(paragraphs: string[], widths: Map<number, number>, available: number, maxLines: number, multiline: boolean) {
  const lines: string[] = [];
  for (const paragraph of paragraphs) {
    let start = 0;
    do {
      let end = start, breakAt = start, width = 0;
      while (end < paragraph.length) {
        const next = widths.get(paragraph.charCodeAt(end))!;
        if (width+next > available) break;
        width += next;
        end++;
        if (paragraph[end-1] === ' ') breakAt = end;
      }
      if (end < paragraph.length) {
        if (!multiline || end === start) return;
        // Split a long unbroken word only when a word-boundary break cannot fit.
        if (breakAt > start) end = breakAt;
      }
      lines.push(paragraph.slice(start, end));
      if (lines.length > maxLines) return;
      start = end;
    } while (start < paragraph.length);
  }
  return lines;
}

function fit(field: PDFTextField, paragraphs: string[], width: number, height: number, font: ReturnType<typeof readInputFont>) {
  const multiline = field.isMultiline();
  const defaultSize = Number(field.acroField.getDefaultAppearance()?.match(/\/CrownInput\s+([\d.]+)\s+Tf/)?.[1]) || 12;
  for (let size = Math.max(defaultSize, minPrintSize); size >= minPrintSize; size = Math.max(minPrintSize, size-.5)) {
    const textHeight = (font.ascent-font.descent)*size;
    const leading = size*1.25;
    const maxLines = 1+Math.floor((height-2*padding-textHeight)/leading);
    const lines = wrap(paragraphs, font.widths, (width-2*padding)*1000/size, maxLines, multiline);
    if (lines) {
      const firstBaseline = multiline ? height-padding-font.ascent*size : (height-textHeight)/2-font.descent*size;
      return { lines, size, leading, firstBaseline };
    }
    if (size === minPrintSize) break;
  }
  throw new StaffPdfFieldError(field, 'a teljes szöveg nem fér el olvasható méretben. Kérjük, rövidítse a bejegyzést.');
}

/** Fill a private, already downloaded Crown form entirely in the caller's browser. */
export async function fillStaffPdf(template: Uint8Array, values: Readonly<Record<string, string>>): Promise<Uint8Array<ArrayBuffer>> {
  const pdf = await PDFDocument.load(template, { updateMetadata: false });
  const form = pdf.getForm();
  const resources = form.acroForm.dict.lookup(key('DR'), PDFDict);
  const font = readInputFont(resources);
  for (const [name, raw] of Object.entries(values)) {
    const field = form.getFieldMaybe(name);
    if (!(field instanceof PDFTextField)) throw new Error('A kiválasztott mező nem szerepel a nyomtatványon.');
    const value = raw.normalize('NFC').replace(/\r\n?/g, '\n');
    if ((field.getText() ?? '') === value) continue;
    if (!field.isMultiline() && value.includes('\n')) {
      throw new StaffPdfFieldError(field, 'ebbe a mezőbe egy sor írható.');
    }
    const paragraphs = value.replace(/\t/g, '    ').split('\n');
    for (const paragraph of paragraphs) {
      for (const char of paragraph) {
        if (!font.widths.has(char.codePointAt(0)!)) {
          throw new StaffPdfFieldError(field, 'a szöveg nyomtatásra alkalmatlan karaktert tartalmaz. Kérjük, cserélje ki.');
        }
      }
    }
    for (const widget of field.acroField.getWidgets()) {
      const { width, height } = widget.getRectangle();
      const { lines, size, leading, firstBaseline } = fit(field, paragraphs, width, height, font);
      const operators = [beginMarkedContent('Tx'), beginText(), setFontAndSize('CrownInput', size), setFillingGrayscaleColor(0)];
      for (const [i, line] of lines.entries()) {
        const encoded = Array.from(line, char => char.charCodeAt(0).toString(16).padStart(4, '0')).join('');
        operators.push(setTextMatrix(1, 0, 0, 1, padding, firstBaseline-i*leading), showText(PDFHexString.of(encoded)));
      }
      operators.push(endText(), endMarkedContent());
      const appearance = pdf.context.formXObject(operators, { BBox: [0, 0, width, height], Resources: resources });
      widget.setNormalAppearance(pdf.context.register(appearance));
      field.acroField.setDefaultAppearance(`/CrownInput ${size} Tf 0 g`);
    }
    field.acroField.setValue(PDFHexString.fromText(value));
  }
  // The widget streams above use the master's embedded Unicode font. Keep
  // those streams when saving, including in viewers that print without focusing.
  return Uint8Array.from(await pdf.save({ updateFieldAppearances: false }));
}
