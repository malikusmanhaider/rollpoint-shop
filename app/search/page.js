import { ShopClient } from '@/components/ShopClient';

export const metadata = {
  title: 'Search Products | RollsPoint',
  description: 'Search mini printers, thermal paper rolls, gadgets, and accessories at RollsPoint Pakistan.',
  openGraph: {
    type: 'website',
    url: '/search',
    title: 'Search Products | RollsPoint',
    description: 'Search mini printers, thermal paper rolls, gadgets, and accessories at RollsPoint Pakistan.',
    images: [{ url: '/rolls-point-preview.jpg?v=4', width: 1200, height: 630, alt: 'Search RollsPoint' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Search Products | RollsPoint',
    description: 'Search mini printers, thermal paper rolls, gadgets, and accessories at RollsPoint Pakistan.',
    images: ['/rolls-point-preview.jpg?v=4'],
  },
};

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  return <ShopClient initialCategory="all" initialQuery={sp?.q || ''} />;
}

