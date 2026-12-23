import { ShopClient } from '@/components/ShopClient';

export const metadata = {
  title: 'Shop All Products | QARVAN',
  description: 'Browse all mini printers, thermal rolls, gadgets, everyday essentials, and workspace gear at QARVAN Pakistan.',
  alternates: {
    canonical: 'https://qarvan.pk/shop',
  },
  openGraph: {
    type: 'website',
    url: 'https://qarvan.pk/shop',
    title: 'Shop All Products | QARVAN',
    description: 'Browse all mini printers, thermal rolls, gadgets, everyday essentials, and workspace gear at QARVAN Pakistan.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'QARVAN Shop' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shop All Products | QARVAN',
    description: 'Browse all mini printers, thermal rolls, gadgets, and everyday essentials at QARVAN Pakistan.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default function ShopPage() {
  return <ShopClient initialCategory="all" />;
}

