export type StatusRow = { label: string; ok: boolean; badLabel?: string };

/** Shows each check as text plus a symbol, never colour alone. */
export function StatusView({ rows }: { rows: StatusRow[] }) {
  return (
    <section className="status-card" aria-labelledby="status-heading">
      <h2 id="status-heading">Service checks</h2>
      <ul className="status-list">
        {rows.map((r) => (
          <li key={r.label}>
            <span>{r.label}</span>
            <span className={`pill ${r.ok ? 'ok' : 'bad'}`}>
              <span aria-hidden="true">{r.ok ? '\u2713 ' : '\u2717 '}</span>
              {r.ok ? 'OK' : (r.badLabel ?? 'Unavailable')}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
