import type { Metadata, Viewport } from 'next';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@/styles/globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  // Relative canonical and Open Graph links resolve against the public origin.
  metadataBase: new URL(siteUrl()),
  title: { default: 'Payless4Laptops', template: '%s | Payless4Laptops' },
  description: 'Laptops and accessories from Payless4Laptops, with pickup at a branch.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
