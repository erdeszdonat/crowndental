'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, FilePenLine, LoaderCircle, Printer } from 'lucide-react';
import type { StaffFormDefinition } from '@/lib/staffDocuments/formDefinitions';
import { useStaffDocumentOutput } from './useStaffDocumentOutput';
import styles from './staff-document-editor.module.css';

type Props = {
  definition: StaffFormDefinition;
  onBack: () => void;
};

function Editor({ definition, onBack }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const { submit, busy, error, output, clearOutput, printAgain } = useStaffDocumentOutput();
  const prefix = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const hasUnsavedInput = !output && Object.values(values).some(Boolean);
  const busyLabel = output ? 'Nyomtatás megnyitása…' : 'PDF készítése…';

  useEffect(() => {
    const heading = titleRef.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);

  useEffect(() => {
    if (!hasUnsavedInput) return;
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [hasUnsavedInput]);

  function returnToLibrary() {
    if (!hasUnsavedInput || window.confirm('Visszalép a dokumentumokhoz? A még nem mentett adatok elvesznek.')) onBack();
  }

  function edit(name: string, value: string) {
    clearOutput();
    setValues(previous => ({ ...previous, [name]: value }));
  }

  return (
    <article className={styles.workspace} aria-labelledby={prefix + '-title'}>
      <button className={styles.back} type="button" onClick={returnToLibrary} disabled={busy}>
        <ArrowLeft size={17} aria-hidden="true" /> Vissza a dokumentumokhoz
      </button>
      <form className={styles.sheet} aria-labelledby={prefix + '-title'} autoComplete="off" spellCheck={false}
        onSubmit={event => {
          event.preventDefault();
          if (!busy) void submit(definition.templateUrl, definition.filename, values);
        }}>
        <header className={styles.header}>
          <span className={styles.documentIcon} aria-hidden="true"><FilePenLine size={25} strokeWidth={1.6} /></span>
          <div>
            <h2 id={prefix + '-title'} ref={titleRef} tabIndex={-1} className={styles.title}>{definition.title}</h2>
            <p>Bármely mező üresen hagyható.</p>
          </div>
        </header>
        {definition.sections.map((section, index) => {
          const sectionId = prefix + '-section-' + index;
          return (
            <section key={sectionId} className={styles.section} aria-labelledby={sectionId}>
              <h3 id={sectionId}>{section.title}</h3>
              <div className={styles.fields}>
                {section.fields.map(field => {
                  const id = prefix + '-' + field.name;
                  const control = {
                    id, name: field.name, value: values[field.name] ?? '', disabled: busy,
                    inputMode: field.inputMode, placeholder: field.placeholder,
                  };
                  return (
                    <div className={styles.field} key={field.name} data-width={field.width}>
                      <label htmlFor={id}>{field.label}</label>
                      {field.type === 'textarea'
                        ? <textarea {...control} rows={5} onChange={event => edit(field.name, event.target.value)} />
                        : <input {...control} type="text" onChange={event => edit(field.name, event.target.value)} />}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        <footer className={styles.footer}>
          <div className={styles.actionRow}>
            {definition.printNote && <p className={styles.printNote}>{definition.printNote}</p>}
            <button type="submit" className={styles.primary} disabled={busy} aria-busy={busy}>
              {busy ? <LoaderCircle aria-hidden="true" size={18} className={styles.spinner} /> : <Printer size={18} aria-hidden="true" />}
              {busy ? busyLabel : 'Mentés és nyomtatás'}
            </button>
          </div>
          {error && <p role="alert" className={styles.error}><AlertCircle size={18} aria-hidden="true" /> {error}</p>}
          {output && <div className={styles.result}>
            <p role="status"><CheckCircle2 size={18} aria-hidden="true" /> A PDF elkészült.</p>
            <div className={styles.alternatives}>
              <a href={output} download={definition.filename}><Download size={16} aria-hidden="true" /> PDF letöltése</a>
              <button type="button" onClick={printAgain} disabled={busy}><Printer size={16} aria-hidden="true" /> Nyomtatás újra</button>
            </div>
          </div>}
        </footer>
      </form>
    </article>
  );
}

export default function StaffDocumentEditor(props: Props) {
  return <Editor key={props.definition.id} {...props} />;
}
