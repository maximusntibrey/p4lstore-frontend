import { safeImageUrl } from '@/lib/format';

/** The product picture, or a text placeholder. Alt text is the product name. */
export function ProductImage({
  url,
  name,
  priority = false,
}: {
  url: string | null | undefined;
  name: string;
  priority?: boolean;
}) {
  const src = safeImageUrl(url);
  if (!src) {
    return (
      <div className="product-photo product-photo-empty">
        <span>No photo yet</span>
      </div>
    );
  }
  return (
    <div className="product-photo">
      {/* Pictures come from the backend's own host, so the Next.js image optimiser is not used. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        width={320}
        height={240}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />
    </div>
  );
}
