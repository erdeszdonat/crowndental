'use client';

import { useRef, useState, type Ref } from 'react';
import { Download, FilePenLine } from 'lucide-react';
import StaffDocumentEditor from './StaffDocumentEditor';
import { medicalCertificateForm, type StaffFormDefinition } from '@/lib/staffDocuments/formDefinitions';
import { currentClinicMonth, isStaffDocumentMonth, staffDocumentDefinitions } from '@/lib/staffDocuments/catalog';

type DocumentDefinition = (typeof staffDocumentDefinitions)[number];

const sectionClass = 'overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm';
const sectionTitle = 'text-lg font-bold tracking-tight text-slate-900';
const downloadClass = 'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-800 hover:border-sky-300 hover:bg-sky-100 sm:self-center';

function DocumentRow({ item, month, onFill, buttonRef }: {
  item: DocumentDefinition; month?: string; onFill?: () => void; buttonRef?: Ref<HTMLButtonElement>;
}) {
  const available = !item.monthly || (month !== undefined && isStaffDocumentMonth(month));
  const filename = '/api/admin/dokumentumok/' + item.id;
  const href = item.monthly ? filename + '?month=' + encodeURIComponent(month ?? '') : filename;
  const certificate = item.id === 'orvosi-igazolas';

  return (
    <li className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-7">
      <div className="min-w-0">
        <h3 className="font-semibold leading-snug text-slate-900">{item.title}</h3>
        <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-600">{item.description}</p>
      </div>
      {available ? (
        <div className="flex flex-wrap gap-2 sm:justify-end">
          {onFill && <button type="button" onClick={onFill} ref={buttonRef}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-800 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-900">
            <FilePenLine size={17} aria-hidden="true" /> Kitöltés
          </button>}
          <a href={href} download className={downloadClass} aria-label={item.title + (certificate ? ' – Üres PDF letöltése' : ' – PDF letöltése') + (item.monthly ? ', ' + month : '')}>
            <Download size={17} aria-hidden="true" /> {certificate ? 'Üres PDF letöltése' : 'PDF letöltése'}
          </a>
        </div>
      ) : <span aria-disabled="true" className="self-start px-4 py-2 text-sm text-slate-500 sm:self-center">Válasszon hónapot</span>}
    </li>
  );
}

export default function StaffDocuments() {
  const [month, setMonth] = useState(() => currentClinicMonth());
  const [editing, setEditing] = useState<StaffFormDefinition | null>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const valid = isStaffDocumentMonth(month);
  if (editing) return <StaffDocumentEditor definition={editing} onBack={() => {
    setEditing(null);
    requestAnimationFrame(() => editButton.current?.focus());
  }} />;
  return (
    <div className="space-y-5">
      <section className={sectionClass} aria-labelledby="staff-monthly-title">
        <header className="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:px-7">
          <div>
            <h2 id="staff-monthly-title" className={sectionTitle}>Havi dokumentumok</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">A naplók és a címkék a kiválasztott hónapra készülnek.</p>
          </div>
          <div className="min-w-0 shrink-0">
            <label htmlFor="document-month" className="mb-1.5 block text-sm font-semibold text-slate-700">Hónap</label>
            <input id="document-month" name="month" type="month" value={month} onChange={event => setMonth(event.target.value)}
              placeholder="ÉÉÉÉ-HH" required aria-invalid={!valid} aria-describedby={valid ? undefined : 'document-month-error'}
              className="block min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900"/>
          </div>
        </header>
        {!valid && <p id="document-month-error" className="px-5 pt-4 text-sm text-red-700 sm:px-7">Adja meg az évet és a hónapot ÉÉÉÉ-HH formátumban.</p>}
        <ul className="divide-y divide-slate-100">{staffDocumentDefinitions.filter(item => item.monthly).map(item =>
          <DocumentRow key={item.id} item={item} month={month}/>)}</ul>
      </section>
      <section className={sectionClass} aria-labelledby="staff-medical-title">
        <header className="border-b border-slate-200 px-5 py-5 sm:px-7"><h2 id="staff-medical-title" className={sectionTitle}>Orvosi nyomtatvány</h2></header>
        <ul>{staffDocumentDefinitions.filter(item => !item.monthly).map(item =>
          <DocumentRow key={item.id} item={item} buttonRef={editButton} onFill={item.id === medicalCertificateForm.id ? () => setEditing(medicalCertificateForm) : undefined} />)}</ul>
      </section>
      <section className={sectionClass + ' px-5 py-5 sm:px-7'} aria-labelledby="staff-consent-title">
        <h2 id="staff-consent-title" className={sectionTitle}>Beleegyező nyilatkozatok</h2>
        <p className="mt-2 text-sm text-slate-600">Még nincs letölthető beleegyező nyilatkozat.</p>
      </section>
    </div>
  );
}
