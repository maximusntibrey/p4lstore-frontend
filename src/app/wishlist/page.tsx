import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';

// Placeholder until WST2.1 builds the real page; never indexed.
export const revalidate = 60; // header menu categories refresh
export const metadata: Metadata = { title: 'Wishlist', robots: { index: false, follow: false } };

export default function Page() {
  return <ComingSoon title="Wishlist" />;
}
