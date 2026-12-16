'use client';

import { useId, type FormEvent } from 'react';
import { CANCELLATION_POLICY_VERSION, cancellationCopy } from '@/lib/cancellationPolicy.mjs';

const acceptanceName = 'cancellationPolicyVersion';

// Both clicking the final button and pressing Enter in a field use this submitter.
// Advancing to the contact step or submitting without a button cannot record acceptance.
export function readCancellationAcceptance(event: FormEvent<HTMLFormElement>) {
  const button = (event.nativeEvent as SubmitEvent).submitter;
  if (!(button instanceof HTMLButtonElement) || button.form !== event.currentTarget ||
      button.type !== 'submit' || button.name !== acceptanceName ||
      button.value !== CANCELLATION_POLICY_VERSION || button.matches(':disabled')) {
    event.currentTarget.querySelector<HTMLButtonElement>(`button[name="${acceptanceName}"]`)?.focus();
    return null;
  }
  return button.value;
}

export function useCancellationSubmit(locale: 'hu' | 'de' | 'sk' | 'en') {
  const id = useId();
  const copy = cancellationCopy(locale);
  const terms = (locale === 'hu' ? '' : '/' + locale) + '/aszf#idopont';

  return {
    buttonProps: { name: acceptanceName, value: CANCELLATION_POLICY_VERSION, 'aria-describedby': id },
    label: copy.submit,
    notice: (
      <p id={id} className="min-w-0 text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere]">
        {copy.beforeLink}
        <a href={terms} target="_blank" rel="noopener noreferrer"
          className="font-semibold text-sky-800 underline underline-offset-4">
          {copy.shortLink}
        </a>{copy.afterLink}
      </p>
    ),
  };
}
