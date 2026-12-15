import type { Metadata } from 'next';
import { isApproved, legalPage, type LegalPage } from '@/content/legal';
import { brand } from '@/brand';

/** Metadata for a legal page: a draft is never indexed or followed; an approved page is canonical. */
export function legalMetadata(slug: LegalPage['slug']): Metadata {
  const page = legalPage(slug);
  const approved = isApproved(page);
  return {
    title: page.title,
    description: page.summary,
    alternates: { canonical: `/${page.slug}` },
    robots: approved ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export function LegalPageView({ page }: { page: LegalPage }) {
  const approved = isApproved(page);
  return (
    <article className="legal">
      {approved ? null : (
        <div className="notice legal__draft" role="note" data-testid="draft-banner">
          <strong>DRAFT, not yet approved.</strong> This text is a working draft for {brand.name}.
          It has not been reviewed by a lawyer, is not legal advice, and items in [brackets] are
          still to be filled in. Do not rely on it.
        </div>
      )}
      <h1>{page.title}</h1>
      <p className="lead">{page.summary}</p>
      {page.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.paragraphs?.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {s.list ? (
            <ul>
              {s.list.map((li) => (
                <li key={li}>{li}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </article>
  );
}
