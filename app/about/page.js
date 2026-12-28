'use client';

import Link from 'next/link';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '@/components/StoreContext';
import { formatPKR } from '@/components/ProductCard';
import { CopyButton } from '@/components/CopyButton';

export default function AboutPage() {
  const { settings, shippingRate } = useStore();

  return (
    <div className="container" style={{ padding: '36px 0 56px' }}>
      <div className="about-grid">
        <div>
          <p className="kv-kicker">// About us</p>
          <h1 className="kv-sec-title" style={{ marginBottom: 18 }}>Quality essentials, delivered nationwide.</h1>
          <div className="prose" style={{ color: 'var(--ink-2)', lineHeight: 1.7 }}>
            <p>{(settings?.footerAboutText && !/rolls\s*point/i.test(settings.footerAboutText)) ? settings.footerAboutText : 'QARVAN supplies mini printers, thermal rolls and smart gadgets across Pakistan — dispatched within 24 hours with Cash on Delivery (+6% COD fee) or Advance Payment.'}</p>
            <p>We keep ordering simple and transparent: pick your items, add them to your Bag, and choose either Cash on Delivery (+6% COD fee) or Advance Payment (no extra fee).</p>
          </div>

          <div className="faq" style={{ marginTop: 34 }}>
            <details>
              <summary>How long does delivery take?</summary>
              <p>Orders dispatch within 24 hours after confirmation. Delivery typically takes 2–4 working days nationwide.</p>
            </details>
            <details>
              <summary>What payment methods are accepted?</summary>
              <p>We accept <strong>Cash on Delivery (COD)</strong> with a 6% COD handling fee, or <strong>Advance Payment</strong> (JazzCash, Easypaisa, or Bank Transfer) with zero extra fee. Shipping is a flat {formatPKR(shippingRate)} nationwide.</p>
            </details>
            <details>
              <summary>Do you supply in bulk?</summary>
              <p>Yes! Message us on WhatsApp ({settings?.whatsappNumber || '0308 9134302'}) for wholesale pricing.</p>
            </details>
          </div>
        </div>

        <div>
          <div className="kv-checkout-tile">
            <h3 className="kv-display" style={{ fontSize: 24, margin: '0 0 8px' }}>Contact us</h3>
            <p style={{ color: 'var(--ink-2)', fontSize: 13.5, marginBottom: 20 }}>We reply fastest on WhatsApp during business hours.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 14 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><Phone style={{ width: 17, height: 17, color: 'var(--accent)' }} /><span><strong>WhatsApp:</strong> {settings?.whatsappNumber || '0308 9134302'}</span><CopyButton value={settings?.whatsappNumber || '0308 9134302'} label="Copy" ariaLabel="Copy WhatsApp number" /></div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Mail style={{ width: 17, height: 17, color: 'var(--accent)' }} /><span><strong>Email:</strong> {settings?.contactEmail || 'malikusmanhaider0346@gmail.com'}</span></div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}><MapPin style={{ width: 17, height: 17, color: 'var(--accent)', flexShrink: 0, marginTop: 3 }} /><span><strong>Address:</strong> {settings?.contactAddress || 'Phase 2 Islamabad, Pakistan'}</span></div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Clock style={{ width: 17, height: 17, color: 'var(--accent)' }} /><span><strong>Hours:</strong> {settings?.contactHours || 'Mon–Sat · 10:00 am – 8:00 pm'}</span></div>
            </div>
            <Link className="kv-btn-dark" style={{ width: '100%', justifyContent: 'center', marginTop: 22 }} href="/shop">
              Start shopping <ArrowRight style={{ width: 16, height: 16 }} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

