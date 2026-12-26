'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '@/components/StoreContext';
import { ProductCard, formatPKR } from '@/components/ProductCard';
import { getProductDisplayName, sanitizeBrand } from '@/lib/seo';
import { optimizeImageUrl } from '@/lib/helpers';

export function HomeClient({ realReviewStats = null }) {
  const { settings, categories, products, shippingRate, addToBag } = useStore();
  const [activeCat, setActiveCat] = useState('all');
  const [slideIdx, setSlideIdx] = useState(0);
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
      : (settings?.heroImages || []).map((img) => ({ image: img, link: '/shop', productSlug: '' }));

    if (raw.length > 0) {
      return raw.map((b, i) => {
        const slug = b.productSlug || '';
        const linked = slug ? products.find((p) => p.slug === slug || p.id === slug) : null;
        const fallback = featuredPool[i % Math.max(1, featuredPool.length)] || null;
        const target = linked || (!b.link || b.link === '/shop' || b.link === '#/shop' ? fallback : null);
        return {
          image: b.image || (target?.images?.[0]) || settings?.heroImage || 'https://picsum.photos/600/600',
          title: target ? getProductDisplayName(target) : (sanitizeBrand(settings?.websiteName) || 'QARVAN'),
          priceText: target ? formatPKR(target.price) : 'View Offer',
          href: target ? `/product/${target.slug}` : (b.link?.replace(/^#/, '') || '/shop'),
          product: target,
        };
      });
    }

    return featuredPool.slice(0, 5).map((p) => ({
      image: p.images?.[0] || 'https://picsum.photos/600/600',
      title: getProductDisplayName(p),
      priceText: formatPKR(p.price),
      href: `/product/${p.slug}`,
      product: p,
    }));
  }, [settings, products, featuredPool]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const ms = Math.max(1.5, Number(settings?.heroInterval) || 3) * 1000;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, ms);
    return () => clearInterval(id);
  }, [heroSlides.length, settings?.heroInterval]);

  const visibleCategories = useMemo(
    () => categories.filter((c) => Number(c.count || 0) > 0),
    [categories]
  );

  const currentSlide = heroSlides[slideIdx % Math.max(1, heroSlides.length)] || null;
  const subCat = visibleCategories[0] || null;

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
        {/* MOBILE ONLY: Full-Bleed Hero Banner + Trust Strip */}
        <div className="kv-mob-hero">
          <div className="kv-mob-banner">
            {currentSlide && (
              <Link href={currentSlide.href} className="kv-mob-slide-link">
                <img
                  src={optimizeImageUrl(currentSlide.image, 900)}
                  alt={currentSlide.title}
                  className="kv-mob-slide-img"
                  loading="eager"
                  fetchPriority="high"
                />
                <div className="kv-mob-slide-grad" />
                <div className="kv-mob-slide-caption">
                  <span className="kv-mob-slide-price">{currentSlide.priceText}</span>
                  <span className="kv-mob-slide-title">{currentSlide.title}</span>
                </div>
              </Link>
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
          <div className="kv-hero-grid">
            <div className="kv-hero-left">
              <div className="kv-hero-main">
                <div>
                  <h1 className="kv-hero-h1" style={{ marginTop: 0 }}>
                    {heroTitle}
                  </h1>
                  <p className="kv-hero-sub">
                    {heroSubtitle}
                  </p>
                  <div className="kv-hero-ctas">
                    <Link href="/shop" className="kv-btn-dark">
                      {settings?.heroBtn1Text || 'Shop all products'} <ArrowRight style={{ width: 16, height: 16 }} />
                    </Link>
                    <a href="#home-cats" className="kv-btn-outline">
                      {settings?.heroBtn2Text || 'Browse categories'}
                    </a>
                  </div>
                </div>

                <div className="kv-hero-proof">
                  <div className="kv-avatars">
                    <span style={{ background: '#d8c2ab' }}>Q</span>
                    <span style={{ background: '#9ba791' }}>PK</span>
                    <span style={{ background: '#c59886' }}>★</span>
                  </div>
                  <p className="kv-proof-text">
                    {reviewStats.count > 0 && reviewStats.avg ? (
                      <><strong>★ {reviewStats.avg} average ({reviewStats.count} reviews)</strong> · {cleanStats}</>
                    ) : (
                      cleanStats
                    )}
                  </p>
                </div>
              </div>

              <div className="kv-hero-subcards">
                <Link href={subCat ? `/category/${subCat.slug}` : '/shop'} className="kv-subcard kv-subcard-butter">
                  <div>
                    <p className="kv-kicker">{subCat ? subCat.name : 'Top Pick'}</p>
                    <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 4px' }}>Curated Picks</h2>
                    <p style={{ fontSize: 12, color: 'var(--ink-2)', margin: 0 }}>
                      {subCat ? `${subCat.count} ${subCat.count === 1 ? 'item' : 'items'}` : 'Explore catalog'} <ArrowUpRight style={{ width: 13, height: 13, display: 'inline', verticalAlign: 'middle' }} />
                    </p>
                  </div>
                  <img
                    src={optimizeImageUrl(subCat?.image || settings?.heroImage || 'https://picsum.photos/200/200', 400)}
                    alt={subCat ? subCat.name : 'QARVAN featured category'}
                    loading="lazy"
                  />
                </Link>

                <div className="kv-subcard kv-subcard-white">
                  <div>
                    <p className="kv-kicker">{settings?.usp2Title || 'Nationwide Delivery'}</p>
                    <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 4px' }}>
                      {settings?.usp1Title || `Flat ${formatPKR(shippingRate)}`}
                    </h2>
                    <p style={{ fontSize: 12, color: 'var(--ink-2)', margin: 0 }}>
                      {settings?.usp2Sub || 'Advance payment (free) or COD (+6% fee).'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
                    <div style={{ flex: 1, height: 1, borderBottom: '1.5px dashed var(--line-2)' }} />
                    <span className="kv-truck-badge"><Truck style={{ width: 16, height: 16 }} /></span>
                  </div>
                </div>
              </div>
            </div>

            {currentSlide && (
              <div className="kv-hero-feature">
                <div className="kv-feature-top">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <span className="kv-kicker">Featured Pick</span>
                    <h2 className="kv-display kv-hero-feature-title" style={{ fontSize: 26, margin: '6px 0 0', lineHeight: 1.1 }}>
                      {currentSlide.title}
                    </h2>
                  </div>
                  <svg viewBox="0 0 100 100" className="kv-stamp-svg" aria-hidden="true">
                    <defs><path id="kv-stamp-path" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" /></defs>
                    <text fontSize="9.5" fontWeight="600" letterSpacing="2.1" fill="currentColor">
                      <textPath href="#kv-stamp-path">QARVAN · GENUINE STOCK · </textPath>
                    </text>
                  </svg>
                </div>

                <Link href={currentSlide.href} className="kv-feature-img-wrap">
                  <img
                    src={optimizeImageUrl(currentSlide.image, 1000)}
                    alt={currentSlide.title}
                    className="kv-hero-feature-img"
                    loading="eager"
                    fetchPriority="high"
                  />
                </Link>

                {heroSlides.length > 1 && (
                  <div className="kv-hero-slide-controls">
                    <button type="button" className="kv-hero-slide-arrow" onClick={() => setSlideIdx((slideIdx - 1 + heroSlides.length) % heroSlides.length)} aria-label="Previous slide">
                      <ChevronLeft style={{ width: 15, height: 15 }} />
                    </button>
                    <div className="kv-hero-slide-dots">
                      {heroSlides.map((_, i) => (
                        <button key={i} type="button" className={`kv-hero-slide-dot ${i === slideIdx ? 'active' : ''}`} onClick={() => setSlideIdx(i)} aria-label={`Slide ${i + 1}`} />
                      ))}
                    </div>
                    <button type="button" className="kv-hero-slide-arrow" onClick={() => setSlideIdx((slideIdx + 1) % heroSlides.length)} aria-label="Next slide">
                      <ChevronRight style={{ width: 15, height: 15 }} />
                    </button>
                  </div>
                )}

                <div className="kv-feature-bar">
                  <span className="kv-mono" style={{ fontWeight: 700, fontSize: 15 }}>{currentSlide.priceText}</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link href={currentSlide.href} className="kv-btn-outline" style={{ padding: '8px 14px', fontSize: 12 }}>Details</Link>
                    {currentSlide.product && (
                      Array.isArray(currentSlide.product.variations) && currentSlide.product.variations.length > 0 ? (
                        <Link href={currentSlide.href} className="kv-btn-dark" style={{ padding: '8px 16px', fontSize: 12 }}>
                          Select Option
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="kv-btn-dark"
                          style={{ padding: '8px 16px', fontSize: 12 }}
                          onClick={(e) => addToBag(currentSlide.product, 1, null, e.currentTarget)}
                        >
                          Add to Bag
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}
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
                <img className="kv-cat-img" src={optimizeImageUrl(c.image || `https://picsum.photos/seed/rp-cat-${c.slug}/400/400.jpg`, 500)} alt={c.name} loading="lazy" />
              </Link>
            ))}
            {visibleCategories.slice(0, 5).map((c) => (
              <Link key={`dup-${c.slug}`} href={`/category/${c.slug}`} className="kv-cat-tile kv-cat-dup" aria-hidden="true">
                <div className="kv-cat-top">
                  <div>
                    <h3 className="kv-cat-name">{c.name}</h3>
                  </div>
                </div>
                <img className="kv-cat-img" src={optimizeImageUrl(c.image || `https://picsum.photos/seed/rp-cat-${c.slug}/400/400.jpg`, 500)} alt={c.name} loading="lazy" />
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

