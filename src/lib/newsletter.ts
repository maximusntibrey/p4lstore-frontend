// Newsletter sign-up. The only module that knows how a sign-up is sent, so the real call (BST6.2, with
// double opt-in by email) replaces `send` and nothing else changes. Until then mock mode accepts the
// address without storing it and real mode reports that sign-up is not open.
import { apiMode } from '@/config';

export type NewsletterResult =
  { ok: true; message: string } | { ok: false; code: 'invalid' | 'unavailable'; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns an error message, or null when the address looks valid. Runs in the browser and on the server. */
export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Enter your email address.';
  if (v.length > 254 || !EMAIL.test(v)) return 'Enter an email address like name@example.com.';
  return null;
}

export async function subscribeToNewsletter(email: string): Promise<NewsletterResult> {
  const error = validateEmail(email);
  if (error) return { ok: false, code: 'invalid', message: error };
  if (apiMode() === 'mock') {
    // Sample mode: nothing is stored or sent.
    return { ok: true, message: 'Thank you. Check your inbox to confirm your sign-up.' };
  }
  // Real mode: the backend newsletter API arrives with BST6.2.
  return {
    ok: false,
    code: 'unavailable',
    message: 'Sign-up is not open yet. Please try again soon.',
  };
}
