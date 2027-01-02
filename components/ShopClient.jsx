'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from './StoreContext';
import { ProductCard } from './ProductCard';
import { BottomSheet } from './BottomSheet';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
];

export function ShopClient({ initialCategory = 'all', initialQuery = '', seoContent = null }) {
  const { categories, products } = useStore();
  const [cat, setCat] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState('featured');
  // Mobile Smart Filters bottom sheet: edits a draft, Apply commits, Clear resets.
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftCat, setDraftCat] = useState(initialCategory);
  const [draftSort, setDraftSort] = useState('featured');
  const [draftQuery, setDraftQuery] = useState(initialQuery);

  const openSheet = () => {
    setDraftCat(cat);
    setDraftSort(sort);
    setDraftQuery(query);
    setSheetOpen(true);
  };
  const applySheet = () => {
    setCat(draftCat);
    setSort(draftSort);
    setQuery(draftQuery);
    setSheetOpen(false);
  };
  const clearSheet = () => {
    setDraftCat('all');
    setDraftSort('featured');
    setDraftQuery('');
  };
  const draftCount = useMemo(() => {
    let list = [...products];
    if (draftCat && draftCat !== 'all') list = list.filter((p) => p.category === draftCat);
    if (draftQuery.trim()) {
      const ql = draftQuery.trim().toLowerCase();
      list = list.filter((p) => `${p.name} ${p.shortDescription} ${p.category}`.toLowerCase().includes(ql));
    }
    return list.length;
  }, [products, draftCat, draftQuery]);
  const filtersActive = cat !== 'all' || sort !== 'featured' || query.trim() !== '';

  const filtered = useMemo(() => {
    let list = [...products];
    if (cat && cat !== 'all') {
      list = list.filter((p) => p.category === cat);
    }
    if (query.trim()) {
      const ql = query.trim().toLowerCase();
      list = list.filter((p) =>
        `${p.name} ${p.shortDescription} ${p.category}`.toLowerCase().includes(ql)
      );
    }
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sort === 'newest') list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list;
  }, [products, cat, query, sort]);

  const activeCatObj = categories.find((c) => c.slug === cat);
  const title = query.trim()
    ? `Results for “${query.trim()}”`
    : (cat === initialCategory && seoContent?.h1)
      ? seoContent.h1
      : activeCatObj
        ? activeCatObj.name
        : 'Shop all products';

  const visibleCategories = useMemo(
    () => categories.filter((c) => Number(c.count || 0) > 0),
    [categories]
  );

  const showSeo = Boolean(seoContent && cat === initialCategory && !query.trim() && filtered.length > 0);

  return (
    <section className="kv-shop-page">
      <div className="container">
        <div className="kv-shop-hero-tile">
          <p className="kv-kicker">{filtered.length} product{filtered.length !== 1 ? 's' : ''}</p>
          <h1 className="kv-sec-title" style={{ fontSize: 'clamp(2.1rem,4vw,3.4rem)', marginTop: 6 }}>{title}</h1>

          <div className="kv-shop-controls">
            <div className="kv-filter-pills" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`kv-filter-pill ${cat === 'all' ? 'active' : ''}`}
                onClick={() => setCat('all')}
              >
                All ({products.length})
              </button>
              {visibleCategories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className={`kv-filter-pill ${cat === c.slug ? 'active' : ''}`}
                  onClick={() => setCat(c.slug)}
                >
                  {c.name} ({c.count})
                </button>
              ))}
            </div>

            <div className="kv-shop-tools">
              <div className="search-wrap" style={{ width: 200 }}>
                <Search className="search-ico" />
                <input
                  className="search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter products…"
                  aria-label="Filter products"
                />
              </div>
              <select className="kv-shop-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="button" className="kv-shop-filter-btn" onClick={openSheet}>
            <SlidersHorizontal style={{ width: 15, height: 15 }} />
            <span>Filters &amp; Sort</span>
            {filtersActive && <span className="kv-shop-filter-dot" aria-label="Filters active" />}
          </button>
        </div>

        <div className="kv-prod-grid">
          {filtered.length > 0 ? (
            filtered.map((p) => <ProductCard key={p.id} product={p} />)
          ) : (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', background: 'var(--surface)', borderRadius: 'var(--r-tile)', border: '1px solid var(--line)' }}>
              <h3>No products available right now</h3>
              <p style={{ color: 'var(--ink-2)' }}>Try a different keyword or browse another category.</p>
            </div>
          )}
        </div>

        {showSeo && Array.isArray(seoContent.introParagraphs) && seoContent.introParagraphs.length > 0 && (
          <section className="kv-checkout-tile" style={{ marginTop: 32 }}>
            <p className="kv-kicker">// Guide</p>
            <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 12px' }}>
              {seoContent.introHeading || `About ${title}`}
            </h2>
            <div className="prose" style={{ maxWidth: 880 }}>
              {seoContent.introParagraphs.map((para, idx) => (
                <p key={idx} style={{ fontSize: 14.5, lineHeight: 1.65, color: 'var(--ink-2)', marginBottom: idx === seoContent.introParagraphs.length - 1 ? 0 : 12 }}>
                  {para}
                </p>
              ))}
            </div>
          </section>
        )}

        {showSeo && Array.isArray(seoContent.faqs) && seoContent.faqs.length > 0 && (
          <section className="kv-checkout-tile" style={{ marginTop: 20 }}>
            <p className="kv-kicker">// FAQ</p>
            <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 14px' }}>
              Frequently Asked Questions
            </h2>
            <div className="faq">
              {seoContent.faqs.map((item, idx) => (
                <details key={idx}>
                  <summary style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <span>{item.q}</span>
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 14, marginBottom: 0 }}>
              Need more details? Check our <Link href="/return-policy" style={{ textDecoration: 'underline', color: 'var(--accent)' }}>Return Policy</Link> or <Link href="/about" style={{ textDecoration: 'underline', color: 'var(--accent)' }}>contact QARVAN support</Link>.
            </p>
          </section>
        )}
      </div>

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} label="Filters and sort">
        <div className="kv-sheet-head">
          <p className="kv-display" style={{ fontSize: 22, margin: 0 }}>Filters &amp; Sort</p>
          <button type="button" className="kv-bag-close" onClick={() => setSheetOpen(false)} aria-label="Close filters">
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        <div className="kv-sheet-body">
          <div className="search-wrap" style={{ width: '100%' }}>
            <Search className="search-ico" />
            <input
              className="search-input"
              type="search"
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder="Filter products…"
              aria-label="Filter products"
            />
          </div>

          <p className="kv-sheet-label">Category</p>
          <div className="kv-filter-pills" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`kv-filter-pill ${draftCat === 'all' ? 'active' : ''}`}
              onClick={() => setDraftCat('all')}
            >
              All ({products.length})
            </button>
            {visibleCategories.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={`kv-filter-pill ${draftCat === c.slug ? 'active' : ''}`}
                onClick={() => setDraftCat(c.slug)}
              >
                {c.name} ({c.count})
              </button>
            ))}
          </div>

          <p className="kv-sheet-label">Sort by</p>
          <div className="kv-sheet-options">
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                type="button"
                className={`kv-sheet-option ${draftSort === o.value ? 'active' : ''}`}
                onClick={() => setDraftSort(o.value)}
                aria-pressed={draftSort === o.value}
              >
                <span>{o.label}</span>
                <span className="kv-sheet-radio" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="kv-sheet-foot">
          <button type="button" className="kv-btn-outline" style={{ justifyContent: 'center' }} onClick={clearSheet}>
            Clear
          </button>
          <button type="button" className="kv-btn-dark" style={{ flex: 1, justifyContent: 'center' }} onClick={applySheet}>
            Show {draftCount} product{draftCount !== 1 ? 's' : ''}
          </button>
        </div>
      </BottomSheet>
    </section>
  );
}

