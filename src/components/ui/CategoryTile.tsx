import Link from 'next/link';
import { Icon } from './Icon';

/** Rounded category tile: picture (when the CMS supplies one) or an icon, the name and the item count. */
export function CategoryTile({
  href,
  name,
  count,
  imageUrl,
  icon = 'laptop',
}: {
  href: string;
  name: string;
  count?: number;
  imageUrl?: string | null;
  icon?: string;
}) {
  return (
    <li className="category-tile">
      <Link href={href}>
        <span className="category-tile__media">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="" width={72} height={72} loading="lazy" decoding="async" />
          ) : (
            <Icon name={icon} size={32} />
          )}
        </span>
        <span className="category-tile__name">{name}</span>
        {count !== undefined ? (
          <span className="category-tile__count">
            {count} {count === 1 ? 'product' : 'products'}
          </span>
        ) : null}
      </Link>
    </li>
  );
}
