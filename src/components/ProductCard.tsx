import Link from 'next/link';
import type { PublicItem } from '@/api/client';
import { formatPrice } from '@/lib/format';
import { AvailabilityBadge } from './AvailabilityBadge';
import { Badge } from './ui/Badge';
import { ProductImage } from './ProductImage';

export function ProductCard({
  item,
  headingLevel = 2,
  badge,
}: {
  item: PublicItem;
  headingLevel?: 2 | 3;
  /** Optional label such as "New" or "Best seller" (flags arrive with BST6.1). */
  badge?: string;
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  const name = item.name ?? `Product ${item.id}`;
  return (
    <li className="product-card">
      <div className="product-card__media">
        {badge ? (
          <span className="product-card__badge">
            <Badge>{badge}</Badge>
          </span>
        ) : null}
        <ProductImage url={item.image_url} name={name} />
      </div>
      <p className="product-card__category">{item.category.name}</p>
      <Heading>
        <Link href={`/products/${item.id}`}>{name}</Link>
      </Heading>
      <p className="price">{formatPrice(item.max_price)}</p>
      <p>
        <AvailabilityBadge availability={item.availability} />
      </p>
    </li>
  );
}
