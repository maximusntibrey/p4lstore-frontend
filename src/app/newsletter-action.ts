'use server';

import { subscribeToNewsletter, type NewsletterResult } from '@/lib/newsletter';

/** Server action behind the footer form: the browser never talks to the backend. */
export async function subscribeAction(email: string): Promise<NewsletterResult> {
  return subscribeToNewsletter(String(email ?? ''));
}
