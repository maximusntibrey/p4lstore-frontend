import { jsonLdText } from '@/lib/format';

/** Structured data as a text child (no raw HTML injection); `jsonLdText` escapes `<`, `>` and `&`. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json">{jsonLdText(data)}</script>;
}
