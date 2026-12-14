import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublicItem, type PublicItemDetail } from '@/api/client';
import { AvailabilityBadge } from '@/components/AvailabilityBadge';
import { JsonLd } from '@/components/JsonLd';
import { ProductImage } from '@/components/ProductImage';
import {
  attributeText,
  availabilityInfo,
  formatPrice,
  humanizeKey,
  isPublicSpecKey,
  safeImageUrl,
} from '@/lib/format';
import { siteUrl } from '@/lib/site';

// Built on first request, then rebuilt in the background at most once a minute.
export const revalidate = 60;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  return /^[1-9]\d{0,8}$/.test(raw) ? Number(raw) : null;
}

async function load(params: Props['params']): Promise<PublicItemDetail | null> {
  const id = parseId((await params).id);
  return id === null ? null : getPublicItem(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await load(params);
  if (!item) return { title: 'Product not found', robots: { index: false, follow: false } };
  return {
    title: item.seo_title || item.name,
    description: item.seo_description || undefined,
    alternates: { canonical: `${siteUrl()}/products/${item.id}` },
    openGraph: { title: item.seo_title || item.name, type: 'website' },
  };
}

export default async function ProductPage({ params }: Props) {
  const item = await load(params);
  if (!item) notFound();

  const url = `${siteUrl()}/products/${item.id}`;
  const images = (item.image_urls?.length ? item.image_urls : [item.image_url])
    .map(safeImageUrl)
    .filter((u): u is string => Boolean(u))
    .map((u) => (u.startsWith('/') ? `${siteUrl()}${u}` : u));
  const product: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    sku: item.sku,
    url,
    category: item.category.name,
  };
  if (item.description) product.description = item.description;
  if (images.length) product.image = images;
  if (item.max_price) {
    product.offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'GHS',
      price: item.max_price,
      availability: availabilityInfo(item.availability).schema,
    };
  }
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Laptops', item: `${siteUrl()}/products` },
      {
        '@type': 'ListItem',
        position: 2,
        name: item.category.name,
        item: `${siteUrl()}/categories/${item.category.id}`,
      },
      { '@type': 'ListItem', position: 3, name: item.name },
    ],
  };
  const specs = Object.entries(item.attributes ?? {})
    .filter(([key]) => key !== 'name' && isPublicSpecKey(key))
    .map(([key, value]) => [humanizeKey(key), attributeText(value)] as const)
    .filter((row): row is readonly [string, string] => row[1] !== null);

  return (
    <article>
      <JsonLd data={product} />
      <JsonLd data={breadcrumb} />
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <ol>
          <li>
            <Link href="/products">Laptops</Link>
          </li>
          <li>
            <Link href={`/categories/${item.category.id}`}>{item.category.name}</Link>
          </li>
          <li aria-current="page">{item.name}</li>
        </ol>
      </nav>
      <div className="product-detail">
        <ProductImage url={item.image_url} name={item.name} priority />
        <div>
          <h1>{item.name}</h1>
          <p className="muted">SKU {item.sku}</p>
          <p className="price big">{formatPrice(item.max_price)}</p>
          <p>
            <AvailabilityBadge availability={item.availability} />
          </p>
          {item.description ? <p className="description">{item.description}</p> : null}
        </div>
      </div>

      <h2>Availability by branch</h2>
      <p className="muted">
        Collect in store. Prices are the maximum price at each branch; stock changes during the day.
      </p>
      <div className="table-wrap">
        <table aria-label="Availability by branch">
          <thead>
            <tr>
              <th scope="col">Branch</th>
              <th scope="col">Availability</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            {item.branches.map((b) => (
              <tr key={b.branch_id}>
                <th scope="row">{b.branch_name}</th>
                <td>
                  <AvailabilityBadge availability={b.availability} />
                </td>
                <td>{formatPrice(b.max_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <Link href="/branches">Find a branch</Link>
      </p>

      {specs.length > 0 ? (
        <>
          <h2>Details</h2>
          <dl className="specs">
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
    </article>
  );
}
