'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronRight, Flame, LayoutGrid, RotateCcw, ShieldCheck, Sparkles, Tag, Truck } from 'lucide-react';
import { useStore } from '@/components/StoreContext';
import { ProductCard, formatPKR } from '@/components/ProductCard';
import { getProductDisplayName, sanitizeBrand } from '@/lib/seo';
import { optimizeImageUrl } from '@/lib/helpers';
import { HOME_CATEGORY_IMAGES, HOME_PRODUCT_IMAGES } from '@/lib/homeProductImages';

export function HomeClient({ realReviewStats = null }) {
  const { settings, categories, products, shippingRate, addToBag } = useStore();
  const [activeCat, setActiveCat] = useState('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const [deskIdx, setDeskIdx] = useState(0);
  const catGridRef = useRef(null);
  const catPausedRef = useRef(false);

  useEffect(() => {
    const el = catGridRef.current;
    if (!el || categories.length === 0) return;
    let rafId = 0;
    const step = () => {
      if (window.innerWidth <= 768 && !catPausedRef.current) {
        const half = el.scrollWidth / 2;
        if (half > el.clientWidth) {
          el.scrollLeft += 0.55;
          if (el.scrollLeft >= half) el.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [categories.length]);

  const featuredPool = useMemo(() => {
    const f = products.filter((p) => p.featured);
    return f.length ? f : products;
  }, [products]);

  const heroSlides = useMemo(() => {
    const raw = (settings?.heroBanners && settings.heroBanners.length > 0)
      ? settings.heroBanners
      : (settings?.heroImages || []).map((img) => ({ image: img, link: '/shop', productSlug: '', noLink: false }));

    if (raw.length > 0) {
      return raw.map((b, i) => {
        const isNoLink = Boolean(b.noLink) || b.link === 'none';
        const slug = isNoLink ? '' : (b.productSlug || '');
        const linked = slug ? products.find((p) => p.slug === slug || p.id === slug) : null;
        const fallback = !isNoLink ? (featuredPool[i % Math.max(1, featuredPool.length)] || null) : null;
        const target = linked || (!isNoLink && (!b.link || b.link === '/shop' || b.link === '#/shop') ? fallback : null);
        return {
          image: b.image || (target && HOME_PRODUCT_IMAGES[target.slug]) || (target?.images?.[0]) || settings?.heroImage || 'https://picsum.photos/600/600',
          title: target ? getProductDisplayName(target) : (sanitizeBrand(settings?.websiteName) || 'QARVAN'),
          href: isNoLink ? '' : (target ? `/product/${target.slug}` : (b.link?.replace(/^#/, '') || '/shop')),
          noLink: isNoLink,
          product: target,
        };
      });
    }

    return featuredPool.slice(0, 5).map((p) => ({
      image: HOME_PRODUCT_IMAGES[p.slug] || p.images?.[0] || 'https://picsum.photos/600/600',
      title: getProductDisplayName(p),
      href: `/product/${p.slug}`,
      noLink: false,
      product: p,
    }));
  }, [settings, products, featuredPool]);

  const desktopSlides = useMemo(() => {
    if (Array.isArray(settings?.heroDesktopBanners) && settings.heroDesktopBanners.length > 0) {
      return settings.heroDesktopBanners
        .filter((b) => b?.image)
        .map((b) => {
          const isNoLink = Boolean(b.noLink) || b.link === 'none';
          const href = isNoLink
            ? ''
            : (b.productSlug ? `/product/${b.productSlug}` : (b.link?.replace(/^#/, '') || '/shop'));
          return {
            image: b.image,
            href,
            noLink: isNoLink,
            title: sanitizeBrand(settings?.websiteName) || 'QARVAN Poster',
          };
        });
    }
    if (settings?.heroDesktopImage) {
      const link = settings.heroDesktopLink === 'none' ? '' : (settings.heroDesktopLink || '/shop');
      return [{ image: settings.heroDesktopImage, href: link, noLink: !link, title: sanitizeBrand(settings?.websiteName) || 'QARVAN Poster' }];
    }
    return heroSlides.length > 0 ? [heroSlides[0]] : [];
  }, [settings, heroSlides]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const rawSec = Number(settings?.heroMobileInterval ?? settings?.heroInterval);
    const sec = Number.isFinite(rawSec) && rawSec >= 1 ? rawSec : 3;
    const ms = Math.max(1, sec) * 1000;
    const id = setInterval(() => {
      if (typeof window !== 'undefined' && window.innerWidth <= 768) {
        setSlideIdx((prev) => (prev + 1) % heroSlides.length);
      }
    }, ms);
    return () => clearInterval(id);
  }, [heroSlides.length, settings?.heroMobileInterval, settings?.heroInterval]);

  useEffect(() => {
    if (desktopSlides.length <= 1) return;
    const rawSec = Number(settings?.heroDesktopInterval ?? settings?.heroInterval);
    const sec = Number.isFinite(rawSec) && rawSec >= 1 ? rawSec : 4;
    const ms = Math.max(1, sec) * 1000;
    const id = setInterval(() => {
      if (typeof window !== 'undefined' && window.innerWidth > 768) {
        setDeskIdx((prev) => (prev + 1) % desktopSlides.length);
      }
    }, ms);
    return () => clearInterval(id);
  }, [desktopSlides.length, settings?.heroDesktopInterval, settings?.heroInterval]);

  const visibleCategories = useMemo(
    () => categories.filter((c) => Number(c.count || 0) > 0),
    [categories]
  );

  const currentSlide = heroSlides[slideIdx % Math.max(1, heroSlides.length)] || null;
  const activeDeskSlide = desktopSlides[deskIdx % Math.max(1, desktopSlides.length)] || null;

  const filteredProducts = useMemo(() => {
    const list = activeCat === 'all' ? products : products.filter((p) => p.category === activeCat);
    return list.slice(0, 8);
  }, [products, activeCat]);

  const reviewStats = useMemo(() => {
    if (realReviewStats && typeof realReviewStats.count === 'number') {
      return realReviewStats;
    }
    const reviewed = products.filter((p) => Number(p.reviewCount || 0) > 0);
    const totalCount = reviewed.reduce((acc, p) => acc + Number(p.reviewCount || 0), 0);
    if (totalCount === 0) return { avg: null, count: 0 };
    const weightedSum = reviewed.reduce((acc, p) => acc + Number(p.rating || 0) * Number(p.reviewCount || 0), 0);
    return { avg: (weightedSum / totalCount).toFixed(1), count: totalCount };
  }, [realReviewStats, products]);

  const rawHeroTitle = sanitizeBrand(settings?.heroTitle || '');
  const heroTitle = (!rawHeroTitle || /^Smart Gadgets & Everyday Essentials/i.test(rawHeroTitle))
    ? 'Mini Printers, Thermal Rolls & Smart Gadgets, Delivered to Your Door.'
    : rawHeroTitle;

  const rawHeroSubtitle = sanitizeBrand(settings?.heroSubtitle || '');
  const hasCoreKeywords = /mini\s*printer/i.test(rawHeroSubtitle) && /thermal\s*roll/i.test(rawHeroSubtitle);
  const heroSubtitle = (rawHeroSubtitle && hasCoreKeywords)
    ? rawHeroSubtitle
    : `Portable thermal printers, 57mm paper rolls, rechargeable USB fans, party supplies and everyday essentials — delivered across Pakistan with flat ${formatPKR(shippingRate)} shipping, Advance Payment or Cash on Delivery (+6%).`;

  const rawStats = sanitizeBrand(settings?.heroStats || '');
  const cleanStats = /1,?200\+\s*happy\s*customers/i.test(rawStats) || !rawStats
    ? '24h dispatch · 2–4 working days delivery · COD & Advance Payment'
    : rawStats;

  const marqueeWords = [
    'Pocket Printers & Thermal Rolls',
    'Smart Gadgets',
    'Everyday Essentials',
    'COD (+6%) & Advance Pay',
    `Flat ${formatPKR(shippingRate)} Shipping`,
    '24h Nationwide Dispatch',
  ];

  return (
    <>
      <section className="kv-hero-wrap">
        {/* MOBILE ONLY: Pure Picture Hero Banner + Trust Strip (no text overlays) */}
        <div className="kv-mob-hero">
          <div className="kv-mob-banner">
            {currentSlide && (
              currentSlide.noLink || !currentSlide.href ? (
                <div className="kv-mob-slide-link">
                  <img
                    src={optimizeImageUrl(currentSlide.image, 900)}
                    alt={currentSlide.title}
                    className="kv-mob-slide-img"
                    loading="eager"
                    fetchPriority="high"
                  />
                </div>
              ) : (
                <Link href={currentSlide.href} className="kv-mob-slide-link">
                  <img
                    src={optimizeImageUrl(currentSlide.image, 900)}
                    alt={currentSlide.title}
                    className="kv-mob-slide-img"
                    loading="eager"
                    fetchPriority="high"
                  />
                </Link>
              )
            )}

            {heroSlides.length > 1 && (
              <div className="kv-mob-slide-counter kv-mono">
                {(slideIdx % heroSlides.length) + 1}/{heroSlides.length}
              </div>
            )}
          </div>

          <div className="kv-mob-trust">
            <span><ShieldCheck style={{ width: 14, height: 14 }} /> COD &amp; Advance</span>
            <span className="kv-mob-trust-sep">|</span>
            <span><Truck style={{ width: 14, height: 14 }} /> Flat {formatPKR(shippingRate)}</span>
            <span className="kv-mob-trust-sep">|</span>
            <span><RotateCcw style={{ width: 14, height: 14 }} /> 7-Day Return</span>
          </div>
        </div>

        <div className="container">
          {/* DESKTOP ONLY: Modern Categories Sidebar + Full-Bleed Poster (Auto-rotates if > 1 banner) */}
          <div className="el-desktop-hero">
            <aside className="el-dept-panel" aria-label="Browse Categories">
              <div className="el-dept-head">
                <span className="el-dept-head-icon">
                  <LayoutGrid style={{ width: 15, height: 15 }} />
                </span>
                <div>
                  <span className="el-dept-eyebrow kv-mono">Browse</span>
                  <strong>Categories</strong>
                </div>
              </div>

              <div className="el-dept-quick">
                <Link href="/shop" className="el-quick-pill">
                  <Flame style={{ width: 13, height: 13 }} />
                  <span>Deals</span>
                </Link>
                <Link href="/shop?sort=newest" className="el-quick-pill">
                  <Sparkles style={{ width: 13, height: 13 }} />
                  <span>New</span>
                </Link>
                <Link href="/shop" className="el-quick-pill">
                  <Tag style={{ width: 13, height: 13 }} />
                  <span>All</span>
                </Link>
              </div>

              <nav className="el-dept-list">
                {visibleCategories.map((c) => (
                  <Link key={c.slug} href={`/category/${c.slug}`} className="el-dept-link">
                    <span className="el-dept-thumb">
                      <img src={optimizeImageUrl(HOME_CATEGORY_IMAGES[c.slug] || c.image || 'https://picsum.photos/80/80', 120)} alt="" loading="lazy" />
                    </span>
                    <span className="el-dept-name">{c.name}</span>
                    <span className="el-dept-meta">
                      <small>{c.count}</small>
                      <ChevronRight style={{ width: 14, height: 14 }} />
                    </span>
                  </Link>
                ))}
                {visibleCategories.length === 0 && (
                  <Link href="/shop" className="el-dept-link">
                    <span className="el-dept-name">Browse All Products</span>
                    <ChevronRight style={{ width: 14, height: 14 }} />
                  </Link>
                )}
              </nav>
            </aside>

            <div className="el-poster-wrap">
              {activeDeskSlide && (
                activeDeskSlide.noLink || !activeDeskSlide.href ? (
                  <div className="el-poster el-poster-static">
                    <img
                      src={optimizeImageUrl(activeDeskSlide.image, 1600)}
                      alt={activeDeskSlide.title}
                      className="el-poster-bg"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </div>
                ) : (
                  <Link href={activeDeskSlide.href} className="el-poster" aria-label={activeDeskSlide.title}>
                    <img
                      src={optimizeImageUrl(activeDeskSlide.image, 1600)}
                      alt={activeDeskSlide.title}
                      className="el-poster-bg"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </Link>
                )
              )}
              {desktopSlides.length > 1 && (
                <div className="el-poster-dots">
                  {desktopSlides.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`el-poster-dot ${i === (deskIdx % desktopSlides.length) ? 'active' : ''}`}
                      onClick={() => setDeskIdx(i)}
                      aria-label={`Poster ${i + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="kv-marquee">
            <div className="kv-marquee-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="kv-marquee-group">
                  {marqueeWords.map((w) => (
                    <span key={`${dup}-${w}`} className="kv-marquee-item">
                      <span>{w}</span>
                      <span className="kv-marquee-dot" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="home-cats" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="kv-sec-head">
            <div>
              <p className="kv-kicker">01 — Browse</p>
              <h2 className="kv-sec-title">Find your corner</h2>
            </div>
            <Link href="/shop" className="kv-link-more">All products <ArrowRight style={{ width: 16, height: 16 }} /></Link>
          </div>
          <div
            ref={catGridRef}
            className="kv-cat-grid"
            onTouchStart={() => { catPausedRef.current = true; }}
            onTouchEnd={() => { catPausedRef.current = false; }}
            onTouchCancel={() => { catPausedRef.current = false; }}
            onPointerDown={() => { catPausedRef.current = true; }}
            onPointerUp={() => { catPausedRef.current = false; }}
            onPointerCancel={() => { catPausedRef.current = false; }}
            onMouseEnter={() => { catPausedRef.current = true; }}
            onMouseLeave={() => { catPausedRef.current = false; }}
          >
            {visibleCategories.slice(0, 5).map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="kv-cat-tile">
                <div className="kv-cat-top">
                  <div>
                    <h3 className="kv-cat-name">{c.name}</h3>
                    <p className="kv-cat-count">{`${c.count} ${c.count === 1 ? 'product' : 'products'}`}</p>
                  </div>
                  <span className="kv-cat-arrow"><ArrowRight style={{ width: 16, height: 16 }} /></span>
                </div>
                <img className="kv-cat-img" src={optimizeImageUrl(HOME_CATEGORY_IMAGES[c.slug] || c.image || `https://picsum.photos/seed/rp-cat-${c.slug}/400/400.jpg`, 500)} alt={c.name} loading="lazy" />
              </Link>
            ))}
            {visibleCategories.slice(0, 5).map((c) => (
              <Link key={`dup-${c.slug}`} href={`/category/${c.slug}`} className="kv-cat-tile kv-cat-dup" aria-hidden="true">
                <div className="kv-cat-top">
                  <div>
                    <h3 className="kv-cat-name">{c.name}</h3>
                  </div>
                </div>
                <img className="kv-cat-img" src={optimizeImageUrl(HOME_CATEGORY_IMAGES[c.slug] || c.image || `https://picsum.photos/seed/rp-cat-${c.slug}/400/400.jpg`, 500)} alt={c.name} loading="lazy" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="kv-sec-head">
            <div>
              <p className="kv-kicker">02 — Best Sellers</p>
              <h2 className="kv-sec-title">Curated for you</h2>
            </div>
            <Link href="/shop" className="kv-link-more">View full shop <ArrowRight style={{ width: 16, height: 16 }} /></Link>
          </div>

          <div className="kv-filter-pills">
            <button type="button" className={`kv-filter-pill ${activeCat === 'all' ? 'active' : ''}`} onClick={() => setActiveCat('all')}>All</button>
            {visibleCategories.map((c) => (
              <button key={c.slug} type="button" className={`kv-filter-pill ${activeCat === c.slug ? 'active' : ''}`} onClick={() => setActiveCat(c.slug)}>
                {c.name}
              </button>
            ))}
          </div>

          <div className="kv-prod-grid">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="container">
          <div className="kv-deal-banner">
            <div>
              <p className="kv-kicker">{settings?.dealKicker || 'Special Mega Offer · 2026'}</p>
              <h2 className="kv-sec-title" style={{ marginTop: 10 }}>{settings?.dealTitle || 'Hot Selling Gadgets & Essentials'}</h2>
              <p style={{ color: 'var(--ink-2)', lineHeight: 1.65, margin: '14px 0 24px' }}>
                {sanitizeBrand(settings?.dealSubtitle || '').replace(/\bMini Thermal Printers\b/gi, 'Pocket Thermal Printers')}
              </p>
              <Link className="kv-btn-dark" href={(settings?.dealBtnHref || '/shop').replace(/^#/, '')}>
                {settings?.dealBtnText || 'Explore All Products'} <ArrowRight style={{ width: 16, height: 16 }} />
              </Link>
            </div>
            <div className="kv-deal-media">
              <img src={optimizeImageUrl(settings?.dealImage || settings?.heroImage || 'https://picsum.photos/600/400', 900)} alt={settings?.dealTitle || 'QARVAN featured deal'} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="container">
          <div className="kv-steps-grid">
            <div className="kv-step-tile"><span className="kv-step-num">01</span><h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Pick your product</h3><p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 13.5, lineHeight: 1.5 }}>Browse gadgets, everyday essentials &amp; accessories — no account needed.</p></div>
            <div className="kv-step-tile"><span className="kv-step-num">02</span><h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Add to Bag &amp; Checkout</h3><p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 13.5, lineHeight: 1.5 }}>{`Fill name, phone & address. Total calculates live with flat ${formatPKR(shippingRate)} shipping.`}</p></div>
            <div className="kv-step-tile"><span className="kv-step-num">03</span><h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Confirm &amp; Dispatch</h3><p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 13.5, lineHeight: 1.5 }}>Pay via Advance Payment (no extra fee) or Cash on Delivery (+6% COD fee). Dispatched within 24 hours — delivery in 2–4 working days.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}

