import HomePage from '@/app/page';

export const metadata = {
  title: 'QARVAN — Smart Gadgets, Mini Printers & Everyday Essentials',
  description: 'QARVAN preview on the real storefront layout with QARVAN logos and branding.',
  icons: {
    icon: '/test-logo/01-icon-dark.png',
    apple: '/test-logo/01-icon-dark.png',
  },
  robots: { index: false, follow: false },
};

export default function TestStorefrontPage() {
  return <HomePage />;
}
