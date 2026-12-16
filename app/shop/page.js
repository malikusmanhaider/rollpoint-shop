import { ShopClient } from '@/components/ShopClient';

export const metadata = {
  title: 'Shop All Products — Rolls Point',
  description: 'Browse all gadgets, everyday essentials, accessories, and workspace gear at Rolls Point.',
};

export default function ShopPage() {
  return <ShopClient initialCategory="all" />;
}

