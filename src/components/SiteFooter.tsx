import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>Payless4Laptops online store. Reserve online and collect at a branch.</p>
      <nav aria-label="Footer" className="footer-nav">
        <Link href="/products">Laptops</Link>
        <Link href="/categories">Categories</Link>
        <Link href="/branches">Find a branch</Link>
        <Link href="/status">Store status</Link>
      </nav>
    </footer>
  );
}
