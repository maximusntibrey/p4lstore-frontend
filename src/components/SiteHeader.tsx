'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { brand, mainNav } from '@/brand';
import { Icon } from './ui/Icon';

export interface NavCategory {
  id: number;
  name: string;
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="count-badge" aria-hidden="true">
      {count > 99 ? '99+' : count}
    </span>
  );
}

/**
 * Sticky header: brand, main navigation with a Categories dropdown, pill search, account, wishlist and
 * cart. Below 1024 px the navigation sits in a drawer opened by the menu button (disclosure pattern:
 * Escape or a link click closes it and keeps focus where the visitor expects it).
 */
export function SiteHeader({
  categories = [],
  cartCount = 0,
  wishlistCount = 0,
}: {
  categories?: NavCategory[];
  cartCount?: number;
  wishlistCount?: number;
}) {
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawerButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawer && !menu) return;
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenu(false);
        setDrawer(false);
      }
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [drawer, menu]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'Escape') return;
    if (menu) {
      setMenu(false);
      menuButton.current?.focus();
    } else if (drawer) {
      setDrawer(false);
      drawerButton.current?.focus();
    }
  }

  function closeAll() {
    setMenu(false);
    setDrawer(false);
  }

  return (
    <header className="site-header" ref={headerRef} onKeyDown={onKeyDown}>
      <div className="container header-bar">
        <button
          type="button"
          ref={drawerButton}
          className="icon-btn header-burger"
          aria-expanded={drawer}
          aria-controls="primary-nav"
          aria-label={drawer ? 'Close menu' : 'Open menu'}
          onClick={() => setDrawer((v) => !v)}
        >
          <Icon name={drawer ? 'x' : 'menu'} size={24} />
        </button>

        <Link href="/" className="brand" onClick={closeAll}>
          <span className="brand__mark" aria-hidden="true">
            <Icon name="laptop" size={20} />
          </span>
          <span>{brand.name}</span>
        </Link>

        <nav
          id="primary-nav"
          aria-label="Main"
          className={`primary-nav${drawer ? ' is-open' : ''}`}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) closeAll();
          }}
        >
          <ul>
            {mainNav.slice(0, 1).map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
            <li className="has-menu">
              <button
                type="button"
                ref={menuButton}
                className="menu-trigger"
                aria-expanded={menu}
                aria-controls="categories-menu"
                onClick={() => setMenu((v) => !v)}
              >
                Categories
                <Icon name="chevron" size={16} />
              </button>
              <ul id="categories-menu" className="menu-panel" hidden={!menu}>
                <li>
                  <Link href="/categories">All categories</Link>
                </li>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/categories/${c.id}`}>{c.name}</Link>
                  </li>
                ))}
              </ul>
            </li>
            {mainNav.slice(1).map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <form
          action="/products"
          method="get"
          role="search"
          aria-label="Site search"
          className="pill-search"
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
            autoComplete="off"
          />
          <button type="submit" aria-label="Search" className="pill-search__go">
            <Icon name="search" size={20} />
          </button>
        </form>

        <div className="header-actions">
          <Link href="/account" prefetch={false} className="icon-btn" aria-label="Account">
            <Icon name="user" size={22} />
          </Link>
          <Link
            href="/wishlist"
            prefetch={false}
            className="icon-btn header-wishlist"
            aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
          >
            <Icon name="heart" size={22} />
            <CountBadge count={wishlistCount} />
          </Link>
          <Link
            href="/cart"
            prefetch={false}
            className="icon-btn"
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          >
            <Icon name="cart" size={22} />
            <CountBadge count={cartCount} />
          </Link>
        </div>
      </div>
    </header>
  );
}
