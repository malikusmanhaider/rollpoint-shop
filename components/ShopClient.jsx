'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { useStore } from './StoreContext';
import { ProductCard } from './ProductCard';

export function ShopClient({ initialCategory = 'all', initialQuery = '', seoContent = null }) {
  const { categories, products } = useStore();
  const [cat, setCat] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState('featured');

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
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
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
    </section>
  );
}

