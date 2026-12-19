import { ShopClient } from '@/components/ShopClient';

export const metadata = {
  title: 'Shop All Products | RollsPoint',
  description: 'Browse all mini printers, thermal rolls, gadgets, everyday essentials, and workspace gear at RollsPoint Pakistan.',
  openGraph: {
    type: 'website',
    url: '/shop',
    title: 'Shop All Products | RollsPoint',
    description: 'Browse all mini printers, thermal rolls, gadgets, everyday essentials, and workspace gear at RollsPoint Pakistan.',
    images: [{ url: '/rolls-point-preview.jpg?v=4', width: 1200, height: 630, alt: 'RollsPoint Shop' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shop All Products | RollsPoint',
    description: 'Browse all mini printers, thermal rolls, gadgets, and everyday essentials at RollsPoint Pakistan.',
    images: ['/rolls-point-preview.jpg?v=4'],
  },
};

export default function ShopPage() {
  return <ShopClient initialCategory="all" />;
}

