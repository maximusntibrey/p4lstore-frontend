import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { brand } from '@/brand';
import { SiteHeader } from '@/components/SiteHeader';
import { StatusView } from '@/components/StatusView';
import HomePage from '@/app/page';
import StatusPage from '@/app/status/page';
import NotFound from '@/app/not-found';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';

describe('SiteHeader', () => {
  it('has a labelled main navigation, no axe violations, keyboard reachable links', async () => {
    const { container } = render(<SiteHeader />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
    const user = userEvent.setup();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open menu' }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: brand.name }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Laptops' }));
  });
});

describe('StatusView', () => {
  it('shows status as text, not colour alone', async () => {
    const { container } = render(
      <StatusView
        rows={[
          { label: 'Store API', ok: true },
          { label: 'Database', ok: false },
        ]}
      />,
    );
    expect(screen.getByText('OK')).toBeTruthy();
    expect(screen.getByText('Unavailable')).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('pages', () => {
  it('home still renders when the featured row fails', async () => {
    server.use(http.get('*/api/v1/public/items/', () => new HttpResponse(null, { status: 503 })));
    render(await HomePage());
    expect(screen.queryByRole('list', { name: 'Featured products' })).toBeNull();
    expect(screen.getByRole('list', { name: 'Categories' })).toBeTruthy();
  });

  it('home has one h1, a shop link, featured products and categories, no axe violations', async () => {
    const { container } = render(await HomePage());
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Shop all laptops' }).getAttribute('href')).toBe(
      '/products',
    );
    expect(screen.getByRole('list', { name: 'Featured products' }).children).toHaveLength(3);
    expect(screen.getByRole('list', { name: 'Categories' }).children).toHaveLength(2);
    expect(container.querySelector('script[type="application/ld+json"]')).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('status page reports OK from the mock API', async () => {
    const { container } = render(await StatusPage());
    expect(screen.getAllByText('OK')).toHaveLength(3);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('status page hides the data source line in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('STORE_API_MODE', 'mock');
    render(await StatusPage());
    expect(screen.queryByText(/data source|mock|sample data/i)).toBeNull();
    expect(screen.queryByText(/database|store api/i)).toBeNull();
    expect(screen.getAllByText('OK')).toHaveLength(1);
    vi.unstubAllEnvs();
  });

  it('status page reports Unavailable when the API fails', async () => {
    server.use(http.get('*/health/', () => new HttpResponse(null, { status: 503 })));
    render(await StatusPage());
    expect(screen.getAllByText('Unavailable')).toHaveLength(2);
    expect(screen.getAllByText('OK')).toHaveLength(1);
  });

  it('production status page shows Degraded without detail when the API fails', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    server.use(http.get('*/health/', () => new HttpResponse(null, { status: 503 })));
    render(await StatusPage());
    expect(screen.getAllByText('Degraded')).toHaveLength(1);
    expect(screen.queryByText(/database|store api/i)).toBeNull();
    vi.unstubAllEnvs();
  });

  it('not-found page offers a way home', async () => {
    const { container } = render(<NotFound />);
    expect(screen.getByRole('link', { name: 'Back to the home page' })).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
  });
});
