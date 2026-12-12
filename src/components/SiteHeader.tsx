import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        Payless4Laptops
      </Link>
      <nav aria-label="Main" className="site-nav">
        <Link href="/products">Laptops</Link>
        <Link href="/categories">Categories</Link>
        <Link href="/branches">Find a branch</Link>
      </nav>
      <form
        action="/products"
        method="get"
        role="search"
        aria-label="Site search"
        className="header-search"
      >
        <label htmlFor="site-search" className="visually-hidden">
          Search products
        </label>
        <input
          id="site-search"
          name="q"
          type="search"
          maxLength={100}
          placeholder="Search laptops"
        />
        <button type="submit" className="button">
          Search
        </button>
      </form>
    </header>
  );
}
