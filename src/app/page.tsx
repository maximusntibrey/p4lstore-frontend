import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      <h1>Laptops at honest prices</h1>
      <p>
        The online store is being built. Browse by category, check what is in stock and collect at a
        branch will arrive in the next steps.
      </p>
      <p>
        <Link className="button" href="/status">
          Check store status
        </Link>
      </p>
    </>
  );
}
