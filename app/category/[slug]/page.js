import { ShopClient } from '@/components/ShopClient';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  return {
    title: `${label} — Rolls Point`,
    description: `Explore ${label} products at Rolls Point. Delivered across Pakistan with flat Rs. 320 shipping.`,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  return <ShopClient initialCategory={slug} />;
}

