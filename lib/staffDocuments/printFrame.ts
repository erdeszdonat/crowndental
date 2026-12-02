// PDF.js ships a self-contained ES module with its own module runtime. Serve
// it and its matching worker as same-origin assets, including in development.
const libraryUrl = new URL('pdfjs-dist/legacy/build/pdf.min.mjs', import.meta.url).toString();
const workerUrl = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString();

/** Render the saved file into an isolated printable document, including its field appearances. */
export async function createStaffPrintFrame(file: Blob, signal: AbortSignal): Promise<HTMLIFrameElement> {
  const [buffer, pdfjs] = await Promise.all([
    file.arrayBuffer(),
    import(/* webpackIgnore: true */ libraryUrl) as Promise<typeof import('pdfjs-dist')>,
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  signal.throwIfAborted();
  const frame = document.createElement('iframe');
  frame.title = 'Nyomtatási példány';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;left:-200vw;top:0;width:210mm;height:297mm;border:0;pointer-events:none';
  document.body.append(frame);
  const sheet = frame.contentDocument;
  if (!sheet) {
    frame.remove();
    throw new Error('Print document unavailable');
  }
  const loader = pdfjs.getDocument({ data: new Uint8Array(buffer), ownerDocument: sheet, isEvalSupported: false, useSystemFonts: false });
  const cancel = () => { void loader.destroy().catch(() => undefined); };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    const pdf = await loader.promise;
    sheet.title = 'Crown Dental';
    const styles = sheet.createElement('style');
    sheet.head.append(styles);
    for (let index = 1; index <= pdf.numPages; index++) {
      signal.throwIfAborted();
      const page = await pdf.getPage(index);
      const paper = page.getViewport({ scale: 1 });
      if (index === 1) styles.textContent = `
        @page { size: ${paper.width}pt ${paper.height}pt; margin: 0 }
        html, body { margin: 0; padding: 0 }
        canvas { display: block; max-width: 100%; break-inside: avoid }
        canvas + canvas { break-before: page }`;
      // 216 dpi preserves fine print and handwriting lines at the paper's original size.
      const viewport = page.getViewport({ scale: 3 });
      const canvas = sheet.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.width = paper.width + 'pt';
      canvas.style.height = paper.height + 'pt';
      sheet.body.append(canvas);
      await page.render({ canvas, viewport, intent: 'print', annotationMode: pdfjs.AnnotationMode.ENABLE }).promise;
      page.cleanup();
    }
    signal.throwIfAborted();
    return frame;
  } catch (error) {
    frame.remove();
    throw error;
  } finally {
    signal.removeEventListener('abort', cancel);
    await loader.destroy();
  }
}
