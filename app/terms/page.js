import Link from 'next/link';

export const metadata = {
  title: 'Terms & Conditions | RollsPoint',
  description: 'Terms and conditions for ordering from RollsPoint Pakistan.',
  openGraph: {
    type: 'website',
    url: '/terms',
    title: 'Terms & Conditions | RollsPoint',
    description: 'Terms and conditions for ordering from RollsPoint Pakistan.',
    images: [{ url: '/rolls-point-preview.jpg?v=4', width: 1200, height: 630, alt: 'RollsPoint Terms & Conditions' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms & Conditions | RollsPoint',
    description: 'Terms and conditions for ordering from RollsPoint Pakistan.',
    images: ['/rolls-point-preview.jpg?v=4'],
  },
};

export default function TermsPage() {
  return (
    <div className="container" style={{ padding: '36px 0 56px', maxWidth: 860 }}>
      <div className="kv-checkout-tile">
        <p className="kv-kicker">// Policy</p>
        <h1 className="kv-sec-title" style={{ marginBottom: 20 }}>Terms &amp; Conditions</h1>
        <div className="prose" style={{ color: 'var(--ink-2)', lineHeight: 1.75, display: 'grid', gap: 14 }}>
          <p>By placing an order on Rolls Point, you agree to the following terms and conditions.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Pricing &amp; Payment</h2>
          <p>All prices are listed in Pakistani Rupees (PKR). Flat nationwide shipping applies per order. You may choose <strong>Advance Payment</strong> (JazzCash, Easypaisa, or Bank Transfer) with no extra fee, or <strong>Cash on Delivery (COD)</strong> with a 6% COD handling fee.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Order Confirmation &amp; Dispatch</h2>
          <p>Orders are dispatched within 24 hours of confirmation. Delivery typically takes 2–4 working days nationwide.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Cancellations</h2>
          <p>Orders can be cancelled before dispatch by contacting us on WhatsApp with your Order ID. Cancelled orders automatically release reserved stock.</p>
          <p style={{ marginTop: 12 }}>
            Review our <Link href="/return-policy" style={{ textDecoration: 'underline', color: 'var(--accent)' }}>Return &amp; Refund Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

