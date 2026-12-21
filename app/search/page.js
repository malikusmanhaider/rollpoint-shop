import { ShopClient } from '@/components/ShopClient';

export const metadata = {
  title: 'Search Products | QARVAN',
  description: 'Search mini printers, thermal paper rolls, gadgets, and accessories at QARVAN Pakistan.',
  openGraph: {
    type: 'website',
    url: '/search',
    title: 'Search Products | QARVAN',
    description: 'Search mini printers, thermal paper rolls, gadgets, and accessories at QARVAN Pakistan.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'Search QARVAN' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Search Products | QARVAN',
    description: 'Search mini printers, thermal paper rolls, gadgets, and accessories at QARVAN Pakistan.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  return <ShopClient initialCategory="all" initialQuery={sp?.q || ''} />;
}

