import { ShopClient } from '@/components/ShopClient';

export const metadata = {
  title: 'Search Products — Rolls Point',
};

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  return <ShopClient initialCategory="all" initialQuery={sp?.q || ''} />;
}

