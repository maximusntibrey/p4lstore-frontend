import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicBranches, isBusy, type PublicBranches } from '@/api/client';
import { BusyNotice } from '@/components/BusyNotice';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Find a branch',
  description: 'Payless4Laptops branches where you can collect your laptop.',
  alternates: { canonical: '/branches' },
};

export default async function BranchesPage() {
  let branches: PublicBranches = [];
  let busy = false;
  try {
    branches = await getPublicBranches();
  } catch (e) {
    if (!isBusy(e)) throw e;
    busy = true;
  }
  return (
    <>
      <h1>Find a branch</h1>
      <p>Choose a branch to see the laptops available there. You collect your order in store.</p>
      {busy ? (
        <BusyNotice />
      ) : branches.length === 0 ? (
        <p>There are no branches to show yet.</p>
      ) : (
        <ul className="branch-list" aria-label="Branches">
          {branches.map((b) => (
            <li key={b.id}>
              <Link href={`/products?branch_id=${b.id}&in_stock=true`}>
                <span className="name">{b.name}</span>
                <span className="muted">Branch code {b.code}. See laptops in stock here.</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
