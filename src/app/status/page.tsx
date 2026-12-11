import type { Metadata } from 'next';
import { getHealth } from '@/api/client';
import { apiMode } from '@/config';
import { StatusView, type StatusRow } from '@/components/StatusView';

export const metadata: Metadata = { title: 'Store status' };
export const dynamic = 'force-dynamic';

export default async function StatusPage() {
  let api = false;
  let database = false;
  try {
    const h = await getHealth();
    api = h.status === 'ok';
    database = h.database === 'ok';
  } catch {
    // Reported as Unavailable below; the cause is not shown to visitors.
  }
  const production = process.env.NODE_ENV === 'production';
  // Production: one simple verdict; no data-source or internal API/database detail.
  const rows: StatusRow[] = production
    ? [{ label: 'Store', ok: api && database, badLabel: 'Degraded' }]
    : [
        { label: 'Storefront', ok: true },
        { label: 'Store API', ok: api },
        { label: 'Database', ok: database },
      ];
  return (
    <>
      <h1>Store status</h1>
      {!production && (
        <p>Data source: {apiMode() === 'mock' ? 'sample data (mock mode)' : 'live API'}.</p>
      )}
      <StatusView rows={rows} />
    </>
  );
}
