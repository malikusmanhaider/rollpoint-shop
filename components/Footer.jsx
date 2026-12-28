'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock, MessageCircle } from 'lucide-react';
import { useStore } from './StoreContext';
import { formatPKR } from './ProductCard';
import { CopyButton } from './CopyButton';

export function Footer() {
  const pathname = usePathname();
  const { settings, categories, shippingRate } = useStore();

  if (pathname?.startsWith('/admin')) return null;

  const visibleCategories = categories.filter((c) => Number(c.count || 0) > 0);
  const brandName = (settings?.websiteName && !/rolls\s*point/i.test(settings.websiteName)) ? settings.websiteName : 'QARVAN';
  const aboutText = (settings?.footerAboutText && !/rolls\s*point/i.test(settings.footerAboutText))
    ? settings.footerAboutText
    : 'QARVAN supplies mini printers, thermal rolls and smart gadgets across Pakistan — dispatched within 24 hours with Cash on Delivery (+6% COD fee) or Advance Payment.';

  return (
    <footer className="kv-footer-wrap">
      <div className="kv-footer-card">
        <div className="kv-footer-top">
          <div>
            <img
              src="/logo/05-horizontal-dark.svg"
              alt={brandName}
              style={{ height: 42, width: 'auto', borderRadius: 10, marginBottom: 14, display: 'block' }}
            />
            <p style={{ fontSize: 18, lineHeight: 1.65, color: 'rgba(251,250,247,0.88)', maxWidth: 440, margin: 0 }}>
              {aboutText}
            </p>
            <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, color: 'rgba(251,250,247,0.7)', alignItems: 'center' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <MessageCircle style={{ width: 14, height: 14 }} />
                <span>{settings?.whatsappNumber || '0308 9134302'}</span>
                <CopyButton
                  value={settings?.whatsappNumber || '0308 9134302'}
                  label="Copy"
                  ariaLabel="Copy WhatsApp number"
                  className="kv-copy-btn-inv"
                />
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Clock style={{ width: 14, height: 14 }} /> {settings?.contactHours || 'Mon–Sat · 10:00 am – 8:00 pm'}
              </span>
            </div>
          </div>

          <div className="kv-footer-cols">
            <div>
              <h4>Shop</h4>
              <ul>
                <li><Link href="/shop">Shop all</Link></li>
                {visibleCategories.slice(0, 4).map((c) => (
                  <li key={c.slug}><Link href={`/category/${c.slug}`}>{c.name}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Store</h4>
              <ul>
                <li><Link href="/about">About &amp; contact</Link></li>
                <li><Link href="/contact">Contact Us</Link></li>
                <li><Link href="/tools/cod-calculator">COD Calculator</Link></li>
                {settings?.googleMapsUrl && (
                  <li><a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer">Store location</a></li>
                )}
                <li><Link href="/shop">All products</Link></li>
              </ul>
            </div>
            <div>
              <h4>Policies</h4>
              <ul>
                <li><Link href="/return-policy">Return Policy</Link></li>
                <li><Link href="/privacy-policy">Privacy Policy</Link></li>
                <li><Link href="/terms">Terms &amp; Conditions</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="kv-footer-meta">
          <span>{`© ${new Date().getFullYear()} ${brandName}`}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="kv-mono">{`COD (+6%) & Advance Payment · Flat ${formatPKR(shippingRate)} shipping`}</span>
          </div>
        </div>

        <p className="kv-footer-wordmark" aria-hidden="true">{brandName.toUpperCase()}</p>
      </div>
    </footer>
  );
}

