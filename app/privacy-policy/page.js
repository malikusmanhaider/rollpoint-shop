import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | RollsPoint',
  description: 'How RollsPoint collects, uses, and protects your order information.',
  openGraph: {
    type: 'website',
    url: '/privacy-policy',
    title: 'Privacy Policy | RollsPoint',
    description: 'How RollsPoint collects, uses, and protects your order information.',
    images: [{ url: '/rolls-point-preview.jpg?v=4', width: 1200, height: 630, alt: 'RollsPoint Privacy Policy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | RollsPoint',
    description: 'How RollsPoint collects, uses, and protects your order information.',
    images: ['/rolls-point-preview.jpg?v=4'],
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="container" style={{ padding: '36px 0 56px', maxWidth: 860 }}>
      <div className="kv-checkout-tile">
        <p className="kv-kicker">// Policy</p>
        <h1 className="kv-sec-title" style={{ marginBottom: 20 }}>Privacy Policy</h1>
        <div className="prose" style={{ color: 'var(--ink-2)', lineHeight: 1.75, display: 'grid', gap: 14 }}>
          <p>Rolls Point respects your privacy and is committed to protecting the personal details you share when placing an order.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Information We Collect</h2>
          <p>When you place an order, we collect your name, phone/WhatsApp number, optional email address, delivery address, and city solely to process and deliver your order.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>How We Use Your Information</h2>
          <p>Your details are used strictly for order confirmation, courier dispatch, delivery updates, and customer support. We never sell or rent your personal information to third parties.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Local Storage</h2>
          <p>Your shopping bag items are saved locally in your browser so your cart stays intact while browsing.</p>
          <p style={{ marginTop: 12 }}>
            Need help? <Link href="/about" style={{ textDecoration: 'underline', color: 'var(--accent)' }}>Reach out to us</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

