import type { ReactNode } from 'react';

type Tone = 'orange' | 'navy' | 'soft' | 'success';

/** Small pill label ("New", "Best seller"). The words carry the meaning, never the colour alone. */
export function Badge({ tone = 'orange', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
