'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Trash2, X } from 'lucide-react';
import { useStore } from './StoreContext';
import { formatPKR } from './ProductCard';
import { optimizeImageUrl } from '@/lib/helpers';

function FlyingProduct({ item }) {
  const [pos, setPos] = useState({ x: item.fromX, y: item.fromY, scale: 1, opacity: 1 });

  useEffect(() => {
    const btn = document.querySelector('[data-bag-btn]');
    const target = btn?.getBoundingClientRect();
    const toX = target ? target.left + target.width / 2 : window.innerWidth - 60;
    const toY = target ? target.top + target.height / 2 : 32;

    const r1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPos({ x: toX, y: toY, scale: 0.26, opacity: 0.25 });
      });
    });

    const t = setTimeout(() => {
      try {
        btn?.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }],
          { duration: 340, easing: 'cubic-bezier(.16,1,.3,1)' }
        );
      } catch {}
    }, 960);

    return () => {
      cancelAnimationFrame(r1);
      clearTimeout(t);
    };
  }, [item.fromX, item.fromY]);

  return (
    <div
      style={{
        position: 'fixed',
        zIndex: 9999,
        pointerEvents: 'none',
        width: 92,
        height: 92,
        borderRadius: 18,
        background: 'var(--tone-sand, #ebe2d4)',
        padding: 8,
        boxShadow: '0 18px 36px rgba(28,27,24,0.28)',
        left: pos.x,
        top: pos.y,
        transform: `translate(-50%, -50%) scale(${pos.scale})`,
        opacity: pos.opacity,
        transition: 'left 1050ms cubic-bezier(.16,1,.3,1), top 1050ms cubic-bezier(.22,1,.36,1), transform 1050ms cubic-bezier(.16,1,.3,1), opacity 1050ms ease-in',
      }}
    >
      <img src={optimizeImageUrl(item.image, 200)} alt={item.name || ''} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 12 }} />
    </div>
  );
}

export function BagDrawer() {
  const { bag, bagOpen, setBagOpen, bagCount, bagSubtotal, shippingRate, updateBagQty, removeFromBag, flyItems } = useStore();
  const ship = bag.length ? shippingRate : 0;
  const total = bagSubtotal + ship;
  // Mobile bottom sheet: drag the handle down to close (desktop keeps the side drawer).
  const [dragY, setDragY] = useState(0);
  const dragRef = useRef(null);

  useEffect(() => {
    if (!bagOpen) {
      setDragY(0);
      return undefined;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setBagOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [bagOpen, setBagOpen]);

  const onHandlePointerDown = (e) => {
    dragRef.current = { startY: e.clientY, lastY: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onHandlePointerMove = (e) => {
    if (!dragRef.current) return;
    dragRef.current.lastY = e.clientY;
    setDragY(Math.max(0, e.clientY - dragRef.current.startY));
  };
  const onHandlePointerUp = () => {
    if (!dragRef.current) return;
    const dy = dragRef.current.lastY - dragRef.current.startY;
    dragRef.current = null;
    if (dy > 80) setBagOpen(false);
    else setDragY(0);
  };

  return (
    <>
      {flyItems.map((fi) => (
        <FlyingProduct key={fi.id} item={fi} />
      ))}

      <div
        className={`kv-bag-backdrop ${bagOpen ? 'open' : ''}`}
        onClick={() => setBagOpen(false)}
      >
        <aside
          className="kv-bag-drawer"
          onClick={(e) => e.stopPropagation()}
          aria-label="Shopping bag"
          style={dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
        >
          <div
            className="kv-sheet-handle-wrap kv-bag-handle-wrap"
            onPointerDown={onHandlePointerDown}
            onPointerMove={onHandlePointerMove}
            onPointerUp={onHandlePointerUp}
            onPointerCancel={onHandlePointerUp}
            aria-hidden="true"
          >
            <span className="kv-sheet-handle" />
          </div>
          <div className="kv-bag-head">
            <p className="kv-display" style={{ fontSize: 24, margin: 0 }}>Your bag ({bagCount})</p>
            <button type="button" className="kv-bag-close" onClick={() => setBagOpen(false)} aria-label="Close bag">
              <X style={{ width: 16, height: 16 }} />
            </button>
          </div>

          <div className="kv-bag-notice">
            <ShieldCheck style={{ width: 16, height: 16, color: 'var(--accent)', flexShrink: 0 }} />
            <span><strong>Advance Pay</strong> or <strong>COD</strong> · Flat {formatPKR(shippingRate)} shipping</span>
          </div>

          <div className="kv-bag-body">
            {bag.length === 0 ? (
              <div style={{ margin: 'auto', textAlign: 'center', padding: '30px 10px' }}>
                <p style={{ color: 'var(--ink-2)', fontSize: 14, marginBottom: 16 }}>Your bag is currently empty.</p>
                <Link href="/shop" onClick={() => setBagOpen(false)} className="kv-btn-dark" style={{ padding: '10px 20px', fontSize: 13 }}>
                  Browse products <ArrowRight style={{ width: 14, height: 14 }} />
                </Link>
              </div>
            ) : (
              bag.map((item) => (
                <div key={item.key} className="kv-bag-item">
                  <div className="kv-bag-thumb"><img src={optimizeImageUrl(item.image, 200)} alt={item.name} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                      <Link href={`/product/${item.slug}`} onClick={() => setBagOpen(false)} style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>
                        {item.name}
                      </Link>
                      <button type="button" onClick={() => removeFromBag(item.key)} style={{ border: 'none', background: 'transparent', color: 'var(--muted)', cursor: 'pointer', padding: 2 }} aria-label="Remove">
                        <Trash2 style={{ width: 14, height: 14 }} />
                      </button>
                    </div>
                    {item.varName ? <p style={{ fontSize: 11.5, color: 'var(--accent)', margin: '2px 0 0', fontWeight: 600 }}>{item.varName}</p> : null}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                      <div className="kv-bag-qty">
                        <button type="button" onClick={() => updateBagQty(item.key, -1)}>−</button>
                        <span className="kv-mono" style={{ fontSize: 12.5, fontWeight: 600 }}>{item.qty}</span>
                        <button type="button" onClick={() => updateBagQty(item.key, 1)}>+</button>
                      </div>
                      <span className="kv-mono" style={{ fontWeight: 700, fontSize: 13.5 }}>{formatPKR(item.price * item.qty)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {bag.length > 0 && (
            <div className="kv-bag-foot">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-2)', marginBottom: 6 }}>
                <span>Subtotal</span><span className="kv-mono">{formatPKR(bagSubtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-2)', marginBottom: 10 }}>
                <span>Flat Shipping</span><span className="kv-mono">{formatPKR(ship)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 700, paddingTop: 10, borderTop: '1px solid var(--line)', marginBottom: 16 }}>
                <span>Total (Advance Pay)</span><span className="kv-mono">{formatPKR(total)}</span>
              </div>
              <Link href="/checkout" onClick={() => setBagOpen(false)} className="kv-btn-dark" style={{ width: '100%', justifyContent: 'center' }}>
                Proceed to Checkout <ArrowRight style={{ width: 16, height: 16 }} />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

