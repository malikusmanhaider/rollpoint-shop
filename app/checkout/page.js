'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Banknote, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { useStore } from '@/components/StoreContext';
import { formatPKR } from '@/components/ProductCard';
import { CopyButton } from '@/components/CopyButton';
import { getSavedUtmParams } from '@/lib/utm';

export default function CheckoutPage() {
  const { bag, bagCount, bagSubtotal, shippingRate, settings, products, removeFromBag, changeBagVariation, clearBag, toast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [doneOrder, setDoneOrder] = useState(null);

  // Same checks as submit, per field. Error shows when a field is left
  // (blur) or on submit — never while the customer is still typing.
  const validateField = (field, value) => {
    if (field === 'name') return value.trim().length < 2 ? 'Please write your full name.' : '';
    if (field === 'phone') return /^(\+?92|0)?3\d{2}[- ]?\d{7}$/.test(value.replace(/[\s-]/g, '')) ? '' : 'Please write an 11-digit mobile number (03XXXXXXXXX).';
    if (field === 'email') return !value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'This email does not look right.';
    if (field === 'address') return value.trim().length < 6 ? 'Please write your full delivery address.' : '';
    if (field === 'city') return value.trim().length < 2 ? 'Please write your city.' : '';
    return '';
  };
  const checkOnBlur = (field, value) =>
    setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  // While typing, only clear an already-shown error once it is fixed.
  const clearIfFixed = (field, value) =>
    setFieldErrors((prev) => (prev[field] && !validateField(field, value) ? { ...prev, [field]: '' } : prev));

  const codEnabled = settings?.codEnabled !== false;
  const codFeePercent = settings?.codFeePercent !== undefined ? Number(settings.codFeePercent) : 6;
  const activePayment = codEnabled ? paymentMethod : 'advance';
  const codFee = activePayment === 'cod' ? Math.round(bagSubtotal * (codFeePercent / 100)) : 0;
  const total = bagSubtotal + shippingRate + codFee;

  if (doneOrder) {
    const isCod = doneOrder.paymentMethod === 'cod';
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="kv-checkout-tile" style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
          <span className="kv-kicker" style={{ color: '#23784b' }}>Order Saved</span>
          <h1 className="kv-display" style={{ fontSize: 36, margin: '10px 0' }}>
            {isCod ? 'Cash on Delivery Order Confirmed' : 'Advance Payment Pending'}
          </h1>
          <p style={{ color: 'var(--ink-2)', lineHeight: 1.6 }}>
            {isCod ? (
              <>
                Your order (<strong className="kv-mono">{doneOrder.orderId}</strong>{' '}
                <CopyButton value={doneOrder.orderId} label="Copy" ariaLabel="Copy order number" style={{ verticalAlign: 'middle', marginLeft: 2 }} />) has been placed. Please pay{' '}
                <strong>{formatPKR(doneOrder.total)}</strong> (including {codFeePercent}% COD fee) in cash when your parcel arrives.
              </>
            ) : (
              <>
                Your order (<strong className="kv-mono">{doneOrder.orderId}</strong>{' '}
                <CopyButton value={doneOrder.orderId} label="Copy" ariaLabel="Copy order number" style={{ verticalAlign: 'middle', marginLeft: 2 }} />) has been saved. Please send your advance payment of{' '}
                <strong>{formatPKR(doneOrder.total)}</strong> via WhatsApp so we can dispatch within 24 hours.
              </>
            )}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
            <a href={doneOrder.waUrl} target="_blank" rel="noopener noreferrer" className="kv-btn-dark">
              <MessageCircle style={{ width: 16, height: 16 }} /> {isCod ? 'Confirm Order on WhatsApp' : 'Send Order & Pay on WhatsApp'}
            </a>
            <Link href="/shop" className="kv-btn-outline">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (bag.length === 0) {
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="kv-checkout-tile" style={{ textAlign: 'center', padding: '56px 24px' }}>
          <p className="kv-kicker">Checkout</p>
          <h1 className="kv-display" style={{ fontSize: 38, margin: '10px 0' }}>Your bag is empty</h1>
          <p style={{ color: 'var(--ink-2)', marginBottom: 24 }}>Add products to your bag before checking out.</p>
          <Link href="/shop" className="kv-btn-dark">Browse products <ArrowRight style={{ width: 16, height: 16 }} /></Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // Double-click protection (Checklist Section 6)

    const errors = {
      name: validateField('name', name),
      phone: validateField('phone', phone),
      email: validateField('email', email),
      address: validateField('address', address),
      city: validateField('city', city),
    };
    if (errors.name || errors.phone || errors.address || errors.city) {
      setFieldErrors(errors);
      toast('Please fill valid name, 11-digit mobile number (03XXXXXXXXX), full address, and city.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const utm = getSavedUtmParams();
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: bag.map((item) => ({
            productId: item.id,
            quantity: item.qty,
            variationName: item.varName || '',
          })),
          paymentMethod: activePayment,
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerEmail: email.trim(),
          customerAddress: address.trim(),
          customerCity: city.trim(),
          customerNotes: notes.trim(),
          utm: utm || undefined,
        }),
      }).then((r) => r.json());

      if (!res.ok) throw new Error(res.error || 'Failed to place order.');

      clearBag();
      setDoneOrder({
        orderId: res.orderId,
        total: res.order.grandTotal,
        paymentMethod: activePayment,
        waUrl: res.whatsappUrl,
      });
      setTimeout(() => window.open(res.whatsappUrl, '_blank'), 500);
    } catch (err) {
      toast(err.message || 'Order failed. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '28px 0 44px' }}>
      <div className="kv-checkout-grid">
        <form className="kv-checkout-tile" onSubmit={handleSubmit} noValidate>
          <p className="kv-kicker">Checkout</p>
          <h1 className="kv-display" style={{ fontSize: 'clamp(2rem,3.6vw,3rem)', margin: '8px 0 24px' }}>Almost yours.</h1>

          <div className="kv-field-grid">
            <div className="kv-input-wrap">
              <label htmlFor="co-name">Full name *</label>
              <input id="co-name" value={name} onChange={(e) => { setName(e.target.value); clearIfFixed('name', e.target.value); }} onBlur={(e) => checkOnBlur('name', e.target.value)} className={fieldErrors.name ? 'kv-input-invalid' : undefined} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'co-name-error' : undefined} placeholder="e.g. Ahmed Khan" required />
              {fieldErrors.name && <span className="kv-field-error" id="co-name-error" role="alert">{fieldErrors.name}</span>}
            </div>
            <div className="kv-input-wrap">
              <label htmlFor="co-phone">WhatsApp / Mobile number *</label>
              <input id="co-phone" value={phone} onChange={(e) => { setPhone(e.target.value); clearIfFixed('phone', e.target.value); }} onBlur={(e) => checkOnBlur('phone', e.target.value)} className={fieldErrors.phone ? 'kv-input-invalid' : undefined} aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? 'co-phone-error' : undefined} placeholder="03XX XXXXXXX" required />
              {fieldErrors.phone && <span className="kv-field-error" id="co-phone-error" role="alert">{fieldErrors.phone}</span>}
            </div>
            <div className="kv-input-wrap" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="co-email">Email (optional)</label>
              <input id="co-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearIfFixed('email', e.target.value); }} onBlur={(e) => checkOnBlur('email', e.target.value)} className={fieldErrors.email ? 'kv-input-invalid' : undefined} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'co-email-error' : undefined} placeholder="you@example.com" />
              {fieldErrors.email && <span className="kv-field-error" id="co-email-error" role="alert">{fieldErrors.email}</span>}
            </div>
            <div className="kv-input-wrap" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="co-address">Full delivery address *</label>
              <textarea id="co-address" rows={2} value={address} onChange={(e) => { setAddress(e.target.value); clearIfFixed('address', e.target.value); }} onBlur={(e) => checkOnBlur('address', e.target.value)} className={fieldErrors.address ? 'kv-input-invalid' : undefined} aria-invalid={Boolean(fieldErrors.address)} aria-describedby={fieldErrors.address ? 'co-address-error' : undefined} placeholder="House / shop no., street, area landmark…" required />
              {fieldErrors.address && <span className="kv-field-error" id="co-address-error" role="alert">{fieldErrors.address}</span>}
            </div>
            <div className="kv-input-wrap">
              <label htmlFor="co-city">City *</label>
              <input id="co-city" value={city} onChange={(e) => { setCity(e.target.value); clearIfFixed('city', e.target.value); }} onBlur={(e) => checkOnBlur('city', e.target.value)} className={fieldErrors.city ? 'kv-input-invalid' : undefined} aria-invalid={Boolean(fieldErrors.city)} aria-describedby={fieldErrors.city ? 'co-city-error' : undefined} placeholder="e.g. Islamabad" required />
              {fieldErrors.city && <span className="kv-field-error" id="co-city-error" role="alert">{fieldErrors.city}</span>}
            </div>
            <div className="kv-input-wrap">
              <label htmlFor="co-notes">Order notes (optional)</label>
              <input id="co-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any delivery note" />
            </div>
          </div>

          <div style={{ marginTop: 22, display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>Select Payment Method</div>

            {codEnabled && (
              <label
                className="kv-advance-box"
                style={{
                  marginTop: 0,
                  cursor: 'pointer',
                  borderColor: activePayment === 'cod' ? 'var(--accent)' : 'var(--line)',
                  background: activePayment === 'cod' ? 'rgba(47, 71, 208, 0.05)' : 'var(--paper)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14 }}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={activePayment === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    <Banknote style={{ width: 18, height: 18, color: 'var(--accent)' }} />
                    Cash on Delivery (COD)
                  </div>
                  <span className="kv-mono" style={{ fontSize: 12, fontWeight: 700, color: '#b45309' }}>+{codFeePercent}% COD fee</span>
                </div>
                <p style={{ margin: '6px 0 0 24px', fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
                  Pay in cash when your parcel arrives (+{codFeePercent}% COD handling fee = {formatPKR(Math.round(bagSubtotal * (codFeePercent / 100)))}).
                </p>
              </label>
            )}

            <label
              className="kv-advance-box"
              style={{
                marginTop: 0,
                cursor: 'pointer',
                borderColor: activePayment === 'advance' ? 'var(--accent)' : 'var(--line)',
                background: activePayment === 'advance' ? 'rgba(47, 71, 208, 0.05)' : 'var(--paper)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14 }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="advance"
                    checked={activePayment === 'advance'}
                    onChange={() => setPaymentMethod('advance')}
                  />
                  <ShieldCheck style={{ width: 18, height: 18, color: 'var(--accent)' }} />
                  Advance Payment (JazzCash / Easypaisa / Bank)
                </div>
                <span className="kv-mono" style={{ fontSize: 12, fontWeight: 700, color: '#23784b' }}>No extra fee</span>
              </div>
              <p style={{ margin: '6px 0 0 24px', fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
                Pay via JazzCash, Easypaisa, or Bank Transfer before dispatch and save the {codFeePercent}% COD fee.
              </p>
            </label>
          </div>

          <button type="submit" className="kv-btn-dark" disabled={submitting} style={{ width: '100%', justifyContent: 'center', marginTop: 22, padding: 15 }}>
            {submitting ? <span className="spinner spinner-btn" aria-hidden="true" /> : <MessageCircle style={{ width: 17, height: 17 }} />}
            {submitting
              ? 'Placing Order…'
              : activePayment === 'cod'
                ? `Place COD Order (${formatPKR(total)})`
                : `Confirm & Pay Advance (${formatPKR(total)})`}
          </button>
        </form>

        <div className="kv-checkout-tile">
          <h2 className="kv-display" style={{ fontSize: 24, margin: '0 0 18px' }}>Order summary ({bagCount})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
            {bag.map((it) => {
              const prod = products.find((p) => p.id === it.id);
              const vars = Array.isArray(prod?.variations) ? prod.variations : [];
              return (
                <div key={it.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
                  <div className="kv-bag-thumb" style={{ width: 56, height: 56 }}><img src={it.image} alt={it.name} loading="lazy" /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.3 }}>{it.name}</div>
                    {vars.length > 0 ? (
                      <select
                        value={it.varName || ''}
                        aria-label={`Change variation for ${it.name}`}
                        onChange={(e) => {
                          const chosen = vars.find((v) => v.name === e.target.value);
                          if (chosen) changeBagVariation(it.key, prod, chosen);
                        }}
                        style={{
                          marginTop: 5,
                          padding: '4px 8px',
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          background: 'var(--paper)',
                          fontSize: 12,
                          color: 'var(--ink)',
                          maxWidth: '100%',
                        }}
                      >
                        {!it.varName && <option value="">Select option…</option>}
                        {vars.map((v) => (
                          <option key={v.name} value={v.name}>{v.name}</option>
                        ))}
                      </select>
                    ) : (
                      it.varName ? <div style={{ fontSize: 11.5, color: 'var(--accent)' }}>{it.varName}</div> : null
                    )}
                    <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 4 }}>Qty: {it.qty}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => removeFromBag(it.key)}
                      title="Remove item"
                      aria-label={`Remove ${it.name}`}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        border: '1px solid var(--line)',
                        background: 'var(--paper)',
                        color: 'var(--ink-2)',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X style={{ width: 13, height: 13 }} />
                    </button>
                    <span className="kv-mono" style={{ fontWeight: 700, fontSize: 13 }}>{formatPKR(it.price * it.qty)}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: 'var(--ink-2)', marginBottom: 8 }}>
            <span>Subtotal</span><span className="kv-mono">{formatPKR(bagSubtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: 'var(--ink-2)', marginBottom: 8 }}>
            <span>Flat Nationwide Shipping</span><span className="kv-mono">{formatPKR(shippingRate)}</span>
          </div>
          {codFee > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: '#b45309', marginBottom: 12 }}>
              <span>COD Fee ({codFeePercent}%)</span><span className="kv-mono">+{formatPKR(codFee)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
            <span>{activePayment === 'cod' ? 'Total COD Payable' : 'Total Advance Payable'}</span>
            <span className="kv-mono" style={{ color: 'var(--accent)' }}>{formatPKR(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

