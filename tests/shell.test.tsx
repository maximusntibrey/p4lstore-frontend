import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { brand } from '@/brand';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { NewsletterForm } from '@/components/NewsletterForm';
import { LegalPageView, legalMetadata } from '@/components/LegalPageView';
import { ComingSoon } from '@/components/ComingSoon';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CategoryTile } from '@/components/ui/CategoryTile';
import { BenefitItem } from '@/components/ui/BenefitItem';
import { Icon } from '@/components/ui/Icon';
import { LEGAL_PAGES, isApproved, legalPage, type LegalPage } from '@/content/legal';
import { subscribeToNewsletter, validateEmail } from '@/lib/newsletter';
import { getNavCategories } from '@/lib/nav';
import sitemap from '@/app/sitemap';
import StyleGuidePage from '@/app/styleguide/page';

const CATS = [
  { id: 1, name: 'Category One' },
  { id: 2, name: 'Category Two' },
];

describe('SiteHeader', () => {
  it('shows brand, nav, search, account, wishlist and cart with accessible names and no axe violations', async () => {
    const { container } = render(<SiteHeader categories={CATS} />);
    expect(screen.getByRole('link', { name: brand.name }).getAttribute('href')).toBe('/');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
    expect(screen.getByRole('search', { name: 'Site search' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Account' }).getAttribute('href')).toBe('/account');
    expect(screen.getByRole('link', { name: 'Wishlist, 0 items' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows count badges and says the count in the link name', () => {
    render(<SiteHeader cartCount={3} wishlistCount={1} />);
    expect(screen.getByRole('link', { name: 'Cart, 3 items' }).textContent).toContain('3');
    expect(screen.getByRole('link', { name: 'Wishlist, 1 item' }).textContent).toContain('1');
  });

  it('caps a large count', () => {
    render(<SiteHeader cartCount={250} />);
    expect(screen.getByRole('link', { name: 'Cart, 250 items' }).textContent).toContain('99+');
  });

  it('Categories dropdown lists the catalogue, opens and closes with the keyboard', async () => {
    const user = userEvent.setup();
    const { container } = render(<SiteHeader categories={CATS} />);
    const trigger = screen.getByRole('button', { name: 'Categories' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Category One' })).toBeNull();
    await user.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('link', { name: 'All categories' }).getAttribute('href')).toBe(
      '/categories',
    );
    expect(screen.getByRole('link', { name: 'Category Two' }).getAttribute('href')).toBe(
      '/categories/2',
    );
    expect(await axe(container)).toHaveNoViolations();
    await user.keyboard('{Escape}');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('opens by keyboard (Enter) and closes when a link is chosen', async () => {
    const user = userEvent.setup();
    render(<SiteHeader categories={CATS} />);
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Categories' }));
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('link', { name: 'Category One' }));
    expect(screen.getByRole('button', { name: 'Categories' }).getAttribute('aria-expanded')).toBe(
      'false',
    );
  });

  it('closes the dropdown on an outside click', async () => {
    const user = userEvent.setup();
    render(
      <>
        <SiteHeader categories={CATS} />
        <p>elsewhere</p>
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Categories' }));
    await user.click(screen.getByText('elsewhere'));
    expect(screen.getByRole('button', { name: 'Categories' }).getAttribute('aria-expanded')).toBe(
      'false',
    );
  });

  it('mobile drawer toggles with the menu button and closes with Escape, returning focus', async () => {
    const user = userEvent.setup();
    const { container } = render(<SiteHeader categories={CATS} />);
    const burger = screen.getByRole('button', { name: 'Open menu' });
    expect(burger.getAttribute('aria-expanded')).toBe('false');
    expect(container.querySelector('#primary-nav')?.className).not.toContain('is-open');
    await user.click(burger);
    const opened = screen.getByRole('button', { name: 'Close menu' });
    expect(opened.getAttribute('aria-expanded')).toBe('true');
    expect(opened.getAttribute('aria-controls')).toBe('primary-nav');
    expect(container.querySelector('#primary-nav')?.className).toContain('is-open');
    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByRole('link', { name: 'Laptops' }));
    expect(container.querySelector('#primary-nav')?.className).not.toContain('is-open');
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.keyboard('{Escape}');
    expect(container.querySelector('#primary-nav')?.className).not.toContain('is-open');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open menu' }));
  });

  it('search submits a plain GET form to /products', () => {
    render(<SiteHeader />);
    const form = screen.getByRole('search', { name: 'Site search' }) as HTMLFormElement;
    expect(form.getAttribute('action')).toBe('/products');
    expect(form.method).toBe('get');
    expect((screen.getByLabelText('Search products') as HTMLInputElement).name).toBe('q');
  });
});

describe('getNavCategories', () => {
  it('returns the catalogue categories', async () => {
    const cats = await getNavCategories();
    expect(cats.length).toBeGreaterThan(0);
    expect(Object.keys(cats[0]).sort()).toEqual(['id', 'name']);
  });
  it('returns an empty menu when the API fails, never throws', async () => {
    server.use(
      http.get('*/api/v1/public/categories/', () => new HttpResponse(null, { status: 503 })),
    );
    expect(await getNavCategories()).toEqual([]);
  });
});

describe('SiteFooter', () => {
  it('has labelled link groups, contact, social links that open safely, the wave and no axe violations', async () => {
    const { container } = render(<SiteFooter />);
    const shop = screen.getByRole('navigation', { name: 'Shop' });
    expect(within(shop).getByRole('link', { name: 'Find a branch' })).toBeTruthy();
    const legal = screen.getByRole('navigation', { name: 'Help and legal' });
    for (const [name, href] of [
      ['Returns and warranty', '/returns'],
      ['Terms of sale', '/terms'],
      ['Privacy', '/privacy'],
      ['Cookies', '/cookies'],
    ]) {
      expect(within(legal).getByRole('link', { name }).getAttribute('href')).toBe(href);
    }
    for (const a of screen.getByRole('list', { name: 'Social media' }).querySelectorAll('a')) {
      expect(a.getAttribute('rel')).toContain('noopener');
      expect(a.getAttribute('aria-label')).toMatch(/opens in a new tab/);
    }
    expect(container.querySelector('.footer-wave')?.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('form', { name: 'Newsletter' })).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('newsletter validation (lib)', () => {
  it('accepts normal addresses and rejects the rest with a plain message', () => {
    expect(validateEmail('a@b.co')).toBeNull();
    expect(validateEmail('  name@example.com ')).toBeNull();
    expect(validateEmail('')).toMatch(/Enter your email/);
    expect(validateEmail('   ')).toMatch(/Enter your email/);
    for (const bad of [
      'plain',
      'a@b',
      'a b@c.com',
      '@x.com',
      'a@@b.com',
      `${'a'.repeat(250)}@b.com`,
    ]) {
      expect(validateEmail(bad), bad).toMatch(/like name@example.com/);
    }
  });
  it('mock mode accepts a valid address; invalid is refused again on the server', async () => {
    vi.stubEnv('STORE_API_MODE', 'mock');
    expect((await subscribeToNewsletter('a@b.com')).ok).toBe(true);
    const bad = await subscribeToNewsletter('nope');
    expect(bad).toMatchObject({ ok: false, code: 'invalid' });
    vi.unstubAllEnvs();
  });
  it('real mode reports sign-up as not open until BST6.2 (never pretends it worked)', async () => {
    vi.stubEnv('STORE_API_MODE', 'real');
    vi.stubEnv('NODE_ENV', 'test');
    const res = await subscribeToNewsletter('a@b.com');
    expect(res).toMatchObject({ ok: false, code: 'unavailable' });
    vi.unstubAllEnvs();
  });
});

describe('NewsletterForm', () => {
  it('shows an error and does not submit when the address is empty or wrong', async () => {
    const subscribe = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<NewsletterForm subscribe={subscribe} />);
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('alert').textContent).toMatch(/Enter your email/);
    const input = screen.getByLabelText('Email address');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    await user.type(input, 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('alert').textContent).toMatch(/name@example.com/);
    expect(subscribe).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('submits a trimmed address, announces the thank-you and clears the field', async () => {
    const subscribe = vi.fn().mockResolvedValue({ ok: true, message: 'Thank you.' });
    const user = userEvent.setup();
    render(<NewsletterForm subscribe={subscribe} />);
    await user.type(screen.getByLabelText('Email address'), '  me@example.com ');
    await user.keyboard('{Enter}');
    expect(subscribe).toHaveBeenCalledWith('me@example.com');
    expect((await screen.findByRole('status')).textContent).toBe('Thank you.');
    expect((screen.getByLabelText('Email address') as HTMLInputElement).value).toBe('');
    expect(screen.getByLabelText('Email address').getAttribute('aria-invalid')).toBeNull();
  });

  it('shows the service message, and a generic one when the call throws', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <NewsletterForm
        subscribe={async () => ({ ok: false, code: 'unavailable', message: 'Not open yet.' })}
      />,
    );
    await user.type(screen.getByLabelText('Email address'), 'me@example.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Not open yet.');
    // The typed address is kept so the visitor can retry.
    expect((screen.getByLabelText('Email address') as HTMLInputElement).value).toBe(
      'me@example.com',
    );
    unmount();
    render(
      <NewsletterForm
        subscribe={async () => {
          throw new Error('boom');
        }}
      />,
    );
    await user.type(screen.getByLabelText('Email address'), 'me@example.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/Something went wrong/);
  });

  it('works end to end in mock mode through the server action', async () => {
    vi.stubEnv('STORE_API_MODE', 'mock');
    const user = userEvent.setup();
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText('Email address'), 'me@example.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect((await screen.findByRole('status')).textContent).toMatch(/Check your inbox/);
    vi.unstubAllEnvs();
  });
});

describe('UI components', () => {
  it('Button is a link with href and a real button without', () => {
    render(
      <>
        <Button href="/products" variant="dark" size="lg">
          Go
        </Button>
        <Button>Plain</Button>
        <Button type="submit" disabled>
          Off
        </Button>
      </>,
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link.getAttribute('href')).toBe('/products');
    expect(link.className).toContain('btn--dark');
    expect(link.className).toContain('btn--lg');
    expect((screen.getByRole('button', { name: 'Plain' }) as HTMLButtonElement).type).toBe(
      'button',
    );
    expect((screen.getByRole('button', { name: 'Off' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('Badge, SectionHeader, CategoryTile and BenefitItem render their text and pass axe', async () => {
    const { container } = render(
      <main>
        <h1>Page</h1>
        <Badge tone="navy">Best seller</Badge>
        <SectionHeader
          title="Shop by category"
          eyebrow="Browse"
          id="s"
          link={{ href: '/categories', label: 'View all' }}
        />
        <ul>
          <CategoryTile href="/categories/1" name="Tile one" count={1} />
          <CategoryTile href="/categories/2" name="Tile two" count={5} imageUrl="/x.png" />
          <BenefitItem icon="store" title="Collect in store" text="Pick up at a branch." />
        </ul>
      </main>,
    );
    expect(screen.getByText('Best seller')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Shop by category' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'View all' }).getAttribute('href')).toBe('/categories');
    expect(screen.getByText('1 product')).toBeTruthy();
    expect(screen.getByText('5 products')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Collect in store' })).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Icon is decorative and unknown names render nothing', () => {
    const { container } = render(
      <>
        <Icon name="cart" />
        <Icon name="nope" />
      </>,
    );
    expect(container.querySelectorAll('svg')).toHaveLength(1);
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('legal pages (WST5.1)', () => {
  it('has the four pages, all draft by default', () => {
    expect(LEGAL_PAGES.map((p) => p.slug).sort()).toEqual([
      'cookies',
      'privacy',
      'returns',
      'terms',
    ]);
    for (const p of LEGAL_PAGES) expect(p.approved).toBe(false);
  });

  it('a draft shows the banner, one h1 and passes axe; it is never indexed', async () => {
    for (const p of LEGAL_PAGES) {
      const { container, unmount } = render(<LegalPageView page={p} />);
      expect(screen.getByTestId('draft-banner').textContent).toMatch(/DRAFT/);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(await axe(container)).toHaveNoViolations();
      unmount();
      const meta = legalMetadata(p.slug);
      expect(meta.robots).toEqual({ index: false, follow: false });
      expect(meta.alternates?.canonical).toBe(`/${p.slug}`);
    }
  });

  it('the draft text carries the plan section 16 content and open placeholders', () => {
    const returns = JSON.stringify(legalPage('returns'));
    expect(returns).toMatch(/Unpaid online orders expire after 2 hours/);
    expect(returns).toMatch(/\[/);
    expect(JSON.stringify(legalPage('cookies'))).toMatch(/essential cookies/i);
    expect(JSON.stringify(legalPage('privacy'))).toMatch(/purged after 30 days/);
    expect(JSON.stringify(legalPage('terms'))).toMatch(/at most 2 open orders/);
  });

  it('setting the approved flag with a placeholder left still shows as a draft (fail safe)', () => {
    const flagged: LegalPage = { ...legalPage('returns'), approved: true };
    expect(isApproved(flagged)).toBe(false);
    render(<LegalPageView page={flagged} />);
    expect(screen.getByTestId('draft-banner')).toBeTruthy();
  });

  it('an approved page with no placeholders drops the banner and is indexable', () => {
    const final: LegalPage = {
      slug: 'cookies',
      title: 'Cookie notice',
      summary: 'Which cookies we use.',
      approved: true,
      sections: [{ heading: 'Essential only', paragraphs: ['Approved wording.'] }],
    };
    expect(isApproved(final)).toBe(true);
    render(<LegalPageView page={final} />);
    expect(screen.queryByTestId('draft-banner')).toBeNull();
    expect(screen.getByText('Approved wording.')).toBeTruthy();
    // An unflagged page without placeholders stays a draft: the flag is the only switch.
    expect(isApproved({ ...final, approved: false })).toBe(false);
  });

  it('the sitemap lists no draft legal page', async () => {
    const urls = (await sitemap()).map((e) => e.url);
    for (const p of LEGAL_PAGES) expect(urls.some((u) => u.endsWith(`/${p.slug}`))).toBe(false);
  });
});

describe('placeholder pages and style guide', () => {
  it('ComingSoon offers a way to the shop', async () => {
    const { container } = render(<ComingSoon title="Cart" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Cart' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Shop laptops' }).getAttribute('href')).toBe(
      '/products',
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('the style guide renders every shared component in development', async () => {
    const { container } = render(<StyleGuidePage />);
    expect(screen.getByRole('list', { name: 'Sample products' }).children).toHaveLength(3);
    expect(screen.getByRole('list', { name: 'Sample categories' }).children).toHaveLength(3);
    expect(screen.getByRole('list', { name: 'Benefits' }).children.length).toBeGreaterThan(0);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('the style guide is a 404 in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(() => render(<StyleGuidePage />)).toThrow();
    vi.unstubAllEnvs();
  });
});
