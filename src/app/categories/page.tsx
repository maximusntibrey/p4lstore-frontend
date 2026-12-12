import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicCategories } from '@/api/client';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse the Payless4Laptops catalogue by category.',
  alternates: { canonical: '/categories' },
};

export default async function CategoriesPage() {
  const categories = await getPublicCategories();
  return (
    <>
      <h1>Categories</h1>
      {categories.length === 0 ? (
        <p>There are no categories to show yet.</p>
      ) : (
        <ul className="category-list" aria-label="Categories">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/categories/${c.id}`}>
                <span className="name">{c.name}</span>
                <span className="muted">
                  {c.item_count} {c.item_count === 1 ? 'product' : 'products'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
