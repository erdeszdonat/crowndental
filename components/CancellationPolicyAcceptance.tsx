'use client';

import { useId, useState } from 'react';
import { CANCELLATION_POLICY_VERSION, cancellationCopy } from '@/lib/cancellationPolicy.mjs';

type Props = {
  locale: 'hu' | 'de' | 'sk' | 'en';
  onChange?: () => void;
};

// The main form validates contacts itself. NFC also uses native constraint validation.
export function readCancellationAcceptance(form: HTMLFormElement) {
  const box = form.elements.namedItem('cancellationPolicyVersion');
  if (!(box instanceof HTMLInputElement)) return null;
  if (!box.checked || box.value !== CANCELLATION_POLICY_VERSION) {
    box.checkValidity();
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'center', behavior: 'instant' });
    return null;
  }
  return box.value;
}

export default function CancellationPolicyAcceptance({ locale, onChange }: Props) {
  const copy = cancellationCopy(locale);
  const id = useId();
  const [invalid, setInvalid] = useState(false);
  const terms = (locale === 'hu' ? '' : '/' + locale) + '/aszf#idopont';

  return (
    <section aria-labelledby={id} className="min-w-0 rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-800 [overflow-wrap:anywhere]">
      <h3 id={id} className="font-semibold text-slate-950">{copy.heading}</h3>
      <div id={id + '-summary'} className="mt-2 space-y-2">
        <p>{copy.request}</p>
        <p>{copy.rule} <strong>{copy.examples}</strong></p>
      </div>
      <a href={terms} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center font-semibold text-sky-800 underline underline-offset-4">
        {copy.link}
      </a>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 border-t border-slate-200 pt-3 font-semibold text-slate-950">
        <input type="checkbox" name="cancellationPolicyVersion" value={CANCELLATION_POLICY_VERSION}
          required autoComplete="off" defaultChecked={false}
          aria-invalid={invalid || undefined}
          aria-describedby={id + '-summary' + (invalid ? ' ' + id + '-error' : '')}
          className="mt-0.5 h-5 w-5 shrink-0 scroll-mt-32 accent-sky-700"
          onInvalid={event => {
            event.currentTarget.setCustomValidity(copy.required);
            setInvalid(true);
          }}
          onChange={event => {
            event.currentTarget.setCustomValidity('');
            setInvalid(false);
            onChange?.();
          }} />
        <span>{copy.accept} *</span>
      </label>
      {invalid && <p id={id + '-error'} role="alert" className="mt-2 text-red-800">{copy.required}</p>}
    </section>
  );
}
