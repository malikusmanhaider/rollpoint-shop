'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from './StoreContext';
import { ProductCard } from './ProductCard';

export function ShopClient({ initialCategory = 'all', initialQuery = '' }) {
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
    : activeCatObj
      ? activeCatObj.name
      : 'Shop all products';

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
              {categories.map((c) => (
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
              <h3>Nothing matched</h3>
              <p style={{ color: 'var(--ink-2)' }}>Try a different keyword or select another category.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

