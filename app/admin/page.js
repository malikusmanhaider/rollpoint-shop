'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check, Eye, EyeOff, FolderTree, LayoutDashboard, LayoutGrid, List, Lock, LogOut,
  Package, Palette, Pencil, Plus, RotateCcw, Search, ShoppingBag, Sliders,
  Star, Store, Trash2, Upload
} from 'lucide-react';
import { applyThemeVars, DEFAULT_THEME, useStore } from '@/components/StoreContext';
import { formatPKR } from '@/components/ProductCard';
import { CopyButton } from '@/components/CopyButton';

export default function AdminPage() {
  const { toast, refreshStoreData } = useStore();
  const [authLoading, setAuthLoading] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [tab, setTab] = useState('dashboard');

  // Login Form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);

  // Admin Data
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [settings, setSettings] = useState({});

  // Filters & Modals
  const [prodSearch, setProdSearch] = useState('');
  const [prodView, setProdView] = useState('grid');
  const [prodCategory, setProdCategory] = useState('all');
  const [prodModal, setProdModal] = useState(null); // null or product object
  const [orderModal, setOrderModal] = useState(null); // null or order object
  const [catName, setCatName] = useState('');
  const [catImg, setCatImg] = useState('');
  const [catModal, setCatModal] = useState(null); // null or { oldSlug, name, tagline, image }
  const [catHideModal, setCatHideModal] = useState(null); // null or { category, mode, action, targetCategorySlug, restoreProducts }
  const [catUploading, setCatUploading] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [themeCfg, setThemeCfg] = useState(DEFAULT_THEME);

  const checkSession = async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' }).then((r) => r.json());
      if (res.ok && res.admin) {
        setAdmin(res.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdmin(null);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const loadTabData = async (activeTab) => {
    try {
      if (activeTab === 'dashboard') {
        const res = await fetch('/api/auth/stats', { credentials: 'include' }).then((r) => r.json());
        if (res.ok) {
          setStats(res.stats);
          setRecentOrders(res.recentOrders || []);
        }
      } else if (activeTab === 'products') {
        const [pRes, cRes] = await Promise.all([
          fetch('/api/products/admin/all', { credentials: 'include' }).then((r) => r.json()),
          fetch('/api/products/categories?includeAll=true').then((r) => r.json()),
        ]);
        if (pRes.ok) setProducts(pRes.products || []);
        if (cRes.ok) setCategories(cRes.categories || []);
      } else if (activeTab === 'categories') {
        const cRes = await fetch('/api/products/categories?includeAll=true').then((r) => r.json());
        if (cRes.ok) setCategories(cRes.categories || []);
      } else if (activeTab === 'orders') {
        const oRes = await fetch('/api/orders', { credentials: 'include' }).then((r) => r.json());
        if (oRes.ok) setOrders(oRes.orders || []);
      } else if (activeTab === 'reviews') {
        const rRes = await fetch('/api/reviews', { credentials: 'include' }).then((r) => r.json());
        if (rRes.ok) setReviews(rRes.reviews || []);
      } else if (activeTab === 'colors' || activeTab === 'settings') {
        const [sRes, pRes] = await Promise.all([
          fetch('/api/settings').then((r) => r.json()),
          fetch('/api/products/admin/all', { credentials: 'include' }).then((r) => r.json()),
        ]);
        if (sRes.ok && sRes.settings) {
          setSettings(sRes.settings);
          setThemeCfg({ ...DEFAULT_THEME, ...(sRes.settings.themeColors || {}) });
        }
        if (pRes.ok) setProducts(pRes.products || []);
      }
    } catch (err) {
      toast('Failed to load data', 'error');
    }
  };

  useEffect(() => {
    if (admin) loadTabData(tab);
  }, [admin, tab]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPass }),
      }).then((r) => r.json());
      if (!res.ok) throw new Error(res.error || 'Login failed');
      setAdmin(res.admin);
      setLoginPass('');
      toast('Welcome to QARVAN Admin!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setAdmin(null);
    toast('Logged out successfully', 'success');
  };

  const handleTogglePublish = async (p) => {
    const res = await fetch(`/api/products/admin/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ togglePublish: true }),
    }).then((r) => r.json());
    if (res.ok) {
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, isPublished: res.isPublished } : x)));
      toast(`Product is now ${res.isPublished ? 'Visible' : 'Hidden'}`, 'success');
      refreshStoreData();
    }
  };

  const handleUploadImage = async (file) => {
    const fd = new FormData();
    fd.append('images', file);
    const res = await fetch('/api/upload', { method: 'POST', credentials: 'include', body: fd }).then((r) => r.json());
    if (!res.ok) throw new Error(res.error || 'Upload failed');
    return res.url;
  };

  if (authLoading) {
    return (
      <div className="kv-page-loader" role="status" aria-live="polite">
        <span className="spinner spinner-page" aria-hidden="true" />
        <span className="kv-mono" style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>Checking admin session…</span>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-card">
          <div className="lock-ring"><Lock /></div>
          <h1 className="kv-display" style={{ fontSize: 28 }}>Admin Login</h1>
          <p>Sign in with your QARVAN staff credentials.</p>
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 14 }}>
            <div className="kv-input-wrap">
              <label htmlFor="admin-email">Admin Email</label>
              <input id="admin-email" type="email" autoComplete="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required placeholder="admin@qarvan.pk" />
            </div>
            <div className="kv-input-wrap">
              <label htmlFor="admin-password">Password</label>
              <div className="kv-pass-wrap">
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  required
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="kv-pass-toggle"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  title={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff style={{ width: 17, height: 17 }} /> : <Eye style={{ width: 17, height: 17 }} />}
                </button>
              </div>
            </div>
            <button type="submit" className="kv-btn-dark" disabled={loginBusy} style={{ justifyContent: 'center', marginTop: 6 }}>
              {loginBusy && <span className="spinner spinner-btn" aria-hidden="true" />}
              {loginBusy ? 'Signing in…' : 'Sign In to Dashboard'}
            </button>
            <Link href="/" className="kv-btn-outline" style={{ justifyContent: 'center' }}>Back to Storefront</Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout" style={{ maxWidth: 1440, margin: '0 auto', padding: '20px 24px 48px', gap: 20 }}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <span className="brand-name" style={{ fontSize: 20 }}>QARVAN <em>Admin</em></span>
          <span className="admin-badge" style={{ marginLeft: 8 }}>{admin.role}</span>
        </div>

        <nav className="admin-nav">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'categories', label: 'Categories', icon: FolderTree },
            { id: 'orders', label: 'Orders', icon: ShoppingBag },
            { id: 'reviews', label: 'Reviews', icon: Star },
            { id: 'colors', label: 'Colors & Theme', icon: Palette },
            { id: 'settings', label: 'Theme & Settings', icon: Sliders },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`admin-nav-item ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon style={{ width: 17, height: 17 }} />
                <span>{item.label}</span>
              </div>
            );
          })}
          <Link href="/" className="admin-nav-item" style={{ marginTop: 8, border: '1px solid var(--line)' }}>
            <Store style={{ width: 17, height: 17 }} />
            <span>Storefront</span>
          </Link>
        </nav>

        <div className="admin-sidebar-foot">
          <div className="admin-user-info">
            <b>{admin.name}</b>
            <span>{admin.email}</span>
          </div>
          <button type="button" className="kv-btn-outline" onClick={handleLogout} style={{ width: '100%', justifyContent: 'center', padding: '8px 14px', fontSize: 12.5 }}>
            <LogOut style={{ width: 15, height: 15 }} /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main" style={{ padding: 0, minWidth: 0 }}>
        {/* DASHBOARD */}
        {tab === 'dashboard' && stats && (
          <div>
            <div className="admin-page-head">
              <h1 className="kv-display" style={{ fontSize: 30, marginBottom: 18 }}>Dashboard Overview</h1>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, marginBottom: 24 }}>
              {[
                { label: 'Total Revenue', val: formatPKR(stats.totalRevenue) },
                { label: 'Total Orders', val: stats.totalOrders },
                { label: 'Pending Orders', val: stats.pendingOrders },
                { label: 'Published Products', val: `${stats.publishedProducts} / ${stats.totalProducts}` },
              ].map((m) => (
                <div key={m.label} className="admin-card" style={{ padding: 22 }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>{m.label}</div>
                  <div className="kv-mono" style={{ fontSize: 26, fontWeight: 700, marginTop: 8 }}>{m.val}</div>
                </div>
              ))}
            </div>

            <div className="admin-card" style={{ padding: 24 }}>
              <h3 style={{ margin: '0 0 14px' }}>Recent Orders</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', fontSize: 12, color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}>
                      <th style={{ padding: 10 }}>Order ID</th>
                      <th style={{ padding: 10 }}>Customer</th>
                      <th style={{ padding: 10 }}>Product</th>
                      <th style={{ padding: 10 }}>Payment</th>
                      <th style={{ padding: 10 }}>Total</th>
                      <th style={{ padding: 10 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o) => (
                      <tr key={o.orderId} style={{ borderBottom: '1px solid var(--line)', fontSize: 13.5 }}>
                        <td style={{ padding: 10 }} className="kv-mono">
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span>{o.orderId}</span>
                            <CopyButton value={o.orderId} label="" ariaLabel={`Copy order ID ${o.orderId}`} />
                          </div>
                        </td>
                        <td style={{ padding: 10 }}>{o.customerName} ({o.customerCity})</td>
                        <td style={{ padding: 10 }}>
                          {Array.isArray(o.items) && o.items.length > 0 ? (
                            <div style={{ display: 'grid', gap: 2 }}>
                              {o.items.map((it, idx) => (
                                <div key={idx}>{it.productName} × {it.quantity}</div>
                              ))}
                            </div>
                          ) : (
                            `${o.productName} × ${o.quantity}`
                          )}
                        </td>
                        <td style={{ padding: 10 }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 9px',
                              borderRadius: 999,
                              fontSize: 11.5,
                              fontWeight: 700,
                              background: o.paymentMethod === 'cod' ? 'rgba(180, 83, 9, 0.12)' : 'rgba(35, 120, 75, 0.12)',
                              color: o.paymentMethod === 'cod' ? '#b45309' : '#23784b',
                            }}
                          >
                            {o.paymentMethod === 'cod' ? 'COD (+6%)' : 'Advance'}
                          </span>
                        </td>
                        <td style={{ padding: 10 }} className="kv-mono">{formatPKR(o.grandTotal)}</td>
                        <td style={{ padding: 10 }}>{o.orderStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (() => {
          const totalCount = products.length;
          const soldOutCount = products.filter((p) => Number(p.stock || 0) <= 0).length;
          const lowStockCount = products.filter((p) => {
            const s = Number(p.stock || 0);
            return s > 0 && s <= 5;
          }).length;
          const inStockCount = Math.max(0, totalCount - soldOutCount - lowStockCount);
          const totalUnits = products.reduce((sum, p) => sum + Math.max(0, Number(p.stock || 0)), 0);
          const stockValue = products.reduce((sum, p) => sum + Math.max(0, Number(p.stock || 0)) * Number(p.price || 0), 0);
          const filteredProducts = products.filter((p) => {
            const matchesCat = prodCategory === 'all' || p.category === prodCategory;
            const q = prodSearch.trim().toLowerCase();
            const matchesSearch = !q || `${p.name} ${p.id} ${p.category || ''}`.toLowerCase().includes(q);
            return matchesCat && matchesSearch;
          });
          const openNewProduct = () => setProdModal({
            name: '', price: 0, oldPrice: '', category: categories[0]?.slug || 'general',
            stock: 10, shortDescription: '', description: '', images: [],
            featured: false, isPublished: true, keywords: []
          });
          const handleDeleteProduct = async (p) => {
            if (!confirm(`Delete ${p.name}?`)) return;
            const res = await fetch(`/api/products/admin/${p.id}`, { method: 'DELETE', credentials: 'include' }).then((r) => r.json());
            if (res.ok) {
              setProducts((prev) => prev.filter((x) => x.id !== p.id));
              refreshStoreData();
              toast('Product deleted', 'success');
            }
          };

          return (
            <div className="mp-wrap">
              {/* Catalogue Header */}
              <div className="mp-header">
                <div>
                  <p className="mp-eyebrow">Catalogue · QARVAN</p>
                  <h1 className="mp-title kv-display">Product catalogue</h1>
                  <p className="mp-sub">
                    {totalCount} products · {lowStockCount} low on stock · {soldOutCount} sold out
                  </p>
                </div>
                <div className="mp-header-actions">
                  <div className="mp-view-toggle" role="group" aria-label="Product view mode">
                    <button
                      type="button"
                      className={`mp-view-btn ${prodView === 'grid' ? 'active' : ''}`}
                      onClick={() => setProdView('grid')}
                      aria-label="Grid view"
                      title="Grid view"
                    >
                      <LayoutGrid style={{ width: 16, height: 16 }} />
                    </button>
                    <button
                      type="button"
                      className={`mp-view-btn ${prodView === 'list' ? 'active' : ''}`}
                      onClick={() => setProdView('list')}
                      aria-label="List view"
                      title="List view"
                    >
                      <List style={{ width: 16, height: 16 }} />
                    </button>
                  </div>
                  <button type="button" className="mp-add-btn" onClick={openNewProduct}>
                    <Plus style={{ width: 16, height: 16 }} /> Add product
                  </button>
                </div>
              </div>

              {/* Stock Health Summary Card */}
              <section className="mp-health-card">
                <div className="mp-health-main">
                  <div className="mp-health-top">
                    <h2 className="mp-health-heading">Stock health</h2>
                    <span className="mp-mono-tag">{totalCount} products</span>
                  </div>
                  <div className="mp-health-bar" aria-label="Stock health breakdown">
                    {inStockCount > 0 && <div className="mp-bar-seg mp-seg-ok" style={{ flexGrow: inStockCount }} />}
                    {lowStockCount > 0 && <div className="mp-bar-seg mp-seg-low" style={{ flexGrow: lowStockCount }} />}
                    {soldOutCount > 0 && <div className="mp-bar-seg mp-seg-out" style={{ flexGrow: soldOutCount }} />}
                    {totalCount === 0 && <div className="mp-bar-seg mp-seg-empty" style={{ flexGrow: 1 }} />}
                  </div>
                  <div className="mp-health-legend">
                    <span className="mp-legend-item"><span className="mp-dot mp-dot-ok" />In stock <b>{inStockCount}</b></span>
                    <span className="mp-legend-item"><span className="mp-dot mp-dot-low" />Low <b>{lowStockCount}</b></span>
                    <span className="mp-legend-item"><span className="mp-dot mp-dot-out" />Sold out <b>{soldOutCount}</b></span>
                  </div>
                </div>
                <div className="mp-health-stat">
                  <span className="mp-mono-tag">Units on hand</span>
                  <div className="mp-big-num kv-mono">{totalUnits.toLocaleString()}</div>
                </div>
                <div className="mp-health-stat">
                  <span className="mp-mono-tag">Stock value</span>
                  <div className="mp-big-num kv-mono">{formatPKR(stockValue)}</div>
                </div>
              </section>

              {/* Search + Category Pills */}
              <div className="mp-toolbar">
                <div className="mp-search-box">
                  <Search className="mp-search-icon" />
                  <input
                    type="search"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Search products by name, category, or ID…"
                  />
                </div>
                <div className="mp-cat-pills">
                  <button
                    type="button"
                    className={`mp-cat-pill ${prodCategory === 'all' ? 'active' : ''}`}
                    onClick={() => setProdCategory('all')}
                  >
                    All ({totalCount})
                  </button>
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.category === cat.slug).length;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        className={`mp-cat-pill ${prodCategory === cat.slug ? 'active' : ''}`}
                        onClick={() => setProdCategory(cat.slug)}
                      >
                        {cat.name} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Products Grid or List */}
              {filteredProducts.length === 0 ? (
                <div className="admin-card mp-empty">
                  <Package style={{ width: 32, height: 32, opacity: 0.4 }} />
                  <p>No products match your filter.</p>
                </div>
              ) : prodView === 'grid' ? (
                <div className="mp-grid">
                  {filteredProducts.map((p) => {
                    const stockNum = Number(p.stock || 0);
                    const stockBadge = stockNum <= 0
                      ? { label: 'Sold out', cls: 'out' }
                      : stockNum <= 5
                        ? { label: `Low · ${stockNum}`, cls: 'low' }
                        : { label: `${stockNum} in stock`, cls: 'ok' };
                    return (
                      <article key={p.id} className={`mp-card ${!p.isPublished ? 'is-hidden' : ''}`}>
                        <div className="mp-card-media">
                          <img src={p.images?.[0] || 'https://picsum.photos/400/300'} alt={p.name} />
                          <span className={`mp-stock-pill ${stockBadge.cls}`}>{stockBadge.label}</span>
                          {!p.isPublished && <span className="mp-hidden-pill">Hidden</span>}
                        </div>
                        <div className="mp-card-body">
                          <div className="mp-card-meta">
                            <span className="mp-cat-tag">{p.category}</span>
                            <button
                              type="button"
                              className={`kv-pub-toggle ${p.isPublished ? 'on' : ''}`}
                              onClick={() => handleTogglePublish(p)}
                              role="switch"
                              aria-checked={p.isPublished}
                              title={p.isPublished ? 'Visible in store' : 'Hidden from store'}
                            >
                              <span className="kv-pub-track"><span className="kv-pub-knob" /></span>
                            </button>
                          </div>
                          <h3 className="mp-card-title" title={p.name}>{p.name}</h3>
                          <div className="mp-card-foot">
                            <div className="mp-price-col">
                              <span className="mp-price kv-mono">{formatPKR(p.price)}</span>
                              {p.oldPrice ? <span className="mp-old-price kv-mono">{formatPKR(p.oldPrice)}</span> : null}
                            </div>
                            <div className="mp-card-actions">
                              <button
                                type="button"
                                className="mp-icon-btn"
                                onClick={() => setProdModal({ ...p })}
                                title="Edit product"
                                aria-label={`Edit ${p.name}`}
                              >
                                <Pencil style={{ width: 14, height: 14 }} />
                              </button>
                              <button
                                type="button"
                                className="mp-icon-btn danger"
                                onClick={() => handleDeleteProduct(p)}
                                title="Delete product"
                                aria-label={`Delete ${p.name}`}
                              >
                                <Trash2 style={{ width: 14, height: 14 }} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="admin-card" style={{ padding: 22 }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ textAlign: 'left', fontSize: 11.5, color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}>
                          <th style={{ padding: 10 }}>Product</th>
                          <th style={{ padding: 10 }}>Price</th>
                          <th style={{ padding: 10 }}>Stock</th>
                          <th style={{ padding: 10 }}>Status</th>
                          <th style={{ padding: 10 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.map((p) => (
                          <tr key={p.id} style={{ borderBottom: '1px solid var(--line)', fontSize: 13.5 }}>
                            <td style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                              <img src={p.images?.[0] || 'https://picsum.photos/50/50'} alt="" style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover' }} />
                              <div>
                                <div style={{ fontWeight: 600 }}>{p.name}</div>
                                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{p.category}</div>
                              </div>
                            </td>
                            <td style={{ padding: 10 }} className="kv-mono">{formatPKR(p.price)}</td>
                            <td style={{ padding: 10 }} className="kv-mono">{p.stock}</td>
                            <td style={{ padding: 10 }}>
                              <button
                                type="button"
                                className={`kv-pub-toggle ${p.isPublished ? 'on' : ''}`}
                                onClick={() => handleTogglePublish(p)}
                                role="switch"
                                aria-checked={p.isPublished}
                              >
                                <span className="kv-pub-track"><span className="kv-pub-knob" /></span>
                                <span className="kv-pub-label">{p.isPublished ? 'Visible' : 'Hidden'}</span>
                              </button>
                            </td>
                            <td style={{ padding: 10 }}>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button type="button" className="kv-btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setProdModal({ ...p })}>Edit</button>
                                <button
                                  type="button"
                                  className="kv-btn-outline"
                                  style={{ padding: '6px 10px', color: '#b23a27' }}
                                  onClick={() => handleDeleteProduct(p)}
                                >
                                  <Trash2 style={{ width: 14, height: 14 }} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* CATEGORIES */}
        {tab === 'categories' && (
          <div>
            <h1 className="kv-display" style={{ fontSize: 30, marginBottom: 18 }}>Categories</h1>
            <div className="admin-card" style={{ padding: 24, marginBottom: 20 }}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/products/categories', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ name: catName, image: catImg }),
                  }).then((r) => r.json());
                  if (res.ok) {
                    setCatName('');
                    setCatImg('');
                    loadTabData('categories');
                    refreshStoreData();
                    toast('Category added!', 'success');
                  } else toast(res.error || 'Failed', 'error');
                }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}
              >
                <div className="kv-input-wrap" style={{ flex: 1, minWidth: 180 }}>
                  <label>Category Name *</label>
                  <input value={catName} onChange={(e) => setCatName(e.target.value)} required placeholder="e.g. Smart Gadgets" />
                </div>
                <div className="kv-input-wrap" style={{ flex: 1, minWidth: 220 }}>
                  <label>Image URL</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {catImg && (
                      <img src={catImg} alt="New category preview" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--line)', flexShrink: 0 }} />
                    )}
                    <input value={catImg} onChange={(e) => setCatImg(e.target.value)} placeholder="https://..." style={{ flex: 1, minWidth: 120 }} />
                    <label className="kv-btn-outline" style={{ padding: '9px 12px', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <Upload style={{ width: 14, height: 14 }} /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const url = await handleUploadImage(file);
                            setCatImg(url);
                            toast('Category image uploaded!', 'success');
                          } catch (err) {
                            toast(err.message, 'error');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <button type="submit" className="kv-btn-dark">Add Category</button>
              </form>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 14 }}>
              {categories.map((c) => {
                const isLive = c.isPublished !== false;
                const totalProds = c.totalCount ?? c.count ?? 0;
                const hiddenProds = c.hiddenCount ?? 0;
                const handleToggleCat = async () => {
                  if (isLive) {
                    if (totalProds > 0) {
                      const otherCats = categories.filter((o) => o.slug !== c.slug && o.isPublished !== false);
                      setCatHideModal({
                        category: c,
                        mode: 'hide',
                        action: 'hideProducts',
                        targetCategorySlug: otherCats[0]?.slug || '',
                        restoreProducts: false,
                      });
                      return;
                    }
                    const res = await fetch('/api/products/categories', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      credentials: 'include',
                      body: JSON.stringify({ oldSlug: c.slug, isPublished: false, action: 'hideProducts' }),
                    }).then((r) => r.json());
                    if (res.ok) {
                      loadTabData('categories');
                      refreshStoreData();
                      toast(`Category "${c.name}" hidden`, 'success');
                    } else toast(res.error || 'Failed', 'error');
                  } else {
                    if (hiddenProds > 0) {
                      setCatHideModal({
                        category: c,
                        mode: 'show',
                        action: 'restore',
                        targetCategorySlug: '',
                        restoreProducts: true,
                      });
                      return;
                    }
                    const res = await fetch('/api/products/categories', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      credentials: 'include',
                      body: JSON.stringify({ oldSlug: c.slug, isPublished: true }),
                    }).then((r) => r.json());
                    if (res.ok) {
                      loadTabData('categories');
                      refreshStoreData();
                      toast(`Category "${c.name}" is now Live!`, 'success');
                    } else toast(res.error || 'Failed', 'error');
                  }
                };
                return (
                <div
                  key={c.slug}
                  className="admin-card"
                  style={{
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    opacity: isLive ? 1 : 0.72,
                    border: isLive ? undefined : '1px dashed var(--line-2)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                      <div style={{ width: 62, height: 62, borderRadius: 12, overflow: 'hidden', background: 'var(--paper)', border: '1px solid var(--line)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                        {c.image ? (
                          <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>No img</span>
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {c.count} live{hiddenProds > 0 ? ` · ${hiddenProds} hidden` : ''}
                        </div>
                        {c.tagline ? (
                          <div style={{ fontSize: 11.5, color: 'var(--ink-2)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.tagline}</div>
                        ) : null}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="kv-btn-outline"
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        title="Edit category / change image"
                        onClick={() => setCatModal({
                          oldSlug: c.slug,
                          name: c.name,
                          tagline: c.tagline || '',
                          image: c.image || '',
                          seoTitle: c.seoTitle || '',
                          seoDescription: c.seoDescription || '',
                          guideHeading: c.guideHeading || '',
                          guideText: c.guideText || '',
                          faqs: Array.isArray(c.faqs) ? c.faqs.map((f) => ({ q: f.q || '', a: f.a || '' })) : [],
                        })}
                      >
                        <Pencil style={{ width: 14, height: 14 }} />
                      </button>
                      <button
                        type="button"
                        className="kv-btn-outline"
                        style={{ padding: '6px 10px', color: '#b23a27' }}
                        title="Delete category"
                        onClick={async () => {
                          if (!confirm(`Delete category ${c.name}?`)) return;
                          const res = await fetch('/api/products/categories', {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify({ slug: c.slug, action: 'delete' }),
                          }).then((r) => r.json());
                          if (res.ok) {
                            loadTabData('categories');
                            refreshStoreData();
                            toast('Category deleted', 'success');
                          } else toast(res.error || 'Error', 'error');
                        }}
                      >
                        <Trash2 style={{ width: 14, height: 14 }} />
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: isLive ? '#23784b' : '#b23a27' }}>
                      {isLive ? 'Visible in store' : 'Hidden from store'}
                    </span>
                    <button
                      type="button"
                      className={`kv-pub-toggle ${isLive ? 'on' : ''}`}
                      onClick={handleToggleCat}
                      role="switch"
                      aria-checked={isLive}
                      title={isLive ? 'Hide category' : 'Show category'}
                    >
                      <span className="kv-pub-track"><span className="kv-pub-knob" /></span>
                      <span className="kv-pub-label">{isLive ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div>
            <h1 className="kv-display" style={{ fontSize: 30, marginBottom: 18 }}>Orders Management</h1>
            <div className="kv-filter-pills">
              {['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                <button key={s} type="button" className={`kv-filter-pill ${orderStatusFilter === s ? 'active' : ''}`} onClick={() => setOrderStatusFilter(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div className="admin-card" style={{ padding: 22, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', fontSize: 11.5, color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: 10 }}>Order ID</th>
                    <th style={{ padding: 10 }}>Customer</th>
                    <th style={{ padding: 10 }}>Product</th>
                    <th style={{ padding: 10 }}>Payment</th>
                    <th style={{ padding: 10 }}>Total</th>
                    <th style={{ padding: 10 }}>Status</th>
                    <th style={{ padding: 10 }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {orders
                    .filter((o) => orderStatusFilter === 'All' || o.orderStatus === orderStatusFilter)
                    .map((o) => (
                      <tr
                        key={o.orderId}
                        onClick={() => setOrderModal(o)}
                        style={{ borderBottom: '1px solid var(--line)', fontSize: 13, cursor: 'pointer' }}
                      >
                        <td style={{ padding: 10 }} className="kv-mono">
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span>{o.orderId}</span>
                            <CopyButton value={o.orderId} label="" ariaLabel={`Copy order ID ${o.orderId}`} />
                          </div>
                        </td>
                        <td style={{ padding: 10 }}>
                          <strong>{o.customerName}</strong><br />
                          <span>{o.customerPhone} · {o.customerCity}</span><br />
                          <small style={{ color: 'var(--muted)' }}>{o.customerAddress}</small>
                        </td>
                        <td style={{ padding: 10 }}>
                          {Array.isArray(o.items) && o.items.length > 0 ? (
                            <div style={{ display: 'grid', gap: 4 }}>
                              {o.items.map((it, idx) => (
                                <div key={idx}>
                                  {it.productName} × {it.quantity} <span className="kv-mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>({formatPKR(it.productTotal)})</span>
                                </div>
                              ))}
                              <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Shipping: {formatPKR(o.shipping)}</div>
                            </div>
                          ) : (
                            `${o.productName} × ${o.quantity}`
                          )}
                        </td>
                        <td style={{ padding: 10 }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 10px',
                              borderRadius: 999,
                              fontSize: 11.5,
                              fontWeight: 700,
                              whiteSpace: 'nowrap',
                              background: o.paymentMethod === 'cod' ? 'rgba(180, 83, 9, 0.12)' : 'rgba(35, 120, 75, 0.12)',
                              color: o.paymentMethod === 'cod' ? '#b45309' : '#23784b',
                            }}
                          >
                            {o.paymentMethod === 'cod' ? `COD${o.codFee ? ` (+${formatPKR(o.codFee)})` : ' (+6%)'}` : 'Advance'}
                          </span>
                        </td>
                        <td style={{ padding: 10 }} className="kv-mono">{formatPKR(o.grandTotal)}</td>
                        <td style={{ padding: 10 }} onClick={(e) => e.stopPropagation()}>
                          <select
                            value={o.orderStatus}
                            onChange={async (e) => {
                              const status = e.target.value;
                              const res = await fetch(`/api/orders/${o.orderId}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                credentials: 'include',
                                body: JSON.stringify({ status }),
                              }).then((r) => r.json());
                              if (res.ok) {
                                setOrders((prev) => prev.map((x) => (x.orderId === o.orderId ? { ...x, orderStatus: status } : x)));
                                toast(`Order ${o.orderId} updated to ${status}`, 'success');
                              }
                            }}
                            style={{ padding: '6px 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--paper)' }}
                          >
                            {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td style={{ padding: 10 }}>
                          <button type="button" className="kv-btn-outline" style={{ padding: '5px 12px', fontSize: 12 }} onClick={(e) => { e.stopPropagation(); setOrderModal(o); }}>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REVIEWS */}
        {tab === 'reviews' && (
          <div>
            <h1 className="kv-display" style={{ fontSize: 30, marginBottom: 18 }}>Customer Reviews</h1>
            <div style={{ display: 'grid', gap: 14 }}>
              {reviews.map((r) => (
                <div key={r._id} className="admin-card" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <strong>{r.name}</strong> · <span style={{ color: '#d4922a' }}>{'★'.repeat(r.rating)}</span> · <small style={{ color: 'var(--muted)' }}>{r.productSlug} ({r.status})</small>
                    <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--ink-2)' }}>{r.text}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="kv-btn-dark"
                      style={{ padding: '7px 14px', fontSize: 12 }}
                      onClick={async () => {
                        const res = await fetch(`/api/reviews/${r._id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({ status: 'approved' }),
                        }).then((res) => res.json());
                        if (res.ok) {
                          setReviews((prev) => prev.map((x) => (x._id === r._id ? { ...x, status: 'approved' } : x)));
                          refreshStoreData();
                          toast('Review approved!', 'success');
                        }
                      }}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="kv-btn-outline"
                      style={{ padding: '7px 12px', fontSize: 12, color: '#b23a27' }}
                      onClick={async () => {
                        const res = await fetch(`/api/reviews/${r._id}`, { method: 'DELETE', credentials: 'include' }).then((res) => res.json());
                        if (res.ok) {
                          setReviews((prev) => prev.filter((x) => x._id !== r._id));
                          toast('Review deleted', 'success');
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COLORS & THEME STUDIO */}
        {tab === 'colors' && (
          <div>
            <h1 className="kv-display" style={{ fontSize: 30, marginBottom: 18 }}>Colors &amp; Theme Studio</h1>
            <div className="admin-card" style={{ padding: 28, marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 8px' }}>Hero Slideshow Card Background</h3>
              <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 18 }}>Pick any color or make the Hero Slideshow Card background 100% transparent.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: 20, alignItems: 'center' }}>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="color"
                      value={themeCfg.heroCardBg}
                      onChange={(e) => {
                        const next = { ...themeCfg, heroCardBg: e.target.value, heroCardTransparent: false };
                        setThemeCfg(next);
                        applyThemeVars(next);
                      }}
                      style={{ width: 44, height: 40, borderRadius: 10, border: '1px solid var(--line)' }}
                    />
                    <input
                      type="text"
                      value={themeCfg.heroCardBg}
                      onChange={(e) => {
                        const next = { ...themeCfg, heroCardBg: e.target.value, heroCardTransparent: false };
                        setThemeCfg(next);
                        if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) applyThemeVars(next);
                      }}
                      className="kv-mono"
                      style={{ padding: '8px 12px', borderRadius: 12, border: '1px solid var(--line)', width: 110 }}
                    />
                  </div>

                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(themeCfg.heroCardTransparent)}
                      onChange={(e) => {
                        const next = { ...themeCfg, heroCardTransparent: e.target.checked };
                        setThemeCfg(next);
                        applyThemeVars(next);
                      }}
                      style={{ width: 18, height: 18 }}
                    />
                    <span>Make Hero Card Background Transparent</span>
                  </label>
                </div>

                <div
                  style={{
                    height: 150,
                    borderRadius: 22,
                    display: 'grid',
                    placeItems: 'center',
                    background: themeCfg.heroCardTransparent ? 'transparent' : themeCfg.heroCardBg,
                    border: themeCfg.heroCardTransparent ? '1.5px dashed var(--line-2)' : 'none',
                    boxShadow: themeCfg.heroCardTransparent ? 'none' : 'var(--sh-tile)',
                  }}
                >
                  <span className="kv-mono" style={{ fontSize: 12 }}>{themeCfg.heroCardTransparent ? 'Transparent' : themeCfg.heroCardBg}</span>
                </div>
              </div>
            </div>

            <div className="admin-card" style={{ padding: 28, marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 16px' }}>Overall Website Colors</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
                {[
                  { key: 'paper', label: 'Page Canvas (--paper)' },
                  { key: 'surface', label: 'Card Surface (--surface)' },
                  { key: 'accent', label: 'Primary Accent (--accent)' },
                  { key: 'ink', label: 'Text & Dark Buttons (--ink)' },
                  { key: 'toneSand', label: 'Pastel Sand' },
                  { key: 'toneSage', label: 'Pastel Sage' },
                  { key: 'toneButter', label: 'Pastel Butter' },
                  { key: 'toneBlush', label: 'Pastel Blush' },
                  { key: 'toneSky', label: 'Pastel Sky' },
                ].map((c) => (
                  <div key={c.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 14, border: '1px solid var(--line)', background: 'var(--paper)' }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{c.label}</span>
                    <input
                      type="color"
                      value={themeCfg[c.key] || '#ffffff'}
                      onChange={(e) => {
                        const next = { ...themeCfg, [c.key]: e.target.value };
                        setThemeCfg(next);
                        applyThemeVars(next);
                      }}
                      style={{ width: 38, height: 34, borderRadius: 8, border: '1px solid var(--line)' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="kv-btn-dark"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/settings', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      credentials: 'include',
                      body: JSON.stringify({
                        primaryColor: themeCfg.accent,
                        secondaryColor: themeCfg.ink,
                        themeColors: themeCfg,
                      }),
                    }).then((r) => r.json());
                    if (res.ok) {
                      if (res.settings) setSettings(res.settings);
                      applyThemeVars(themeCfg);
                      await refreshStoreData();
                      toast('Colors saved permanently to MongoDB!', 'success');
                    } else {
                      toast(res.error || 'Failed to save colors', 'error');
                    }
                  } catch {
                    toast('Network error while saving colors', 'error');
                  }
                }}
              >
                <Check style={{ width: 16, height: 16 }} /> Save &amp; Apply All Colors
              </button>
              <button
                type="button"
                className="kv-btn-outline"
                onClick={() => {
                  setThemeCfg(DEFAULT_THEME);
                  applyThemeVars(DEFAULT_THEME);
                  toast('Preview reset to defaults — click Save to persist.', 'success');
                }}
              >
                <RotateCcw style={{ width: 15, height: 15 }} /> Reset Default
              </button>
            </div>
          </div>
        )}

        {/* WEBSITE SETTINGS */}
        {tab === 'settings' && (
          <div>
            <h1 className="kv-display" style={{ fontSize: 30, marginBottom: 18 }}>Website Settings</h1>
            <form
              className="admin-card"
              style={{ padding: 28, display: 'grid', gap: 16 }}
              onSubmit={async (e) => {
                e.preventDefault();
                const payload = {
                  ...settings,
                  heroDesktopInterval: Math.max(1, Math.min(60, Number(settings.heroDesktopInterval ?? settings.heroInterval) || 4)),
                  heroMobileInterval: Math.max(1, Math.min(60, Number(settings.heroMobileInterval ?? settings.heroInterval) || 3)),
                };
                const res = await fetch('/api/settings', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify(payload),
                }).then((r) => r.json());
                if (res.ok) {
                  if (res.settings) setSettings(res.settings);
                  refreshStoreData();
                  toast('Website settings saved!', 'success');
                }
              }}
            >
              <div className="kv-field-grid">
                <div className="kv-input-wrap">
                  <label>Website Name</label>
                  <input value={settings.websiteName || ''} onChange={(e) => setSettings({ ...settings, websiteName: e.target.value })} />
                </div>
                <div className="kv-input-wrap">
                  <label>Flat Shipping Rate (Rs.)</label>
                  <input type="number" value={settings.shippingRate ?? 250} onChange={(e) => setSettings({ ...settings, shippingRate: Number(e.target.value) })} />
                </div>
                <div className="kv-input-wrap">
                  <label>COD Fee (%)</label>
                  <input type="number" min="0" max="50" step="0.5" value={settings.codFeePercent ?? 6} onChange={(e) => setSettings({ ...settings, codFeePercent: Number(e.target.value) })} />
                </div>
                <div className="kv-input-wrap" style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 22 }}>
                  <input
                    id="cod-enabled"
                    type="checkbox"
                    checked={settings.codEnabled !== false}
                    onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })}
                    style={{ width: 18, height: 18 }}
                  />
                  <label htmlFor="cod-enabled" style={{ margin: 0, cursor: 'pointer' }}>Enable Cash on Delivery (COD)</label>
                </div>
                <div className="kv-input-wrap">
                  <label>WhatsApp Display Number</label>
                  <input value={settings.whatsappNumber || ''} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} />
                </div>
                <div className="kv-input-wrap">
                  <label>WhatsApp Intl (923...)</label>
                  <input value={settings.whatsappIntl || ''} onChange={(e) => setSettings({ ...settings, whatsappIntl: e.target.value })} />
                </div>
                <div className="kv-input-wrap" style={{ gridColumn: '1 / -1' }}>
                  <label>Hero Headline</label>
                  <input value={settings.heroTitle || ''} onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })} />
                </div>
                <div className="kv-input-wrap" style={{ gridColumn: '1 / -1' }}>
                  <label>Hero Subtitle</label>
                  <textarea rows={2} value={settings.heroSubtitle || ''} onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })} />
                </div>
                <div className="kv-input-wrap" style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--line)', paddingTop: 14, marginTop: 4 }}>
                  <label style={{ fontWeight: 700, fontSize: 13 }}>Home Promo / Deal Banner (Hot Selling Section)</label>
                </div>
                <div className="kv-input-wrap">
                  <label>Promo Kicker</label>
                  <input value={settings.dealKicker || ''} onChange={(e) => setSettings({ ...settings, dealKicker: e.target.value })} placeholder="Special Mega Offer · 2026" />
                </div>
                <div className="kv-input-wrap">
                  <label>Promo Title</label>
                  <input value={settings.dealTitle || ''} onChange={(e) => setSettings({ ...settings, dealTitle: e.target.value })} placeholder="Hot Selling Gadgets & Essentials" />
                </div>
                <div className="kv-input-wrap" style={{ gridColumn: '1 / -1' }}>
                  <label>Promo Subtitle</label>
                  <textarea rows={2} value={settings.dealSubtitle || ''} onChange={(e) => setSettings({ ...settings, dealSubtitle: e.target.value })} />
                </div>
                <div className="kv-input-wrap" style={{ gridColumn: '1 / -1' }}>
                  <label>Promo Banner Image</label>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                    {settings.dealImage && (
                      <img src={settings.dealImage} alt="Promo" style={{ width: 120, height: 68, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--line)' }} />
                    )}
                    <input
                      value={settings.dealImage || ''}
                      onChange={(e) => setSettings({ ...settings, dealImage: e.target.value })}
                      placeholder="https://..."
                      style={{ flex: 1, minWidth: 200 }}
                    />
                    <label className="kv-btn-outline" style={{ padding: '8px 14px', fontSize: 12, cursor: 'pointer' }}>
                      <Upload style={{ width: 14, height: 14 }} /> Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const url = await handleUploadImage(file);
                            setSettings({ ...settings, dealImage: url });
                            toast('Promo image uploaded!', 'success');
                          } catch (err) {
                            toast(err.message, 'error');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* SECTION 1: DESKTOP HERO POSTER BANNERS (MULTI + AUTO-ROTATE + OPTIONAL NO-LINK) */}
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18, marginTop: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>1. Desktop Hero Poster Banners</h3>
                    <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                      Sirf <strong>desktop</strong> screen ke liye. Recommended size: <strong>1600 × 680 px</strong> (~2.35:1 wide). Agar 1 se zyadah pictures hongi to khud rotate hongi; <strong>No Link</strong> choose karne par click se kuch nahi hoga.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', background: 'var(--paper)', border: '1px solid var(--line)', padding: '5px 10px', borderRadius: 10 }}>
                      <span>Slide Time:</span>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={settings.heroDesktopInterval ?? settings.heroInterval ?? 4}
                        onChange={(e) => setSettings({ ...settings, heroDesktopInterval: e.target.value === '' ? '' : Math.max(1, Math.min(60, Number(e.target.value))) })}
                        style={{ width: 54, padding: '4px 6px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', fontSize: 12.5, textAlign: 'center' }}
                        title="Kitne second baad agla desktop poster aye"
                      />
                      <span style={{ color: 'var(--muted)', fontWeight: 500 }}>sec</span>
                    </label>
                    <button
                      type="button"
                      className="kv-btn-outline"
                      style={{ padding: '7px 14px', fontSize: 12.5 }}
                      onClick={() => setSettings({
                        ...settings,
                        heroDesktopBanners: [...(settings.heroDesktopBanners || []), { image: '', link: 'none', productSlug: '', noLink: true }],
                      })}
                    >
                      <Plus style={{ width: 14, height: 14 }} /> Add Desktop Poster
                    </button>
                  </div>
                </div>
                {(settings.heroDesktopBanners || []).length > 1 && (
                  <p style={{ fontSize: 12, color: 'var(--accent)', margin: '0 0 10px', fontWeight: 600 }}>
                    Auto-rotate ON: Agla desktop poster har {Math.max(1, Number(settings.heroDesktopInterval ?? settings.heroInterval ?? 4) || 4)} second baad ayega ({(settings.heroDesktopBanners || []).length} posters).
                  </p>
                )}

                <div style={{ display: 'grid', gap: 12 }}>
                  {(settings.heroDesktopBanners || []).length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>No desktop posters added yet. Click &quot;Add Desktop Poster&quot; above (otherwise first mobile banner is shown as fallback).</p>
                  ) : (
                    (settings.heroDesktopBanners || []).map((b, idx) => {
                      const banners = [...(settings.heroDesktopBanners || [])];
                      const moveBanner = (dir) => {
                        const target = idx + dir;
                        if (target < 0 || target >= banners.length) return;
                        [banners[idx], banners[target]] = [banners[target], banners[idx]];
                        setSettings({ ...settings, heroDesktopBanners: banners });
                      };
                      const updateBanner = (patch) => {
                        banners[idx] = { ...banners[idx], ...patch };
                        setSettings({ ...settings, heroDesktopBanners: banners });
                      };
                      const removeBanner = () => {
                        setSettings({ ...settings, heroDesktopBanners: banners.filter((_, i) => i !== idx) });
                      };
                      const selectVal = b.noLink || b.link === 'none' ? '__none__' : (b.productSlug || (b.link === '/shop' ? '__shop__' : ''));
                      return (
                        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '124px 1fr auto', gap: 12, alignItems: 'center', padding: 12, borderRadius: 14, border: '1px solid var(--line)', background: 'var(--paper)' }}>
                          <div style={{ width: 124, height: 56, borderRadius: 10, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--line)', display: 'grid', placeItems: 'center' }}>
                            {b.image ? <img src={b.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, color: 'var(--muted)' }}>No img</span>}
                          </div>
                          <div style={{ display: 'grid', gap: 8, minWidth: 0 }}>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <select
                                value={selectVal}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  if (v === '__none__') {
                                    updateBanner({ productSlug: '', link: 'none', noLink: true });
                                  } else if (v === '__shop__' || v === '') {
                                    updateBanner({ productSlug: '', link: '/shop', noLink: false });
                                  } else {
                                    updateBanner({ productSlug: v, link: `/product/${v}`, noLink: false });
                                  }
                                }}
                                style={{ flex: 1, minWidth: 190, padding: '7px 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)', fontSize: 12.5 }}
                              >
                                <option value="__none__">No Link (Static Poster Only)</option>
                                <option value="__shop__">Link to Shop All (/shop)</option>
                                {products.map((p) => (
                                  <option key={p.id} value={p.slug}>Product: {p.name}</option>
                                ))}
                              </select>
                              <label className="kv-btn-outline" style={{ padding: '6px 12px', fontSize: 12, cursor: 'pointer' }}>
                                <Upload style={{ width: 13, height: 13 }} /> Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  style={{ display: 'none' }}
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    try {
                                      const url = await handleUploadImage(file);
                                      updateBanner({ image: url });
                                      toast('Desktop poster uploaded!', 'success');
                                    } catch (err) {
                                      toast(err.message, 'error');
                                    }
                                  }}
                                />
                              </label>
                            </div>
                            <input
                              value={b.image || ''}
                              onChange={(e) => updateBanner({ image: e.target.value })}
                              placeholder="Desktop Poster URL (https://...)"
                              style={{ width: '100%', padding: '7px 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)', fontSize: 12 }}
                            />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <button type="button" className="kv-btn-outline" style={{ padding: '4px 8px', fontSize: 11 }} disabled={idx === 0} onClick={() => moveBanner(-1)} title="Move Up">↑</button>
                            <button type="button" className="kv-btn-outline" style={{ padding: '4px 8px', fontSize: 11 }} disabled={idx === banners.length - 1} onClick={() => moveBanner(1)} title="Move Down">↓</button>
                            <button type="button" className="kv-btn-outline" style={{ padding: '4px 8px', fontSize: 11, color: '#b23a27' }} onClick={removeBanner} title="Delete Poster">×</button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* SECTION 2: MOBILE HERO SLIDESHOW BANNERS (PURE IMAGE, OPTIONAL NO-LINK) */}
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18, marginTop: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>2. Mobile Hero Slideshow Banners</h3>
                    <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                      Sirf <strong>mobile</strong> screen ke liye (pure picture, koi text overlay nahi). Recommended size: <strong>900 × 410 px</strong>. <strong>No Link</strong> select karein to sirf poster rahega.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', background: 'var(--paper)', border: '1px solid var(--line)', padding: '5px 10px', borderRadius: 10 }}>
                      <span>Slide Time:</span>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={settings.heroMobileInterval ?? settings.heroInterval ?? 3}
                        onChange={(e) => setSettings({ ...settings, heroMobileInterval: e.target.value === '' ? '' : Math.max(1, Math.min(60, Number(e.target.value))) })}
                        style={{ width: 54, padding: '4px 6px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', fontSize: 12.5, textAlign: 'center' }}
                        title="Kitne second baad agla mobile banner aye"
                      />
                      <span style={{ color: 'var(--muted)', fontWeight: 500 }}>sec</span>
                    </label>
                    <button
                      type="button"
                      className="kv-btn-outline"
                      style={{ padding: '7px 14px', fontSize: 12.5 }}
                      onClick={() => setSettings({
                        ...settings,
                        heroBanners: [...(settings.heroBanners || []), { image: '', link: 'none', productSlug: '', noLink: true }],
                      })}
                    >
                      <Plus style={{ width: 14, height: 14 }} /> Add Mobile Banner
                    </button>
                  </div>
                </div>
                {(settings.heroBanners || []).length > 1 && (
                  <p style={{ fontSize: 12, color: 'var(--accent)', margin: '0 0 10px', fontWeight: 600 }}>
                    Auto-rotate ON: Agla mobile banner har {Math.max(1, Number(settings.heroMobileInterval ?? settings.heroInterval ?? 3) || 3)} second baad ayega ({(settings.heroBanners || []).length} banners).
                  </p>
                )}

                <div style={{ display: 'grid', gap: 12 }}>
                  {(settings.heroBanners || []).length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>No custom mobile banners yet. Add one above or featured products will be shown automatically.</p>
                  ) : (
                    (settings.heroBanners || []).map((b, idx) => {
                      const banners = [...(settings.heroBanners || [])];
                      const moveBanner = (dir) => {
                        const target = idx + dir;
                        if (target < 0 || target >= banners.length) return;
                        [banners[idx], banners[target]] = [banners[target], banners[idx]];
                        setSettings({ ...settings, heroBanners: banners });
                      };
                      const updateBanner = (patch) => {
                        banners[idx] = { ...banners[idx], ...patch };
                        setSettings({ ...settings, heroBanners: banners });
                      };
                      const removeBanner = () => {
                        setSettings({ ...settings, heroBanners: banners.filter((_, i) => i !== idx) });
                      };
                      const selectVal = b.noLink || b.link === 'none' ? '__none__' : (b.productSlug || (b.link === '/shop' ? '__shop__' : ''));
                      return (
                        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '84px 1fr auto', gap: 12, alignItems: 'center', padding: 12, borderRadius: 14, border: '1px solid var(--line)', background: 'var(--paper)' }}>
                          <div style={{ width: 84, height: 64, borderRadius: 10, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--line)', display: 'grid', placeItems: 'center' }}>
                            {b.image ? <img src={b.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, color: 'var(--muted)' }}>No img</span>}
                          </div>
                          <div style={{ display: 'grid', gap: 8, minWidth: 0 }}>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <select
                                value={selectVal}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  if (v === '__none__') {
                                    updateBanner({ productSlug: '', link: 'none', noLink: true });
                                  } else if (v === '__shop__' || v === '') {
                                    updateBanner({ productSlug: '', link: '/shop', noLink: false });
                                  } else {
                                    updateBanner({ productSlug: v, link: `/product/${v}`, noLink: false });
                                  }
                                }}
                                style={{ flex: 1, minWidth: 180, padding: '7px 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)', fontSize: 12.5 }}
                              >
                                <option value="__none__">No Link (Static Poster Only)</option>
                                <option value="__shop__">Link to Shop All (/shop)</option>
                                {products.map((p) => (
                                  <option key={p.id} value={p.slug}>Product: {p.name}</option>
                                ))}
                              </select>
                              <label className="kv-btn-outline" style={{ padding: '6px 12px', fontSize: 12, cursor: 'pointer' }}>
                                <Upload style={{ width: 13, height: 13 }} /> Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  style={{ display: 'none' }}
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    try {
                                      const url = await handleUploadImage(file);
                                      updateBanner({ image: url });
                                      toast('Banner image uploaded!', 'success');
                                    } catch (err) {
                                      toast(err.message, 'error');
                                    }
                                  }}
                                />
                              </label>
                            </div>
                            <input
                              value={b.image || ''}
                              onChange={(e) => updateBanner({ image: e.target.value })}
                              placeholder="Banner Image URL (https://...)"
                              style={{ width: '100%', padding: '7px 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)', fontSize: 12 }}
                            />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <button type="button" className="kv-btn-outline" style={{ padding: '4px 8px', fontSize: 11 }} disabled={idx === 0} onClick={() => moveBanner(-1)} title="Move Up">↑</button>
                            <button type="button" className="kv-btn-outline" style={{ padding: '4px 8px', fontSize: 11 }} disabled={idx === banners.length - 1} onClick={() => moveBanner(1)} title="Move Down">↓</button>
                            <button type="button" className="kv-btn-outline" style={{ padding: '4px 8px', fontSize: 11, color: '#b23a27' }} onClick={removeBanner} title="Delete Banner">×</button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <button type="submit" className="kv-btn-dark" style={{ width: 'fit-content' }}>
                <Check style={{ width: 16, height: 16 }} /> Save Website Settings
              </button>
            </form>
          </div>
        )}
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {prodModal && (
        <div className="admin-modal-overlay show" onClick={() => setProdModal(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 640, maxHeight: '90vh', overflowY: 'auto', padding: 28 }}>
            <h2 className="kv-display" style={{ fontSize: 24, margin: '0 0 18px' }}>{prodModal.id ? 'Edit Product' : 'Add Product'}</h2>
            <form
              style={{ display: 'grid', gap: 14 }}
              onSubmit={async (e) => {
                e.preventDefault();
                const isEdit = Boolean(prodModal.id);
                const url = isEdit ? `/api/products/admin/${prodModal.id}` : '/api/products';
                const method = isEdit ? 'PUT' : 'POST';
                const res = await fetch(url, {
                  method,
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify(prodModal),
                }).then((r) => r.json());
                if (res.ok) {
                  setProdModal(null);
                  loadTabData('products');
                  refreshStoreData();
                  toast(isEdit ? 'Product updated!' : 'Product created!', 'success');
                } else {
                  toast(res.error || 'Failed to save product', 'error');
                }
              }}
            >
              <div className="kv-field-grid">
                <div className="kv-input-wrap">
                  <label>Product Name *</label>
                  <input value={prodModal.name} onChange={(e) => setProdModal({ ...prodModal, name: e.target.value })} required />
                </div>
                <div className="kv-input-wrap">
                  <label>Category *</label>
                  <select value={prodModal.category} onChange={(e) => setProdModal({ ...prodModal, category: e.target.value })} style={{ width: '100%', padding: '11px 14px', borderRadius: 14, border: '1px solid var(--line)', background: 'var(--paper)' }}>
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                </div>
                <div className="kv-input-wrap">
                  <label>Price (Rs.) *</label>
                  <input type="number" min="0" value={prodModal.price} onChange={(e) => setProdModal({ ...prodModal, price: Number(e.target.value) })} required />
                </div>
                <div className="kv-input-wrap">
                  <label>Stock *</label>
                  <input type="number" min="0" value={prodModal.stock} onChange={(e) => setProdModal({ ...prodModal, stock: Number(e.target.value) })} required />
                </div>
              </div>

              <div className="kv-input-wrap">
                <label>Short Description</label>
                <input value={prodModal.shortDescription || ''} onChange={(e) => setProdModal({ ...prodModal, shortDescription: e.target.value })} />
              </div>

              <div className="kv-input-wrap">
                <label>Full Description</label>
                <textarea rows={3} value={prodModal.description || ''} onChange={(e) => setProdModal({ ...prodModal, description: e.target.value })} />
              </div>

              <div className="kv-input-wrap">
                <label>Product Images ({(prodModal.images || []).length}) — Drag/Move Main Photo First</label>
                {(prodModal.images || []).length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10, marginBottom: 10 }}>
                    {(prodModal.images || []).map((imgUrl, idx) => {
                      const imgs = [...(prodModal.images || [])];
                      const moveImg = (dir) => {
                        const target = idx + dir;
                        if (target < 0 || target >= imgs.length) return;
                        [imgs[idx], imgs[target]] = [imgs[target], imgs[idx]];
                        setProdModal({ ...prodModal, images: imgs });
                      };
                      const removeImg = () => {
                        setProdModal({ ...prodModal, images: imgs.filter((_, i) => i !== idx) });
                      };
                      return (
                        <div key={`${imgUrl}-${idx}`} style={{ position: 'relative', borderRadius: 12, border: idx === 0 ? '2px solid var(--accent)' : '1px solid var(--line)', background: 'var(--paper)', padding: 6, display: 'grid', gap: 6 }}>
                          {idx === 0 && (
                            <span style={{ position: 'absolute', top: 4, left: 4, background: 'var(--accent)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 999 }}>Main</span>
                          )}
                          <img src={imgUrl} alt="" style={{ width: '100%', height: 78, objectFit: 'contain', borderRadius: 8, background: 'var(--surface)' }} />
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                            <button type="button" className="kv-btn-outline" style={{ padding: '2px 6px', fontSize: 11 }} disabled={idx === 0} onClick={() => moveImg(-1)} title="Move Left">←</button>
                            <button type="button" className="kv-btn-outline" style={{ padding: '2px 6px', fontSize: 11 }} disabled={idx === imgs.length - 1} onClick={() => moveImg(1)} title="Move Right">→</button>
                            <button type="button" className="kv-btn-outline" style={{ padding: '2px 6px', fontSize: 11, color: '#b23a27' }} onClick={removeImg} title="Delete Image">×</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <input
                  value={(prodModal.images || []).join(', ')}
                  onChange={(e) => setProdModal({ ...prodModal, images: e.target.value.split(',').map((u) => u.trim()).filter(Boolean) })}
                  placeholder="https://..."
                />
                <label className="kv-btn-outline" style={{ marginTop: 8, width: 'fit-content', padding: '7px 14px', fontSize: 12, cursor: 'pointer' }}>
                  <Upload style={{ width: 14, height: 14 }} /> Upload Image to Cloudinary
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const url = await handleUploadImage(file);
                        setProdModal({ ...prodModal, images: [...(prodModal.images || []), url] });
                        toast('Image uploaded!', 'success');
                      } catch (err) {
                        toast(err.message, 'error');
                      }
                    }}
                  />
                </label>
              </div>

              <div className="kv-input-wrap" style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ margin: 0 }}>Variations ({(prodModal.variations || []).length})</label>
                  <button
                    type="button"
                    className="kv-btn-outline"
                    style={{ padding: '5px 12px', fontSize: 12 }}
                    onClick={() => setProdModal({
                      ...prodModal,
                      variations: [...(prodModal.variations || []), { name: '', price: prodModal.price || 0, image: '' }],
                    })}
                  >
                    + Add Variation
                  </button>
                </div>
                <input
                  value={prodModal.variationTitle || ''}
                  onChange={(e) => setProdModal({ ...prodModal, variationTitle: e.target.value })}
                  placeholder="Variation Title (e.g. Color, Size, Options)"
                  style={{ marginBottom: 10 }}
                />
                {(prodModal.variations || []).map((v, vIdx) => {
                  const vars = [...(prodModal.variations || [])];
                  const updateVar = (patch) => {
                    vars[vIdx] = { ...vars[vIdx], ...patch };
                    setProdModal({ ...prodModal, variations: vars });
                  };
                  const removeVar = () => {
                    setProdModal({ ...prodModal, variations: vars.filter((_, i) => i !== vIdx) });
                  };
                  return (
                    <div key={vIdx} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 90px auto', gap: 8, alignItems: 'center', marginBottom: 8, padding: 8, borderRadius: 12, background: 'var(--paper)', border: '1px solid var(--line)' }}>
                      <label style={{ cursor: 'pointer', position: 'relative', width: 38, height: 38, borderRadius: 8, border: '1px dashed var(--line-2)', display: 'grid', placeItems: 'center', overflow: 'hidden', background: 'var(--surface)' }} title="Upload variation image">
                        {v.image ? (
                          <img src={v.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <Upload style={{ width: 14, height: 14, color: 'var(--muted)' }} />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const url = await handleUploadImage(file);
                              updateVar({ image: url });
                              toast('Variation image uploaded!', 'success');
                            } catch (err) {
                              toast(err.message, 'error');
                            }
                          }}
                        />
                      </label>
                      <div style={{ display: 'grid', gap: 4 }}>
                        <input
                          value={v.name || ''}
                          onChange={(e) => updateVar({ name: e.target.value })}
                          placeholder="Name (e.g. Pink)"
                          style={{ padding: '6px 10px', fontSize: 12.5 }}
                        />
                        <input
                          value={v.image || ''}
                          onChange={(e) => updateVar({ image: e.target.value })}
                          placeholder="Image URL (optional)"
                          style={{ padding: '5px 10px', fontSize: 11.5 }}
                        />
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={v.price ?? ''}
                        onChange={(e) => updateVar({ price: e.target.value === '' ? undefined : Number(e.target.value) })}
                        placeholder="Price"
                        style={{ padding: '6px 8px', fontSize: 12.5 }}
                      />
                      <button type="button" className="kv-btn-outline" style={{ padding: '6px 10px', fontSize: 12, color: '#b23a27' }} onClick={removeVar} title="Remove Variation">×</button>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: 18 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <input type="checkbox" checked={prodModal.isPublished !== false} onChange={(e) => setProdModal({ ...prodModal, isPublished: e.target.checked })} /> Published
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <input type="checkbox" checked={Boolean(prodModal.featured)} onChange={(e) => setProdModal({ ...prodModal, featured: e.target.checked })} /> Featured on Home
                </label>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="kv-btn-outline" onClick={() => setProdModal(null)}>Cancel</button>
                <button type="submit" className="kv-btn-dark">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {orderModal && (
        <div className="admin-modal-overlay show" onClick={() => setOrderModal(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto', padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
              <div>
                <p className="kv-kicker" style={{ margin: 0 }}>Order Details</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', margin: '4px 0 2px' }}>
                  <h2 className="kv-display kv-mono" style={{ fontSize: 22, margin: 0 }}>{orderModal.orderId}</h2>
                  <CopyButton value={orderModal.orderId} label="Copy" ariaLabel="Copy order ID" />
                </div>
                {orderModal.createdAt && (
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
                    {new Date(orderModal.createdAt).toLocaleString()}
                  </p>
                )}
              </div>
              <select
                value={orderModal.orderStatus}
                onChange={async (e) => {
                  const status = e.target.value;
                  const res = await fetch(`/api/orders/${orderModal.orderId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ status }),
                  }).then((r) => r.json());
                  if (res.ok) {
                    setOrderModal({ ...orderModal, orderStatus: status });
                    setOrders((prev) => prev.map((x) => (x.orderId === orderModal.orderId ? { ...x, orderStatus: status } : x)));
                    toast(`Order ${orderModal.orderId} updated to ${status}`, 'success');
                  }
                }}
                style={{ padding: '7px 12px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--paper)', fontWeight: 600 }}
              >
                {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Customer Info */}
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--paper)', border: '1px solid var(--line)', marginBottom: 14, display: 'grid', gap: 6, fontSize: 13 }}>
              <div style={{ fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)' }}>Customer Information</div>
              <div><strong>Name:</strong> {orderModal.customerName}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><strong>Phone:</strong> <a href={`tel:${orderModal.customerPhone}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>{orderModal.customerPhone}</a><CopyButton value={orderModal.customerPhone} label="Copy" ariaLabel="Copy customer phone" /></div>
              {orderModal.utm?.utm_source && (
                <div style={{ marginTop: 4, padding: '6px 10px', borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--line)', fontSize: 12 }}>
                  <strong>Source (UTM):</strong>{' '}
                  <span className="kv-mono">
                    {orderModal.utm.utm_source}
                    {orderModal.utm.utm_medium ? ` / ${orderModal.utm.utm_medium}` : ''}
                    {orderModal.utm.utm_campaign ? ` · ${orderModal.utm.utm_campaign}` : ''}
                  </span>
                </div>
              )}
              {orderModal.customerEmail && <div><strong>Email:</strong> {orderModal.customerEmail}</div>}
              <div><strong>City:</strong> {orderModal.customerCity}</div>
              <div><strong>Address:</strong> {orderModal.customerAddress}</div>
              {orderModal.customerNotes && (
                <div style={{ marginTop: 4, padding: '8px 10px', borderRadius: 8, background: 'var(--surface)', border: '1px dashed var(--line-2)' }}>
                  <strong>Notes:</strong> {orderModal.customerNotes}
                </div>
              )}
            </div>

            {/* Order Items */}
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--paper)', border: '1px solid var(--line)', marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)', marginBottom: 10 }}>Items Ordered</div>
              <div style={{ display: 'grid', gap: 8 }}>
                {(Array.isArray(orderModal.items) && orderModal.items.length > 0
                  ? orderModal.items
                  : [{
                      productName: orderModal.productName || orderModal.name || 'Product',
                      productPrice: orderModal.productPrice ?? orderModal.price ?? orderModal.productTotal ?? 0,
                      quantity: orderModal.quantity ?? orderModal.qty ?? 1,
                      productTotal: orderModal.productTotal ?? 0,
                      selectedVariation: orderModal.selectedVariation,
                    }]
                ).map((it, idx) => {
                  const itemName = it.productName || it.name || orderModal.productName || 'Product';
                  const itemQty = it.quantity ?? it.qty ?? orderModal.quantity ?? 1;
                  const itemTotal = it.productTotal ?? it.total ?? (it.productPrice ? it.productPrice * itemQty : orderModal.productTotal) ?? 0;
                  const itemPrice = it.productPrice ?? it.price ?? (itemQty > 0 ? Math.round(itemTotal / itemQty) : itemTotal) ?? 0;
                  return (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--line)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        {it.selectedVariation?.image && (
                          <img src={it.selectedVariation.image} alt="" style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{itemName}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                            {it.selectedVariation?.name ? `Option: ${it.selectedVariation.name} · ` : ''}
                            {formatPKR(itemPrice)} × {itemQty}
                          </div>
                        </div>
                      </div>
                      <div className="kv-mono" style={{ fontWeight: 700, fontSize: 13.5, flexShrink: 0 }}>
                        {formatPKR(itemTotal)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Payment & Totals */}
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--paper)', border: '1px solid var(--line)', display: 'grid', gap: 6, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Payment Method</span>
                <strong style={{ color: orderModal.paymentMethod === 'cod' ? '#b45309' : '#23784b' }}>
                  {orderModal.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Advance Payment'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Items Subtotal</span>
                <span className="kv-mono">{formatPKR(orderModal.productTotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Shipping</span>
                <span className="kv-mono">{formatPKR(orderModal.shipping)}</span>
              </div>
              {Number(orderModal.codFee) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>COD Fee (6%)</span>
                  <span className="kv-mono">{formatPKR(orderModal.codFee)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 8, marginTop: 4, fontSize: 15, fontWeight: 700 }}>
                <span>Grand Total</span>
                <span className="kv-mono">{formatPKR(orderModal.grandTotal)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
              <button type="button" className="kv-btn-dark" onClick={() => setOrderModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY MODAL */}
      {catModal && (
        <div className="admin-modal-overlay show" onClick={() => setCatModal(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto', padding: 28 }}>
            <h2 className="kv-display" style={{ fontSize: 24, margin: '0 0 18px' }}>Edit Category</h2>
            <form
              style={{ display: 'grid', gap: 14 }}
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/products/categories', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({
                    oldSlug: catModal.oldSlug,
                    name: catModal.name,
                    tagline: catModal.tagline || '',
                    image: catModal.image || '',
                    seoTitle: catModal.seoTitle || '',
                    seoDescription: catModal.seoDescription || '',
                    guideHeading: catModal.guideHeading || '',
                    guideText: catModal.guideText || '',
                    faqs: Array.isArray(catModal.faqs) ? catModal.faqs : [],
                  }),
                }).then((r) => r.json());
                if (res.ok) {
                  setCatModal(null);
                  loadTabData('categories');
                  refreshStoreData();
                  toast('Category updated!', 'success');
                } else {
                  toast(res.error || 'Failed to update category', 'error');
                }
              }}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ width: 108, height: 108, borderRadius: 16, overflow: 'hidden', background: 'var(--paper)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {catModal.image ? (
                    <img src={catModal.image} alt={catModal.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>No image</span>
                  )}
                </div>
                <div style={{ display: 'grid', gap: 8, flex: 1, minWidth: 180 }}>
                  <label className="kv-btn-dark" style={{ padding: '9px 14px', fontSize: 12.5, cursor: catUploading ? 'wait' : 'pointer', justifyContent: 'center', width: 'fit-content' }}>
                    <Upload style={{ width: 14, height: 14 }} /> {catUploading ? 'Uploading…' : 'Upload New Image'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={catUploading}
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setCatUploading(true);
                        try {
                          const url = await handleUploadImage(file);
                          setCatModal((prev) => (prev ? { ...prev, image: url } : prev));
                          toast('Image uploaded! Click Save Changes.', 'success');
                        } catch (err) {
                          toast(err.message, 'error');
                        } finally {
                          setCatUploading(false);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                  {catModal.image && (
                    <button
                      type="button"
                      className="kv-btn-outline"
                      style={{ padding: '6px 12px', fontSize: 12, color: '#b23a27', width: 'fit-content' }}
                      onClick={() => setCatModal({ ...catModal, image: '' })}
                    >
                      Remove Image
                    </button>
                  )}
                </div>
              </div>

              <div className="kv-input-wrap">
                <label>Image URL</label>
                <input
                  value={catModal.image}
                  onChange={(e) => setCatModal({ ...catModal, image: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="kv-input-wrap">
                <label>Category Name *</label>
                <input
                  value={catModal.name}
                  onChange={(e) => setCatModal({ ...catModal, name: e.target.value })}
                  required
                />
                <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                  Sirf picture change karni ho to naam wahi rehne dein taake URL na badle.
                </span>
              </div>

              <div className="kv-input-wrap">
                <label>Category Description / Tagline</label>
                <input
                  value={catModal.tagline}
                  onChange={(e) => setCatModal({ ...catModal, tagline: e.target.value })}
                  placeholder="Short description..."
                />
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, display: 'grid', gap: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>SEO, Bottom Keyword Guide &amp; FAQs</div>

                <div className="kv-input-wrap">
                  <label>SEO Title (optional, 55–60 chars)</label>
                  <input
                    value={catModal.seoTitle || ''}
                    onChange={(e) => setCatModal({ ...catModal, seoTitle: e.target.value })}
                    placeholder="e.g. Mini Printer Price in Pakistan | QARVAN"
                  />
                </div>

                <div className="kv-input-wrap">
                  <label>SEO Meta Description (optional, 140–160 chars)</label>
                  <textarea
                    rows={2}
                    value={catModal.seoDescription || ''}
                    onChange={(e) => setCatModal({ ...catModal, seoDescription: e.target.value })}
                    placeholder="Search snippet description with main keyword, Rs.250 delivery & COD..."
                  />
                </div>

                <div className="kv-input-wrap">
                  <label>Bottom Guide Heading</label>
                  <input
                    value={catModal.guideHeading || ''}
                    onChange={(e) => setCatModal({ ...catModal, guideHeading: e.target.value })}
                    placeholder="e.g. Mini Printer Price in Pakistan — Buying Guide"
                  />
                </div>

                <div className="kv-input-wrap">
                  <label>Bottom Guide Text (har paragraph ke beech ek khaali line chhoren)</label>
                  <textarea
                    rows={5}
                    value={catModal.guideText || ''}
                    onChange={(e) => setCatModal({ ...catModal, guideText: e.target.value })}
                    placeholder="Helpful buying guide text shown below the product grid..."
                  />
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontWeight: 600, fontSize: 13 }}>FAQ Questions &amp; Answers</label>
                    <button
                      type="button"
                      className="kv-btn-outline"
                      style={{ padding: '5px 12px', fontSize: 12 }}
                      onClick={() => setCatModal({
                        ...catModal,
                        faqs: [...(catModal.faqs || []), { q: '', a: '' }],
                      })}
                    >
                      <Plus style={{ width: 13, height: 13 }} /> Add FAQ
                    </button>
                  </div>

                  {(catModal.faqs || []).length === 0 ? (
                    <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>
                      Koi custom FAQ save nahi — page default SEO FAQs use karega.
                    </p>
                  ) : (
                    (catModal.faqs || []).map((faq, idx) => (
                      <div key={idx} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--line)', background: 'var(--paper)', display: 'grid', gap: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)' }}>FAQ #{idx + 1}</span>
                          <button
                            type="button"
                            className="kv-btn-outline"
                            style={{ padding: '4px 8px', fontSize: 11, color: '#b23a27' }}
                            onClick={() => setCatModal({
                              ...catModal,
                              faqs: (catModal.faqs || []).filter((_, i) => i !== idx),
                            })}
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          value={faq.q || ''}
                          onChange={(e) => {
                            const next = [...(catModal.faqs || [])];
                            next[idx] = { ...next[idx], q: e.target.value };
                            setCatModal({ ...catModal, faqs: next });
                          }}
                          placeholder="Question..."
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)' }}
                        />
                        <textarea
                          rows={2}
                          value={faq.a || ''}
                          onChange={(e) => {
                            const next = [...(catModal.faqs || [])];
                            next[idx] = { ...next[idx], a: e.target.value };
                            setCatModal({ ...catModal, faqs: next });
                          }}
                          placeholder="Answer..."
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)' }}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="kv-btn-outline" onClick={() => setCatModal(null)}>Cancel</button>
                <button type="submit" className="kv-btn-dark" disabled={catUploading}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HIDE / SHOW CATEGORY MODAL */}
      {catHideModal && (() => {
        const c = catHideModal.category;
        const otherCats = categories.filter((o) => o.slug !== c.slug && o.isPublished !== false);
        const totalProds = c.totalCount ?? c.count ?? 0;
        const hiddenProds = c.hiddenCount ?? 0;
        return (
          <div className="admin-modal-overlay show" onClick={() => setCatHideModal(null)} style={{ position: 'fixed', inset: 0, zIndex: 210, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 460, padding: 26 }}>
              {catHideModal.mode === 'hide' ? (
                <>
                  <h2 className="kv-display" style={{ fontSize: 22, margin: '0 0 8px' }}>Hide “{c.name}”</h2>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-2)', margin: '0 0 16px' }}>
                    Is category mein <strong>{totalProds} product{totalProds !== 1 ? 's' : ''}</strong> hain. Hide karte waqt kya karna hai?
                  </p>
                  <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
                    <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: 12, borderRadius: 12, border: `1.5px solid ${catHideModal.action === 'hideProducts' ? 'var(--ink)' : 'var(--line)'}`, cursor: 'pointer', background: 'var(--paper)' }}>
                      <input
                        type="radio"
                        name="catHideAction"
                        checked={catHideModal.action === 'hideProducts'}
                        onChange={() => setCatHideModal({ ...catHideModal, action: 'hideProducts' })}
                        style={{ marginTop: 3 }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>Hide category &amp; all its products</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>Category aur us ke saare products store se temporarily hide ho jayenge.</div>
                      </div>
                    </label>

                    <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: 12, borderRadius: 12, border: `1.5px solid ${catHideModal.action === 'shift' ? 'var(--ink)' : 'var(--line)'}`, cursor: otherCats.length ? 'pointer' : 'not-allowed', opacity: otherCats.length ? 1 : 0.55, background: 'var(--paper)' }}>
                      <input
                        type="radio"
                        name="catHideAction"
                        disabled={!otherCats.length}
                        checked={catHideModal.action === 'shift'}
                        onChange={() => setCatHideModal({ ...catHideModal, action: 'shift', targetCategorySlug: catHideModal.targetCategorySlug || otherCats[0]?.slug || '' })}
                        style={{ marginTop: 3 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>Hide category &amp; shift products to another category</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: catHideModal.action === 'shift' ? 8 : 0 }}>
                          Products live rahenge aur neeche selected category mein move ho jayenge.
                        </div>
                        {catHideModal.action === 'shift' && otherCats.length > 0 && (
                          <select
                            value={catHideModal.targetCategorySlug}
                            onChange={(e) => setCatHideModal({ ...catHideModal, targetCategorySlug: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--surface)', fontSize: 13 }}
                          >
                            {otherCats.map((o) => (
                              <option key={o.slug} value={o.slug}>{o.name}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </label>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    <button type="button" className="kv-btn-outline" onClick={() => setCatHideModal(null)}>Cancel</button>
                    <button
                      type="button"
                      className="kv-btn-dark"
                      onClick={async () => {
                        if (catHideModal.action === 'shift' && !catHideModal.targetCategorySlug) {
                          toast('Please select a destination category.', 'error');
                          return;
                        }
                        const res = await fetch('/api/products/categories', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({
                            oldSlug: c.slug,
                            isPublished: false,
                            action: catHideModal.action,
                            targetCategorySlug: catHideModal.action === 'shift' ? catHideModal.targetCategorySlug : undefined,
                          }),
                        }).then((r) => r.json());
                        if (res.ok) {
                          setCatHideModal(null);
                          loadTabData('categories');
                          refreshStoreData();
                          toast(
                            catHideModal.action === 'shift'
                              ? `Category hidden & ${res.affectedProducts || 0} product(s) shifted!`
                              : `Category & ${res.affectedProducts || 0} product(s) hidden!`,
                            'success'
                          );
                        } else toast(res.error || 'Failed', 'error');
                      }}
                    >
                      Confirm Hide
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="kv-display" style={{ fontSize: 22, margin: '0 0 8px' }}>Turn ON “{c.name}”</h2>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-2)', margin: '0 0 14px' }}>
                    Is category mein <strong>{hiddenProds} hidden product{hiddenProds !== 1 ? 's' : ''}</strong> hain.
                  </p>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, border: '1px solid var(--line)', background: 'var(--paper)', marginBottom: 18, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={catHideModal.restoreProducts}
                      onChange={(e) => setCatHideModal({ ...catHideModal, restoreProducts: e.target.checked })}
                      style={{ width: 17, height: 17 }}
                    />
                    <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                      Sath hi saare {hiddenProds} hidden product{hiddenProds !== 1 ? 's' : ''} bhi ON (visible) kar dein
                    </span>
                  </label>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    <button type="button" className="kv-btn-outline" onClick={() => setCatHideModal(null)}>Cancel</button>
                    <button
                      type="button"
                      className="kv-btn-dark"
                      onClick={async () => {
                        const res = await fetch('/api/products/categories', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({
                            oldSlug: c.slug,
                            isPublished: true,
                            restoreProducts: catHideModal.restoreProducts,
                          }),
                        }).then((r) => r.json());
                        if (res.ok) {
                          setCatHideModal(null);
                          loadTabData('categories');
                          refreshStoreData();
                          toast(
                            catHideModal.restoreProducts
                              ? `Category & ${res.affectedProducts || 0} product(s) are now Live!`
                              : `Category "${c.name}" is now Live!`,
                            'success'
                          );
                        } else toast(res.error || 'Failed', 'error');
                      }}
                    >
                      Turn ON Category
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

