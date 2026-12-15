'use client';

import { useId, useState } from 'react';
import { subscribeAction } from '@/app/newsletter-action';
import { validateEmail, type NewsletterResult } from '@/lib/newsletter';
import { Button } from './ui/Button';

type State =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; message: string };

/**
 * Footer newsletter form. Validates in the browser (and again on the server in `subscribeToNewsletter`),
 * then submits through `subscribe` (a server action; tests pass a stub). Errors and the thank-you are
 * announced to screen readers.
 */
export function NewsletterForm({
  subscribe = subscribeAction,
}: {
  subscribe?: (email: string) => Promise<NewsletterResult>;
}) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problem = validateEmail(email);
    if (problem) {
      setState({ kind: 'error', message: problem });
      return;
    }
    setState({ kind: 'sending' });
    try {
      const res = await subscribe(email.trim());
      if (res.ok) {
        setState({ kind: 'done', message: res.message });
        setEmail('');
      } else {
        setState({ kind: 'error', message: res.message });
      }
    } catch {
      setState({ kind: 'error', message: 'Something went wrong. Please try again.' });
    }
  }

  const error = state.kind === 'error' ? state.message : null;
  return (
    <form className="newsletter" onSubmit={onSubmit} noValidate aria-label="Newsletter">
      <label htmlFor={`${id}-email`}>Email address</label>
      <div className="newsletter__row">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          placeholder="you@example.com"
          maxLength={254}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-msg`}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" disabled={state.kind === 'sending'}>
          {state.kind === 'sending' ? 'Sending' : 'Subscribe'}
        </Button>
      </div>
      <p id={`${id}-msg`} className="newsletter__msg" role={error ? 'alert' : 'status'}>
        {error ?? (state.kind === 'done' ? state.message : '')}
      </p>
    </form>
  );
}
