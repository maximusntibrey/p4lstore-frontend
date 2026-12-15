import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { PublicItem } from '@/api/client';
import { benefits } from '@/brand';
import { ProductCard } from '@/components/ProductCard';
import { BenefitItem } from '@/components/ui/BenefitItem';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CategoryTile } from '@/components/ui/CategoryTile';
import { SectionHeader } from '@/components/ui/SectionHeader';

// Design review page (XST6.0): every shared component in one place. Development and test only: a
// production build answers 404, so it is never public.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Style guide',
  robots: { index: false, follow: false },
};

const SAMPLE = (id: number, name: string, availability: PublicItem['availability']) =>
  ({
    id,
    name,
    category: { id: 1, name: 'Sample category' },
    max_price: '4250.00',
    image_url: null,
    availability,
  }) as unknown as PublicItem;

const SWATCHES = [
  ['Orange', 'var(--orange)'],
  ['Orange hover', 'var(--orange-hover)'],
  ['Orange text (AA)', 'var(--orange-text)'],
  ['Orange tint', 'var(--orange-tint)'],
  ['Navy', 'var(--navy)'],
  ['Navy 2', 'var(--navy-2)'],
  ['Page', 'var(--page)'],
  ['Peach', 'var(--peach)'],
  ['Blue tint', 'var(--blue-tint)'],
  ['Grey tint', 'var(--grey-tint)'],
  ['Border', 'var(--border)'],
] as const;

export default function StyleGuidePage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <>
      <h1>Style guide</h1>
      <p className="lead">Shared design pieces for the storefront. Development only.</p>

      <section aria-labelledby="sg-colours">
        <SectionHeader id="sg-colours" title="Colours" eyebrow="Tokens" />
        <ul className="swatches">
          {SWATCHES.map(([name, value]) => (
            <li key={name}>
              <span className="swatch" style={{ background: value }} />
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sg-buttons">
        <SectionHeader id="sg-buttons" title="Buttons and badges" eyebrow="Controls" />
        <div className="sg-row">
          <Button>Primary</Button>
          <Button variant="dark">Dark</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="lg" href="/products">
            Large link
          </Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="sg-row">
          <Badge>New</Badge>
          <Badge tone="navy">Best seller</Badge>
          <Badge tone="soft">Refurbished</Badge>
          <Badge tone="success">In stock</Badge>
        </div>
      </section>

      <section aria-labelledby="sg-cats">
        <SectionHeader
          id="sg-cats"
          title="Shop by category"
          eyebrow="Category tiles"
          link={{ href: '/categories', label: 'View all' }}
        />
        <ul className="category-grid" aria-label="Sample categories">
          <CategoryTile href="/categories/1" name="Sample category one" count={12} />
          <CategoryTile href="/categories/2" name="Sample category two" count={1} icon="store" />
          <CategoryTile
            href="/categories/3"
            name="Sample category three"
            count={0}
            icon="headset"
          />
        </ul>
      </section>

      <section aria-labelledby="sg-products">
        <SectionHeader id="sg-products" title="Product cards" eyebrow="Catalogue" />
        <ul className="product-grid" aria-label="Sample products">
          <ProductCard
            item={SAMPLE(1, 'Sample laptop 14 inch', 'in_stock')}
            headingLevel={3}
            badge="New"
          />
          <ProductCard item={SAMPLE(2, 'Sample laptop 15 inch', 'few')} headingLevel={3} />
          <ProductCard item={SAMPLE(3, 'Sample laptop 16 inch', 'out_of_stock')} headingLevel={3} />
        </ul>
      </section>

      <section aria-labelledby="sg-benefits">
        <SectionHeader id="sg-benefits" title="Why shop with us" eyebrow="Benefits" />
        <ul className="benefit-grid" aria-label="Benefits">
          {benefits.map((b) => (
            <BenefitItem key={b.title} icon={b.icon} title={b.title} text={b.text} />
          ))}
        </ul>
      </section>
    </>
  );
}
