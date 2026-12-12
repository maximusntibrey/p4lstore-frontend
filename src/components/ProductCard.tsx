import Link from 'next/link';
import type { PublicItem } from '@/api/client';
import { formatPrice } from '@/lib/format';
import { AvailabilityBadge } from './AvailabilityBadge';
import { ProductImage } from './ProductImage';

export function ProductCard({
  item,
  headingLevel = 2,
}: {
  item: PublicItem;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  const name = item.name ?? `Product ${item.id}`;
  return (
    <li className="product-card">
      <ProductImage url={item.image_url} name={name} />
      <Heading>
        <Link href={`/products/${item.id}`}>{name}</Link>
      </Heading>
      <p className="muted">{item.category.name}</p>
      <p className="price">{formatPrice(item.max_price)}</p>
      <p>
        <AvailabilityBadge availability={item.availability} />
      </p>
    </li>
  );
}
