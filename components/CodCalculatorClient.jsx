'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, CheckCircle2, Sparkles, Truck } from 'lucide-react';
import { useStore } from './StoreContext';
import { formatPKR } from './ProductCard';
import { getProductDisplayName } from '@/lib/seo';
import { optimizeImageUrl } from '@/lib/helpers';

export function CodCalculatorClient() {
  const { products, shippingRate, settings } = useStore();
  const defaultShipping = Number.isFinite(Number(shippingRate)) ? Number(shippingRate) : 250;
  const defaultCodPercent = settings?.codFeePercent !== undefined ? Number(settings.codFeePercent) : 6;

  const [productQuery, setProductQuery] = useState('');
  const [price, setPrice] = useState(2999);
  const [delivery, setDelivery] = useState(defaultShipping);
  const [codPercent, setCodPercent] = useState(defaultCodPercent);

  const safePrice = Math.max(0, Number(price) || 0);
  const safeDelivery = Math.max(0, Number(delivery) || 0);
  const safeCodPct = Math.max(0, Number(codPercent) || 0);

  const codFee = Math.round(safePrice * (safeCodPct / 100));
  const advanceTotal = safePrice + safeDelivery;
  const codTotal = safePrice + safeDelivery + codFee;
  const savings = codFee;

  const matchedProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => {
      const display = getProductDisplayName(p);
      return `${p.name} ${display} ${p.categoryName || ''} ${p.category || ''}`.toLowerCase().includes(q);
    });
  }, [productQuery, products]);

  const displayedExamples = matchedProducts.length > 0 ? matchedProducts : products;

  const applyProduct = (p) => {
    setProductQuery(p.name);
    setPrice(Number(p.price || 0));
  };

  return (
    <section className="kv-shop-page">
      <div className="container" style={{ maxWidth: 1020 }}>
        <div className="kv-shop-hero-tile" style={{ marginBottom: 24 }}>
          <p className="kv-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Calculator style={{ width: 14, height: 14 }} /> Free Online Tool
          </p>
          <h1 className="kv-sec-title" style={{ fontSize: 'clamp(1.9rem,3.6vw,3rem)', marginTop: 8 }}>
            COD Calculator Pakistan &amp; Delivery Charges Calculator
          </h1>
          <p style={{ color: 'var(--ink-2)', fontSize: 15, lineHeight: 1.65, maxWidth: 740, margin: '10px 0 0' }}>
            Use this free <strong>COD calculator Pakistan</strong> and <strong>delivery charges calculator Pakistan</strong> to compare your Advance Payment total vs Cash on Delivery total instantly — default values match QARVAN’s flat Rs. {defaultShipping} shipping and {defaultCodPercent}% COD fee, and you can change any number freely.
          </p>
        </div>

        <style>{`
          .cod-calc-grid {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 20px;
            align-items: start;
          }
          .cod-calc-grid > * {
            min-width: 0;
            max-width: 100%;
            box-sizing: border-box;
          }
          .cod-calc-card {
            position: relative;
            z-index: 20;
            min-width: 0;
            max-width: 100%;
            box-sizing: border-box;
            overflow: visible;
          }
          .cod-calc-card .kv-input-wrap {
            min-width: 0;
            max-width: 100%;
            box-sizing: border-box;
          }
          .cod-calc-card input {
            width: 100%;
            max-width: 100%;
            min-width: 0;
            box-sizing: border-box;
          }
          .cod-calc-pair {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 12px;
            min-width: 0;
            max-width: 100%;
          }
          .cod-calc-results {
            position: relative;
            z-index: 1;
            display: grid;
            gap: 14px;
            min-width: 0;
            max-width: 100%;
          }
          .cod-calc-results > * {
            min-width: 0;
            max-width: 100%;
            box-sizing: border-box;
          }
          .cod-suggest-list {
            display: grid;
            gap: 8px;
            margin-top: 8px;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            position: relative;
            z-index: 30;
            box-sizing: border-box;
          }
          .cod-suggest-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 8px 10px;
            border-radius: 12px;
            border: 1px solid var(--line);
            background: var(--paper);
            width: 100%;
            max-width: 100%;
            min-width: 0;
            box-sizing: border-box;
          }
          .cod-suggest-main {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
            flex: 1 1 0%;
            overflow: hidden;
          }
          .cod-suggest-text {
            min-width: 0;
            flex: 1 1 0%;
            overflow: hidden;
          }
          .cod-suggest-name {
            font-size: 12.5px;
            font-weight: 600;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            display: block;
          }
          @media (max-width: 768px) {
            .cod-calc-grid {
              grid-template-columns: minmax(0, 1fr);
            }
          }
          @media (max-width: 380px) {
            .cod-calc-pair {
              gap: 10px;
            }
          }
        `}</style>

        <div className="cod-calc-grid">
          {/* Inputs Card */}
          <div className="kv-checkout-tile cod-calc-card" style={{ display: 'grid', gap: 16 }}>
            <h2 className="kv-display" style={{ fontSize: 22, margin: 0 }}>Enter Order Details</h2>

            <div className="kv-input-wrap" style={{ position: 'relative', zIndex: 30 }}>
              <label htmlFor="cod-product-name">Product Name (optional)</label>
              <input
                id="cod-product-name"
                type="text"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="e.g. Mini Printer, Thermal Roll, Mini Fan..."
              />
              {matchedProducts.length > 0 && (
                <div className="cod-suggest-list">
                  {matchedProducts.slice(0, 3).map((p) => (
                    <div key={p.id} className="cod-suggest-item">
                      <div className="cod-suggest-main">
                        <img
                          src={optimizeImageUrl(p.images?.[0] || '/logo/03-square-dark.png', 100)}
                          alt={p.name}
                          style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div className="cod-suggest-text">
                          <span className="cod-suggest-name" title={p.name}>
                            {p.name}
                          </span>
                          <div className="kv-mono" style={{ fontSize: 11.5, color: 'var(--accent)', fontWeight: 700 }}>
                            {formatPKR(p.price)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="kv-btn-outline"
                        style={{ padding: '5px 10px', fontSize: 11.5, whiteSpace: 'nowrap', flexShrink: 0 }}
                        onClick={() => applyProduct(p)}
                      >
                        Use Price
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="kv-input-wrap">
              <label htmlFor="cod-order-price">Order Price (Rs.)</label>
              <input
                id="cod-order-price"
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2999"
              />
            </div>

            <div className="cod-calc-pair">
              <div className="kv-input-wrap">
                <label htmlFor="cod-delivery">Delivery Charges (Rs.)</label>
                <input
                  id="cod-delivery"
                  type="number"
                  min="0"
                  step="1"
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value)}
                />
              </div>
              <div className="kv-input-wrap">
                <label htmlFor="cod-percent">COD Charges (%)</label>
                <input
                  id="cod-percent"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={codPercent}
                  onChange={(e) => setCodPercent(e.target.value)}
                />
              </div>
            </div>

            <button
              type="button"
              className="kv-btn-outline"
              style={{ width: 'fit-content', maxWidth: '100%', fontSize: 12.5, padding: '7px 14px' }}
              onClick={() => {
                setDelivery(defaultShipping);
                setCodPercent(defaultCodPercent);
              }}
            >
              Reset QARVAN defaults (Rs. {defaultShipping} · {defaultCodPercent}%)
            </button>
          </div>

          {/* Results Card */}
          <div className="cod-calc-results">
            <div className="kv-checkout-tile" style={{ borderColor: '#23784b', borderWidth: 1.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#23784b' }}>
                  <CheckCircle2 style={{ width: 16, height: 16 }} /> Advance Payment Total
                </span>
                <span className="kv-mono" style={{ fontSize: 11.5, fontWeight: 700, color: '#23784b', background: 'rgba(35,120,75,0.1)', padding: '3px 9px', borderRadius: 999 }}>
                  No extra fee
                </span>
              </div>
              <div className="kv-mono" style={{ fontSize: 34, fontWeight: 700, color: 'var(--ink)' }}>
                {formatPKR(advanceTotal)}
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 12.5, color: 'var(--ink-2)' }}>
                Order {formatPKR(safePrice)} + Delivery {formatPKR(safeDelivery)}
              </p>
            </div>

            <div className="kv-checkout-tile" style={{ borderColor: '#b45309', borderWidth: 1.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#b45309' }}>
                  <Truck style={{ width: 16, height: 16 }} /> Cash on Delivery (COD) Total
                </span>
                <span className="kv-mono" style={{ fontSize: 11.5, fontWeight: 700, color: '#b45309', background: 'rgba(180,83,9,0.1)', padding: '3px 9px', borderRadius: 999 }}>
                  +{safeCodPct}% ({formatPKR(codFee)})
                </span>
              </div>
              <div className="kv-mono" style={{ fontSize: 34, fontWeight: 700, color: 'var(--ink)' }}>
                {formatPKR(codTotal)}
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 12.5, color: 'var(--ink-2)' }}>
                Order {formatPKR(safePrice)} + Delivery {formatPKR(safeDelivery)} + COD fee {formatPKR(codFee)}
              </p>
            </div>

            <div className="kv-checkout-tile" style={{ background: 'var(--tone-sage, #dbe4d3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#1c1b18' }}>
                    <Sparkles style={{ width: 15, height: 15 }} /> Farq / Bachat (Advance vs COD)
                  </div>
                  <div className="kv-mono" style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
                    {formatPKR(savings)} saved
                  </div>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-2)', maxWidth: 230, lineHeight: 1.5 }}>
                  Advance payment (JazzCash, Easypaisa ya Bank) par <strong>{safeCodPct}% COD charge</strong> bach jata hai.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Example QARVAN Products */}
        <section className="kv-checkout-tile" style={{ marginTop: 28 }}>
          <p className="kv-kicker">
            {matchedProducts.length > 0 ? '// Matched QARVAN Products' : '// QARVAN Products Examples'}
          </p>
          <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 14px' }}>
            {matchedProducts.length > 0 ? `Results for “${productQuery.trim()}”` : 'Live Order Total Examples'}
          </h2>

          <style>{`
            .cod-ex-desktop { display: block; overflow-x: auto; }
            .cod-ex-mobile { display: none; }
            @media (max-width: 720px) {
              .cod-ex-desktop { display: none; }
              .cod-ex-mobile { display: grid; gap: 12px; }
            }
          `}</style>

          {/* Desktop Table */}
          <div className="cod-ex-desktop">
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680, fontSize: 13.5 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)', color: 'var(--muted)', fontSize: 12 }}>
                  <th style={{ padding: '10px 8px', minWidth: 240 }}>Product</th>
                  <th style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>Price</th>
                  <th style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>Advance Total</th>
                  <th style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>COD Total (+{safeCodPct}%)</th>
                  <th style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>Bachat</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {displayedExamples.map((p) => {
                  const pPrice = Number(p.price || 0);
                  const pCodFee = Math.round(pPrice * (safeCodPct / 100));
                  const pAdv = pPrice + safeDelivery;
                  const pCod = pAdv + pCodFee;
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '12px 8px', minWidth: 240 }}>
                        <Link href={`/product/${p.slug}`} style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
                          <img
                            src={optimizeImageUrl(p.images?.[0] || '/logo/03-square-dark.png', 120)}
                            alt={p.name}
                            loading="lazy"
                            style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover', flexShrink: 0, background: 'var(--paper)' }}
                          />
                          <span style={{ lineHeight: 1.35 }}>{p.name}</span>
                        </Link>
                      </td>
                      <td className="kv-mono" style={{ padding: '12px 8px', whiteSpace: 'nowrap' }}>{formatPKR(pPrice)}</td>
                      <td className="kv-mono" style={{ padding: '12px 8px', whiteSpace: 'nowrap', color: '#23784b', fontWeight: 700 }}>{formatPKR(pAdv)}</td>
                      <td className="kv-mono" style={{ padding: '12px 8px', whiteSpace: 'nowrap', color: '#b45309', fontWeight: 700 }}>{formatPKR(pCod)}</td>
                      <td className="kv-mono" style={{ padding: '12px 8px', whiteSpace: 'nowrap' }}>{formatPKR(pCodFee)}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="kv-btn-outline"
                          style={{ padding: '6px 10px', fontSize: 12, marginRight: 6 }}
                          onClick={() => applyProduct(p)}
                        >
                          Calculate
                        </button>
                        <Link
                          href={`/product/${p.slug}`}
                          className="kv-btn-dark"
                          style={{ padding: '6px 10px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          View <ArrowRight style={{ width: 12, height: 12 }} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="cod-ex-mobile">
            {displayedExamples.map((p) => {
              const pPrice = Number(p.price || 0);
              const pCodFee = Math.round(pPrice * (safeCodPct / 100));
              const pAdv = pPrice + safeDelivery;
              const pCod = pAdv + pCodFee;
              return (
                <div
                  key={p.id}
                  style={{
                    padding: 14,
                    borderRadius: 16,
                    border: '1px solid var(--line)',
                    background: 'var(--paper)',
                    display: 'grid',
                    gap: 12,
                  }}
                >
                  <Link
                    href={`/product/${p.slug}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 14, lineHeight: 1.35, color: 'var(--ink)' }}
                  >
                    <img
                      src={optimizeImageUrl(p.images?.[0] || '/logo/03-square-dark.png', 120)}
                      alt={p.name}
                      loading="lazy"
                      style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0, background: 'var(--surface)' }}
                    />
                    <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{p.name}</span>
                  </Link>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
                    <div style={{ padding: '8px 10px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--line)' }}>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>Price</div>
                      <div className="kv-mono" style={{ fontWeight: 700, marginTop: 2 }}>{formatPKR(pPrice)}</div>
                    </div>
                    <div style={{ padding: '8px 10px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--line)' }}>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>Bachat (Advance)</div>
                      <div className="kv-mono" style={{ fontWeight: 700, marginTop: 2 }}>{formatPKR(pCodFee)}</div>
                    </div>
                    <div style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(35,120,75,0.08)', border: '1px solid rgba(35,120,75,0.28)' }}>
                      <div style={{ fontSize: 11, color: '#23784b', fontWeight: 600 }}>Advance Total</div>
                      <div className="kv-mono" style={{ fontWeight: 700, color: '#23784b', marginTop: 2 }}>{formatPKR(pAdv)}</div>
                    </div>
                    <div style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(180,83,9,0.08)', border: '1px solid rgba(180,83,9,0.28)' }}>
                      <div style={{ fontSize: 11, color: '#b45309', fontWeight: 600 }}>COD Total (+{safeCodPct}%)</div>
                      <div className="kv-mono" style={{ fontWeight: 700, color: '#b45309', marginTop: 2 }}>{formatPKR(pCod)}</div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button
                      type="button"
                      className="kv-btn-outline"
                      style={{ justifyContent: 'center', padding: '9px 10px', fontSize: 12.5 }}
                      onClick={() => applyProduct(p)}
                    >
                      Calculate
                    </button>
                    <Link
                      href={`/product/${p.slug}`}
                      className="kv-btn-dark"
                      style={{ justifyContent: 'center', padding: '9px 10px', fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      View <ArrowRight style={{ width: 13, height: 13 }} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="kv-checkout-tile" style={{ marginTop: 20 }}>
          <h2 className="kv-display" style={{ fontSize: 22, margin: '0 0 10px' }}>
            How This COD Calculator Works
          </h2>
          <p style={{ color: 'var(--ink-2)', fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>
            <strong>Advance Payment Total</strong> = Order Price + Delivery Charges.{' '}
            <strong>Cash on Delivery Total</strong> = Order Price + Delivery Charges + COD Fee (calculated as a percentage of the order price, matching QARVAN checkout). At QARVAN, nationwide shipping is a flat Rs. {defaultShipping} and COD handling is {defaultCodPercent}%, while Advance Payment via JazzCash, Easypaisa, or Bank Transfer has zero extra fee.
          </p>
        </section>
      </div>
    </section>
  );
}

