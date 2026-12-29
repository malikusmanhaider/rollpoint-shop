import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | QARVAN',
  description: 'How QARVAN collects, uses, and protects your order information.',
  alternates: {
    canonical: 'https://qarvan.pk/privacy-policy',
  },
  openGraph: {
    type: 'website',
    url: 'https://qarvan.pk/privacy-policy',
    title: 'Privacy Policy | QARVAN',
    description: 'How QARVAN collects, uses, and protects your order information.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'QARVAN Privacy Policy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | QARVAN',
    description: 'How QARVAN collects, uses, and protects your order information.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="container" style={{ padding: '36px 0 56px', maxWidth: 860 }}>
      <div className="kv-checkout-tile">
        <p className="kv-kicker">// Policy</p>
        <h1 className="kv-sec-title" style={{ marginBottom: 8 }}>Privacy Policy</h1>
        <p className="kv-last-updated kv-mono">Last updated: December 29, 2026</p>
        <div className="prose" style={{ color: 'var(--ink-2)', lineHeight: 1.75, display: 'grid', gap: 14 }}>
          <p>QARVAN respects your privacy and is committed to protecting the personal details you share when placing an order.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Information We Collect</h2>
          <p>When you place an order, we collect your name, phone/WhatsApp number, optional email address, delivery address, and city solely to process and deliver your order.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>How We Use Your Information</h2>
          <p>Your details are used strictly for order confirmation, courier dispatch, delivery updates, and customer support. We never sell or rent your personal information to third parties.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Analytics and Third-Party Services</h2>
          <p>We use Google Analytics to understand how visitors use our website, such as which pages are viewed, how long visits last, and the general type of device and browser used. Google Analytics may use cookies and similar technologies, and information such as your IP address and approximate location may be processed by Google in accordance with Google&apos;s privacy policy. This helps us improve our website and products. You can limit or block cookies through your browser settings, or use Google&apos;s Analytics opt-out tools, if you do not want this information collected.</p>
          <p>We use Cloudinary to store, optimise, and deliver product and website images. When your browser loads these images, Cloudinary may receive technical information such as your IP address, browser type, and the image requested, in accordance with Cloudinary&apos;s privacy policy. We do not send your order details to Cloudinary.</p>
          <h2 style={{ fontSize: 18, color: 'var(--ink)', margin: '8px 0 0' }}>Local Storage</h2>
          <p>Your shopping bag items are saved locally in your browser so your cart stays intact while browsing.</p>
          <p style={{ marginTop: 12 }}>
            Need help? <Link href="/about" style={{ textDecoration: 'underline', color: 'var(--accent)' }}>Reach out to us</Link>.
          </p>

          <h2 id="muse-helper" style={{ fontSize: 18, color: 'var(--ink)', margin: '18px 0 0' }}>Muse Helper Chrome Extension</h2>
          <p>Muse Helper is a browser extension made by QARVAN. It helps users check websites in mobile and desktop sizes, take screenshots, and view SEO, style, link and speed information for the page they are on.</p>
          <p>Muse Helper does not collect, store or transmit any personal data. It does not track browsing history, and no data leaves your browser. Page content is read only on your device to show you the results.</p>
          <p>
            Contact: <a href="https://qarvan.pk" style={{ textDecoration: 'underline', color: 'var(--accent)' }}>qarvan.pk</a>
          </p>
        </div>
      </div>
    </div>
  );
}

