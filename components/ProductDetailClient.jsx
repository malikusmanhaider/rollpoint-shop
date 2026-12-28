'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, MapPin, MessageCircle, ShieldCheck, ShoppingBag, Star, Truck, X } from 'lucide-react';
import { useStore } from './StoreContext';
import { ProductCard, formatPKR } from './ProductCard';
import { CopyButton } from './CopyButton';
import { getProductDisplayName, getProductFullDescription } from '@/lib/seo';
import { optimizeImageUrl } from '@/lib/helpers';

export function ProductDetailClient({ product, related = [] }) {
  const router = useRouter();
  const { settings, shippingRate, addToBag, toast } = useStore();
  const displayName = getProductDisplayName(product);
  const fullDescription = getProductFullDescription(product);
  const images = (product.images && product.images.length > 0) ? product.images : ['https://picsum.photos/640/640'];
  const variations = Array.isArray(product.variations) ? product.variations : [];

  const [imgIdx, setImgIdx] = useState(0);
  const [thumbsExpanded, setThumbsExpanded] = useState(false);
  const galleryRef = useRef(null);
  const [varIdx, setVarIdx] = useState(null);
  const [qty, setQty] = useState(1);
  const [varModalOpen, setVarModalOpen] = useState(false);

  const [rvOpen, setRvOpen] = useState(false);
  const [rvName, setRvName] = useState('');
  const [rvRating, setRvRating] = useState(5);
  const [rvText, setRvText] = useState('');
  const [rvBusy, setRvBusy] = useState(false);

  const selectedVar = varIdx !== null ? variations[varIdx] : null;
  const activePrice = (selectedVar?.price !== null && selectedVar?.price !== undefined) ? selectedVar.price : product.price;
  const activeOldPrice = (selectedVar?.oldPrice !== null && selectedVar?.oldPrice !== undefined) ? selectedVar.oldPrice : product.oldPrice;
  const disc = activeOldPrice ? Math.round((1 - activePrice / activeOldPrice) * 100) : 0;
  const out = product.stock <= 0;

  const specsEntries = product.specifications ? Object.entries(product.specifications) : [];
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];

  const goToImage = (idx) => {
    setImgIdx(idx);
    const el = galleryRef.current;
    if (el && el.clientWidth > 0) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    }
  };

  const handleSelectVar = (idx) => {
    setVarIdx(idx);
    const v = variations[idx];
    if (v?.image) {
      const match = images.indexOf(v.image);
      if (match >= 0) goToImage(match);
    }
  };

  const handleAddToBag = (e) => {
    if (variations.length > 0 && !selectedVar) {
      setVarModalOpen(true);
      return;
    }
    addToBag(product, qty, selectedVar, e.currentTarget);
  };

  const handleBuyNow = (e) => {
    if (variations.length > 0 && !selectedVar) {
      setVarModalOpen(true);
      return;
    }
    addToBag(product, qty, selectedVar, e.currentTarget);
    router.push('/checkout');
  };

  const handleModalAdd = (e) => {
    if (!selectedVar) {
      toast(`Please select ${product.variationTitle || 'an option'} first.`, 'error');
      return;
    }
    addToBag(product, qty, selectedVar, e.currentTarget);
    setVarModalOpen(false);
  };

  const handleModalBuy = (e) => {
    if (!selectedVar) {
      toast(`Please select ${product.variationTitle || 'an option'} first.`, 'error');
      return;
    }
    addToBag(product, qty, selectedVar, e.currentTarget);
    setVarModalOpen(false);
    router.push('/checkout');
  };

  const renderInlineBold = (text) => {
    const parts = String(text || '').split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, idx) =>
      idx % 2 === 1 ? <strong key={idx}>{part}</strong> : part
    );
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (rvName.trim().length < 2 || rvText.trim().length < 5) {
      toast('Please enter your name and review (min 5 chars).', 'error');
      return;
    }
    setRvBusy(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: product.slug, name: rvName.trim(), rating: rvRating, text: rvText.trim() }),
      }).then((r) => r.json());
      if (!res.ok) throw new Error(res.error || 'Failed to submit review');
      toast(res.message || 'Review submitted for moderation!', 'success');
      setRvName('');
      setRvText('');
      setRvOpen(false);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setRvBusy(false);
    }
  };

  return (
    <div className="kv-pdp-wrap">
      <div className="container">
        <nav className="kv-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight style={{ width: 14, height: 14 }} />
          <Link href={`/category/${product.category}`}>{product.categoryName || product.category}</Link>
          <ChevronRight style={{ width: 14, height: 14 }} />
          <span style={{ color: 'var(--ink)', fontWeight: 500 }}>{displayName}</span>
        </nav>

        <div className="kv-pdp-grid">
          <div>
            <div className="kv-pdp-gallery-wrap">
              <div
                ref={galleryRef}
                className="kv-pdp-gallery-tile kv-pdp-gallery-swipe"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (el.clientWidth > 0) {
                    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
                    if (nextIdx !== imgIdx && nextIdx >= 0 && nextIdx < images.length) {
                      setImgIdx(nextIdx);
                    }
                  }
                }}
              >
                {images.map((src, i) => (
                  <div key={i} className="kv-pdp-slide">
                    <img
                      src={optimizeImageUrl(i === 0 && selectedVar?.image && !images.includes(selectedVar.image) ? selectedVar.image : src, 1000)}
                      alt={`${displayName} — image ${i + 1}`}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      fetchPriority={i === 0 ? 'high' : undefined}
                    />
                  </div>
                ))}
              </div>
              {images.length > 1 && (
                <span className="kv-pdp-img-counter kv-mono">{imgIdx + 1} / {images.length}</span>
              )}
            </div>

            {images.length > 1 && (
              <div className="kv-pdp-thumbs-row">
                {(thumbsExpanded || images.length <= 5 ? images : images.slice(0, 4)).map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`kv-pdp-thumb ${i === imgIdx ? 'active' : ''}`}
                    onClick={() => goToImage(i)}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={optimizeImageUrl(src, 200)} alt={`${displayName} thumbnail ${i + 1}`} loading="lazy" />
                  </button>
                ))}
                {!thumbsExpanded && images.length > 5 && (
                  <button
                    type="button"
                    className="kv-pdp-thumb kv-pdp-thumb-more"
                    onClick={() => {
                      setThumbsExpanded(true);
                      goToImage(4);
                    }}
                    aria-label={`Show ${images.length - 4} more images`}
                  >
                    <img src={optimizeImageUrl(images[4], 200)} alt={`${displayName} thumbnail 5`} loading="lazy" />
                    <span className="kv-pdp-more-overlay">+{images.length - 4}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="kv-pdp-info-col">
            <div className="kv-pdp-head-open">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Link className="kv-kicker" href={`/category/${product.category}`}>{product.categoryName || product.category}</Link>
                <a href="#reviews" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--ink-2)', background: 'var(--surface)', padding: '4px 10px', borderRadius: 999, border: '1px solid var(--line)' }}>
                  <Star style={{ width: 13, height: 13, fill: '#d4922a', color: '#d4922a' }} />
                  <b>{Number(product.rating || 5).toFixed(1)}</b>
                  <span>({reviews.length})</span>
                </a>
              </div>

              <h1 className="kv-display" style={{ fontSize: 'clamp(1.75rem,3.2vw,2.7rem)', margin: '10px 0 0', lineHeight: 1.12 }}>{displayName}</h1>
            </div>

            {/* Separate Price Box */}
            <div className="kv-pdp-box">
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                <span className="kv-mono" style={{ fontSize: 28, fontWeight: 700, color: 'var(--ink)' }}>{formatPKR(activePrice)}</span>
                {activeOldPrice ? <s className="kv-mono" style={{ color: 'var(--muted)', fontSize: 15 }}>{formatPKR(activeOldPrice)}</s> : null}
              </div>
              <div style={{ marginTop: 6, fontSize: 12.5, color: 'var(--ink-2)', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <span>7-Day Replacement</span>
                <span>·</span>
                <span>Advance Pay (Free) or COD (+6%)</span>
              </div>
            </div>

            {/* Separate Animated Delivery Timeline Box */}
            <div className="kv-pdp-box kv-pdp-delivery-box">
              <div className="kv-deliv-track">
                <div className="kv-deliv-line-bg"><div className="kv-deliv-line-fill" /></div>
                <div className="kv-deliv-step done">
                  <span className="kv-deliv-dot"><Check style={{ width: 12, height: 12 }} /></span>
                  <span className="kv-deliv-lbl">Order</span>
                  <strong>Today</strong>
                </div>
                <div className="kv-deliv-step done">
                  <span className="kv-deliv-dot"><Check style={{ width: 12, height: 12 }} /></span>
                  <span className="kv-deliv-lbl">Dispatched</span>
                  <strong>Within 24h</strong>
                </div>
                <div className="kv-deliv-step active">
                  <span className="kv-deliv-dot pulse" />
                  <span className="kv-deliv-lbl">At your door</span>
                  <strong>2–4 Days</strong>
                </div>
              </div>
              <div className="kv-deliv-foot">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MapPin style={{ width: 13, height: 13, color: 'var(--accent)' }} />
                  Pakistan Nationwide · Flat {formatPKR(shippingRate)}
                </span>
                <span style={{ color: out ? '#b23a27' : '#23784b', fontWeight: 600 }}>
                  {out ? 'Out of stock' : `In Stock (${product.stock})`}
                </span>
              </div>
            </div>

            {/* Options, Qty & Action Buttons */}
            <div className="kv-pdp-box">
              {variations.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-2)' }}>
                    {product.variationTitle || 'Options'}:{' '}
                    <strong style={{ color: selectedVar ? 'var(--ink)' : '#b45309' }}>
                      {selectedVar ? selectedVar.name : 'Select option (Required)'}
                    </strong>
                  </div>
                  <div className="kv-var-pills">
                    {variations.map((v, idx) => (
                      <button
                        key={v.name}
                        type="button"
                        className={`kv-var-pill ${varIdx === idx ? 'active' : ''}`}
                        onClick={() => handleSelectVar(idx)}
                      >
                        {v.image && <img src={optimizeImageUrl(v.image, 120)} alt={`${displayName} - ${v.name}`} className="kv-var-thumb" loading="lazy" />}
                        <span>{v.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <div className="kv-qty-pill">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
                  <span className="kv-mono" style={{ fontWeight: 700, minWidth: 18, textAlign: 'center' }}>{qty}</span>
                  <button type="button" onClick={() => setQty(Math.min(99, qty + 1))} aria-label="Increase quantity">+</button>
                </div>

                <button
                  type="button"
                  className="kv-btn-dark"
                  style={{ flex: 1, justifyContent: 'center' }}
                  disabled={out}
                  onClick={handleBuyNow}
                >
                  {out ? 'Out of Stock' : 'Buy Now'}
                </button>

                <button
                  type="button"
                  className="kv-btn-outline"
                  disabled={out}
                  onClick={handleAddToBag}
                >
                  <ShoppingBag style={{ width: 15, height: 15 }} /> Add to Bag
                </button>
              </div>
            </div>

            <div className="kv-pdp-trust-list">
              <div><ShieldCheck /><span><strong>COD (+6% fee) &amp; Advance Payment</strong> — Cash on Delivery or JazzCash, Easypaisa &amp; Bank Transfer</span></div>
              <div><Truck /><span><strong>Flat {formatPKR(shippingRate)} Shipping</strong> — Delivered nationwide across Pakistan</span></div>
              <div>
                <MessageCircle />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span>
                    <strong>WhatsApp Support</strong> —{' '}
                    <a
                      href={`https://wa.me/${settings?.whatsappIntl || '923089134302'}?text=${encodeURIComponent(`Hi QARVAN! I want to ask about ${product.name} (${formatPKR(activePrice)}).`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'underline' }}
                    >
                      {settings?.whatsappNumber || '0308 9134302'}
                    </a>
                  </span>
                  <CopyButton value={settings?.whatsappNumber || '0308 9134302'} label="Copy" ariaLabel="Copy WhatsApp number" />
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pdp-detail" style={{ marginTop: 36, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--r-tile)', padding: 32, boxShadow: 'var(--sh-tile)' }}>
          <div>
            <h2 className="kv-display" style={{ fontSize: 24, marginBottom: 14 }}>Description</h2>
            <div className="prose">
              {fullDescription.split('\n\n').map((t, i) => (
                <p key={i}>{renderInlineBold(t)}</p>
              ))}
              <p style={{ marginTop: 10 }}>
                Explore more in <Link href={`/category/${product.category}`} style={{ textDecoration: 'underline', color: 'var(--accent)', fontWeight: 500 }}>{product.categoryName || product.category}</Link>.
              </p>
            </div>
          </div>
          <div>
            <h2 className="kv-display" style={{ fontSize: 24, marginBottom: 14 }}>Specifications</h2>
            <dl className="spec-list">
              {specsEntries.length > 0 ? specsEntries.map(([k, v]) => (
                <div key={k} className="spec-row"><dt>{k}</dt><dd>{String(v)}</dd></div>
              )) : <p style={{ color: 'var(--muted)', fontSize: 13 }}>Standard specifications apply.</p>}
            </dl>
          </div>
        </div>

        {/* Customer Reviews (BUG FIXED: review text properly displayed!) */}
        <section id="reviews" style={{ marginTop: 36, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--r-tile)', padding: 32, boxShadow: 'var(--sh-tile)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <h2 className="kv-display" style={{ fontSize: 24, margin: 0 }}>Customer Reviews ({reviews.length})</h2>
              <p style={{ color: 'var(--ink-2)', fontSize: 13, margin: '4px 0 0' }}>Verified buyer feedback</p>
            </div>
            <button type="button" className="kv-btn-outline" onClick={() => setRvOpen(!rvOpen)}>Write a Review</button>
          </div>

          {rvOpen && (
            <form onSubmit={handleSubmitReview} style={{ background: 'var(--paper)', padding: 20, borderRadius: 18, border: '1px solid var(--line)', marginBottom: 22, display: 'grid', gap: 12 }}>
              <div className="kv-field-grid">
                <div className="kv-input-wrap">
                  <label htmlFor="rv-name">Your Name *</label>
                  <input id="rv-name" value={rvName} onChange={(e) => setRvName(e.target.value)} required placeholder="e.g. Ali Raza" />
                </div>
                <div className="kv-input-wrap">
                  <label htmlFor="rv-rating">Rating (1–5) *</label>
                  <select id="rv-rating" value={rvRating} onChange={(e) => setRvRating(Number(e.target.value))} style={{ width: '100%', borderRadius: 14, border: '1px solid var(--line)', background: 'var(--surface)', padding: '11px 14px' }}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
              </div>
              <div className="kv-input-wrap">
                <label htmlFor="rv-text">Your Review *</label>
                <textarea id="rv-text" rows={3} value={rvText} onChange={(e) => setRvText(e.target.value)} required placeholder="Share your experience with this product…" />
              </div>
              <button type="submit" className="kv-btn-dark" disabled={rvBusy} style={{ width: 'fit-content' }}>
                {rvBusy && <span className="spinner spinner-btn" aria-hidden="true" />}
                {rvBusy ? 'Submitting…' : 'Submit Review'}
              </button>
            </form>
          )}

          {reviews.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>No reviews yet. Be the first to review this product!</p>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {reviews.map((r) => (
                <div key={r._id || r.id} style={{ padding: 16, borderRadius: 16, border: '1px solid var(--line)', background: 'var(--paper)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <strong>{r.name}</strong>
                    <span className="kv-mono" style={{ fontSize: 12, color: '#d4922a', fontWeight: 700 }}>{'★'.repeat(r.rating)} ({r.rating}/5)</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.55 }}>{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {related.length > 0 && (
          <section style={{ marginTop: 48 }}>
            <div className="kv-sec-head">
              <div><p className="kv-kicker">You may also like</p><h2 className="kv-sec-title">Related products</h2></div>
              <Link href={`/category/${product.category}`} className="kv-link-more">View more</Link>
            </div>
            <div className="kv-prod-grid">
              {related.map((r) => <ProductCard key={r.id} product={r} />)}
            </div>
          </section>
        )}
      </div>

      {varModalOpen && (
        <div
          onClick={() => setVarModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 220,
            background: 'rgba(28, 27, 24, 0.52)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Select option and quantity"
            style={{
              width: '100%',
              maxWidth: 440,
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: 24,
              padding: 22,
              boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
              display: 'grid',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={optimizeImageUrl(selectedVar?.image || images[0], 200)}
                alt={displayName}
                style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover', background: 'var(--paper)', flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.3 }}>{displayName}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                  <span className="kv-mono" style={{ fontWeight: 700, fontSize: 17, color: 'var(--accent)' }}>{formatPKR(activePrice)}</span>
                  {activeOldPrice ? <s className="kv-mono" style={{ fontSize: 12.5, color: 'var(--muted)' }}>{formatPKR(activeOldPrice)}</s> : null}
                </div>
              </div>
              <button
                type="button"
                className="kv-bag-close"
                onClick={() => setVarModalOpen(false)}
                aria-label="Close"
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>

            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 8 }}>
                {product.variationTitle || 'Select Option'}:{' '}
                <strong style={{ color: selectedVar ? 'var(--ink)' : '#b45309' }}>
                  {selectedVar ? selectedVar.name : 'Please choose one'}
                </strong>
              </div>
              <div className="kv-var-pills" style={{ marginTop: 0 }}>
                {variations.map((v, idx) => (
                  <button
                    key={v.name}
                    type="button"
                    className={`kv-var-pill ${varIdx === idx ? 'active' : ''}`}
                    onClick={() => handleSelectVar(idx)}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 14, background: 'var(--paper)', border: '1px solid var(--line)' }}>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>Quantity</span>
              <div className="kv-qty-pill" style={{ background: 'var(--surface)' }}>
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
                <span className="kv-mono" style={{ fontWeight: 700, minWidth: 22, textAlign: 'center' }}>{qty}</span>
                <button type="button" onClick={() => setQty(Math.min(99, qty + 1))} aria-label="Increase quantity">+</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                className="kv-btn-dark"
                style={{ justifyContent: 'center' }}
                onClick={handleModalBuy}
              >
                Buy Now
              </button>
              <button
                type="button"
                className="kv-btn-outline"
                style={{ justifyContent: 'center' }}
                onClick={handleModalAdd}
              >
                <ShoppingBag style={{ width: 15, height: 15 }} /> Add to Bag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Floating Bar (Mobile) */}
      <div className="kv-pdp-sticky-bar">
        <a
          href={`https://wa.me/${(settings?.whatsappIntl || '923089134302').replace(/\D/g, '')}?text=${encodeURIComponent(`Hi QARVAN! I want to order ${product.name} (${formatPKR(activePrice)}).`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="kv-pdp-sticky-wa"
          aria-label="WhatsApp"
          title="Ask on WhatsApp"
        >
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ width: 22, height: 22 }}>
            <circle cx="16" cy="16" r="16" fill="#25D366" />
            <path
              fill="#fff"
              d="M23.1 19.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.5-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4z"
            />
          </svg>
        </a>
        <button
          type="button"
          className="kv-btn-dark kv-pdp-sticky-buy"
          disabled={out}
          onClick={handleBuyNow}
        >
          {out ? 'Out of Stock' : 'Buy Now'}
        </button>
        <button
          type="button"
          className="kv-btn-outline kv-pdp-sticky-bag"
          disabled={out}
          onClick={handleAddToBag}
        >
          <ShoppingBag style={{ width: 14, height: 14 }} /> Add to Bag
        </button>
      </div>
    </div>
  );
}

