import type { Metadata, Viewport } from 'next';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/caveat/600.css';
import '@/styles/globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { brand } from '@/brand';
import { getNavCategories } from '@/lib/nav';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  // Relative canonical and Open Graph links resolve against the public origin.
  metadataBase: new URL(siteUrl()),
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: 'Laptops and accessories from Payless4Laptops, with pickup at a branch.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getNavCategories();
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader categories={categories} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
