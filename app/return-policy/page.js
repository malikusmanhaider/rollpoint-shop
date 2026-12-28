import Link from 'next/link';

export const metadata = {
  title: 'Return & Refund Policy | QARVAN',
  description: '7-day return, replacement, and refund policy for QARVAN Pakistan.',
  alternates: {
    canonical: 'https://qarvan.pk/return-policy',
  },
  openGraph: {
    type: 'website',
    url: 'https://qarvan.pk/return-policy',
    title: 'Return & Refund Policy | QARVAN',
    description: '7-day return, replacement, and refund policy for QARVAN Pakistan.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'QARVAN Return Policy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Return & Refund Policy | QARVAN',
    description: '7-day return, replacement, and refund policy for QARVAN Pakistan.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default function ReturnPolicyPage() {
  return (
    <div className="container" style={{ padding: '36px 0 56px', maxWidth: 860 }}>
      <div className="kv-checkout-tile">
        <p className="kv-kicker">// Policy</p>
        <h1 className="kv-sec-title" style={{ marginBottom: 8 }}>Return &amp; Refund Policy</h1>
        <p className="kv-last-updated kv-mono">Last updated: December 29, 2026</p>
        <div className="prose" style={{ color: 'var(--ink-2)', lineHeight: 1.75, display: 'grid', gap: 14 }}>
          <p>At QARVAN, we inspect every item before dispatch. If you receive a damaged, defective, or wrong item, we are here to make it right.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>7-Day Replacement &amp; Return Window</h2>
          <p>You may request a return or replacement within <strong>7 days</strong> of delivery if the product is unused, in its original packaging, and accompanied by your Order ID.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Damaged or Wrong Item</h2>
          <p>Please share an unboxing photo or short video on our WhatsApp within 48 hours of receiving your parcel. We will arrange a replacement or refund at no extra cost.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Refund Processing</h2>
          <p>Approved refunds are sent via JazzCash, Easypaisa, or Bank Transfer within 3–5 working days after we receive and inspect the returned item.</p>
          <p style={{ marginTop: 12 }}>
            Questions? <Link href="/about" style={{ textDecoration: 'underline', color: 'var(--accent)' }}>Contact our support team</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

