'use client';

import { useEffect, useRef, useState } from 'react';

interface PreparedDocument {
  file: Blob;
  url: string;
  frame?: HTMLIFrameElement;
}

function discard(prepared: PreparedDocument | null) {
  if (!prepared) return;
  prepared.frame?.remove();
  URL.revokeObjectURL(prepared.url);
}

function download(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
}

export function useStaffDocumentOutput() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const operation = useRef<AbortController | null>(null);
  const prepared = useRef<PreparedDocument | null>(null);

  useEffect(() => () => {
    operation.current?.abort();
    discard(prepared.current);
  }, []);

  function clearOutput() {
    operation.current?.abort();
    operation.current = null;
    discard(prepared.current);
    prepared.current = null;
    setOutput(null);
    setError('');
    setBusy(false);
  }

  function begin() {
    const controller = new AbortController();
    operation.current = controller;
    setBusy(true);
    setError('');
    return controller;
  }

  function finish(controller: AbortController) {
    if (operation.current !== controller) return;
    operation.current = null;
    setBusy(false);
  }

  async function print(file: PreparedDocument, signal: AbortSignal) {
    try {
      if (!file.frame) {
        const { createStaffPrintFrame } = await import('@/lib/staffDocuments/printFrame');
        signal.throwIfAborted();
        file.frame = await createStaffPrintFrame(file.file, signal);
      }
      if (signal.aborted) { file.frame.remove(); return; }
      const printWindow = file.frame.contentWindow;
      if (!printWindow) throw new Error();
      printWindow.print();
    } catch {
      if (!signal.aborted) setError('A nyomtatás újrapróbálható, vagy a letöltött PDF-ből is elindítható.');
    }
  }

  async function submit(templateUrl: string, filename: string, values: Readonly<Record<string, string>>) {
    if (operation.current) return;
    clearOutput();
    const controller = begin();
    const { signal } = controller;
    try {
      // Only the blank master is fetched. Patient values and the completed file stay in this browser.
      const [response, { fillStaffPdf, StaffPdfFieldError }] = await Promise.all([
        fetch(templateUrl, { cache: 'no-store', credentials: 'same-origin', signal }),
        import('@/lib/staffDocuments/fillPdf'),
      ]);
      signal.throwIfAborted();
      if (response.status === 401 || response.status === 428) {
        setError('A munkamenet lejárt. Jelentkezzen be újra egy másik lapon, majd itt próbálja újra a mentést.');
        return;
      }
      if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) throw new Error();
      const template = new Uint8Array(await response.arrayBuffer());
      let bytes: Uint8Array<ArrayBuffer>;
      try {
        bytes = await fillStaffPdf(template, values);
      } catch (cause) {
        if (!(cause instanceof StaffPdfFieldError)) throw cause;
        if (!signal.aborted) setError(cause.message);
        return;
      }
      signal.throwIfAborted();
      const file = new Blob([bytes], { type: 'application/pdf' });
      const result = { file, url: URL.createObjectURL(file) };
      prepared.current = result;
      setOutput(result.url);
      download(result.url, filename);
      await print(result, signal);
    } catch {
      if (!signal.aborted) setError('A PDF mentése nem sikerült. A beírt adatok itt maradtak, próbálja újra.');
    } finally {
      finish(controller);
    }
  }

  async function printAgain() {
    if (!prepared.current || operation.current) return;
    const controller = begin();
    try {
      await print(prepared.current, controller.signal);
    } finally {
      finish(controller);
    }
  }

  return { submit, busy, error, output, clearOutput, printAgain };
}
