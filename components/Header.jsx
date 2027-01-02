'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from './StoreContext';
import { formatPKR } from './ProductCard';
import { optimizeImageUrl } from '@/lib/helpers';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, categories, products, bagCount, setBagOpen } = useStore();
  const visibleCategories = categories.filter((c) => Number(c.count || 0) > 0);
  const [query, setQuery] = useState('');
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const searchWrapRef = useRef(null);

  useEffect(() => {
    setOverlayOpen(false);
    setDrawerOpen(false);
    setCatOpen(false);
    setSuggestOpen(false);
  }, [pathname]);

  // Desktop search suggestions: close on Escape or a click outside the search box.
  useEffect(() => {
    if (!suggestOpen) return undefined;
    const onPointerDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSuggestOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setSuggestOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [suggestOpen]);

  // Mobile menu drawer + full-screen search: Escape closes.
  useEffect(() => {
    if (!drawerOpen && !overlayOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setOverlayOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, overlayOpen]);

  const brandName = (settings?.websiteName && !/rolls\s*point/i.test(settings.websiteName)) ? settings.websiteName : 'QARVAN';
  const brandLogo = '/logo/01-icon-dark.svg';
  const waDisplay = settings?.whatsappNumber || '0308 9134302';
  const waIntl = (settings?.whatsappIntl || '923089134302').replace(/\D/g, '');
  const waHref = `https://wa.me/${waIntl}`;
  const desktopMatches = query.trim().length >= 2
    ? products.filter((p) => `${p.name} ${p.category} ${p.shortDescription}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5)
    : [];

  const overlayMatches = query.trim()
    ? products.filter((p) => `${p.name} ${p.category} ${p.shortDescription}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 12)
    : products.slice(0, 6);

  return (
    <>
      <header className="masthead">
        <div className="kv-header-pill">
          <Link className="brand" href="/" aria-label={brandName}>
            <img src={brandLogo} alt={brandName} className="brand-logo-img" />
            <span className="brand-name">{brandName}</span>
          </Link>

          <nav className="kv-nav" aria-label="Primary">
            <Link href="/" className={pathname === '/' ? 'active' : ''}>Home</Link>
            <div
              className="kv-cat-drop"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                type="button"
                className={`kv-cat-drop-btn ${pathname.startsWith('/category') || pathname === '/shop' ? 'active' : ''}`}
                onClick={() => setCatOpen((v) => !v)}
                aria-expanded={catOpen}
              >
                <span>Categories</span>
                <ChevronDown style={{ width: 14, height: 14, transition: 'transform 0.18s', transform: catOpen ? 'rotate(180deg)' : 'none' }} />
              </button>
              {catOpen && (
                <div className="kv-cat-drop-menu">
                  <Link href="/shop" className="kv-cat-drop-item kv-cat-drop-all" onClick={() => setCatOpen(false)}>
                    <span>Shop all products</span>
                  </Link>
                  {visibleCategories.map((c) => (
                    <Link key={c.slug} href={`/category/${c.slug}`} className="kv-cat-drop-item" onClick={() => setCatOpen(false)}>
                      <span>{c.name}</span>
                      <small>{c.count}</small>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="search-wrap kv-search-center" id="search-desktop" ref={searchWrapRef}>
            <Search className="search-ico" />
            <input
              className="search-input"
              type="search"
              value={query}
              onFocus={() => setSuggestOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSuggestOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSuggestOpen(false);
                  e.currentTarget.blur();
                } else if (e.key === 'Enter' && query.trim()) {
                  router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                  setQuery('');
                  setSuggestOpen(false);
                }
              }}
              placeholder="Search products…"
              aria-label="Search products"
              aria-expanded={suggestOpen && desktopMatches.length > 0}
            />
            {suggestOpen && desktopMatches.length > 0 && (
              <div className="suggest">
                {desktopMatches.map((p) => (
                  <Link key={p.id} href={`/product/${p.slug}`} onClick={() => { setQuery(''); setSuggestOpen(false); }}>
                    <img src={optimizeImageUrl((p.images && p.images[0]) || 'https://picsum.photos/60/60', 120)} alt={p.name} loading="lazy" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{formatPKR(p.price)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <nav className="kv-nav kv-nav-right" aria-label="Secondary">
            <Link href="/tools/cod-calculator" className={pathname === '/tools/cod-calculator' ? 'active' : ''}>COD Calculator</Link>
            <Link href="/contact" className={pathname === '/contact' ? 'active' : ''}>Contact</Link>
            <Link href="/about" className={pathname === '/about' ? 'active' : ''}>About</Link>
          </nav>

          <div className="kv-header-actions">

            <button
              type="button"
              className="kv-search-trigger"
              onClick={() => setOverlayOpen(true)}
              aria-label="Search products"
            >
              <Search style={{ width: 16, height: 16 }} />
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="kv-wa-pill"
              aria-label={`Chat on WhatsApp (${waDisplay})`}
              title={`WhatsApp: ${waDisplay}`}
            >
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ width: 17, height: 17, flexShrink: 0 }}>
                <circle cx="16" cy="16" r="16" fill="#25D366" />
                <path
                  fill="#fff"
                  d="M23.1 19.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.5-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4z"
                />
              </svg>
              <span className="wa-text kv-mono">{waDisplay}</span>
            </a>

            <button
              type="button"
              className="kv-bag-pill"
              data-bag-btn=""
              onClick={() => setBagOpen(true)}
              aria-label="Open Bag"
            >
              <ShoppingBag style={{ width: 15, height: 15 }} />
              <span>Bag</span>
              <span className="kv-bag-count">{bagCount}</span>
            </button>

            <button
              type="button"
              className="kv-icon-pill"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu style={{ width: 16, height: 16 }} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="overlay show" onClick={() => setDrawerOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 130, background: 'rgba(0,0,0,0.35)' }}>
          <aside className="drawer show" onClick={(e) => e.stopPropagation()} style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 300, background: 'var(--surface)', padding: 24, zIndex: 140, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="brand-name">{brandName}</span>
              <button type="button" className="kv-bag-close" onClick={() => setDrawerOpen(false)}><X style={{ width: 16, height: 16 }} /></button>
            </div>
            <Link href="/" onClick={() => setDrawerOpen(false)} style={{ fontWeight: 600, padding: '8px 0' }}>Home</Link>
            <Link href="/shop" onClick={() => setDrawerOpen(false)} style={{ fontWeight: 600, padding: '8px 0' }}>All Products</Link>
            <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--muted)', marginTop: 8 }}>Categories</div>
            {visibleCategories.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} onClick={() => setDrawerOpen(false)} style={{ padding: '6px 0' }}>
                {c.name} ({c.count})
              </Link>
            ))}
            <Link href="/tools/cod-calculator" onClick={() => setDrawerOpen(false)} style={{ fontWeight: 600, padding: '8px 0' }}>COD Calculator</Link>
            <Link href="/contact" onClick={() => setDrawerOpen(false)} style={{ fontWeight: 600, padding: '8px 0' }}>Contact Us</Link>
            <Link href="/about" onClick={() => setDrawerOpen(false)} style={{ fontWeight: 600, padding: '8px 0', marginTop: 8 }}>About &amp; Contact</Link>
          </aside>
        </div>
      )}

      {/* Full-Screen Mobile Search Overlay */}
      {overlayOpen && (
        <div className="kv-search-overlay open">
          <div className="kv-search-overlay-inner">
            <div className="kv-search-overlay-head">
              <div className="kv-search-overlay-input-wrap">
                <Search style={{ width: 18, height: 18, color: 'var(--muted)' }} />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && query.trim()) {
                      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                      setOverlayOpen(false);
                    } else if (e.key === 'Escape') {
                      setOverlayOpen(false);
                    }
                  }}
                  placeholder="Search products, gadgets, categories…"
                  aria-label="Search products"
                />
              </div>
              <button type="button" className="kv-bag-close" onClick={() => setOverlayOpen(false)} aria-label="Close search">
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>

            <div className="kv-search-overlay-cats">
              {visibleCategories.map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} onClick={() => setOverlayOpen(false)} className="kv-filter-pill">
                  {c.name}
                </Link>
              ))}
            </div>

            <div className="kv-search-overlay-results">
              {overlayMatches.map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`} onClick={() => setOverlayOpen(false)} className="kv-search-res-item">
                  <img src={optimizeImageUrl((p.images && p.images[0]) || 'https://picsum.photos/80/80', 120)} alt={p.name} loading="lazy" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.categoryName || p.category}</div>
                  </div>
                  <span className="kv-mono" style={{ fontWeight: 700, fontSize: 13.5 }}>{formatPKR(p.price)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

