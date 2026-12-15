import Link from 'next/link';
import { brand, contact, footerColumns, social } from '@/brand';
import { NewsletterForm } from './NewsletterForm';
import { Icon } from './ui/Icon';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <svg
        className="footer-wave"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 64V32C180 0 360 0 540 24s360 40 540 24 270-40 360-24v40Z" />
      </svg>
      <div className="footer-body">
        <div className="container footer-grid">
          <section className="footer-about" aria-labelledby="footer-brand">
            <h2 id="footer-brand">{brand.name}</h2>
            <p>{brand.blurb}</p>
            <ul className="footer-social" aria-label="Social media">
              {social
                .filter((s) => s.url)
                .map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.name} (opens in a new tab)`}
                    >
                      <Icon name={s.icon} size={20} />
                    </a>
                  </li>
                ))}
            </ul>
          </section>

          {footerColumns.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="footer-col">
              <h2>{col.heading}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} prefetch={false}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <section className="footer-col" aria-labelledby="footer-contact">
            <h2 id="footer-contact">Contact</h2>
            <ul className="footer-contact">
              <li>
                <Icon name="phone" size={18} />
                <span>{contact.phone}</span>
              </li>
              <li>
                <Icon name="mail" size={18} />
                <span>{contact.email}</span>
              </li>
              <li>
                <Icon name="pin" size={18} />
                <span>{contact.address}</span>
              </li>
              <li>
                <span>{contact.hours}</span>
              </li>
            </ul>
          </section>

          <section className="footer-news" aria-labelledby="footer-news-h">
            <h2 id="footer-news-h">Get news and offers</h2>
            <p>New arrivals and offers by email. Unsubscribe any time.</p>
            <NewsletterForm />
          </section>
        </div>
        <div className="container footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {brand.name}. Prices in {brand.currency}.
          </p>
          <Link href="/status" prefetch={false}>
            Store status
          </Link>
        </div>
      </div>
    </footer>
  );
}
