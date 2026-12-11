import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        Payless4Laptops
      </Link>
      <nav aria-label="Main" className="site-nav">
        <Link href="/">Home</Link>
        <Link href="/status">Store status</Link>
      </nav>
    </header>
  );
}
