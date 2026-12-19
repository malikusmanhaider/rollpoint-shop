import { ShopClient } from '@/components/ShopClient';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  return {
    title: `${label} | RollsPoint`,
    description: `Explore ${label} products at RollsPoint. Delivered across Pakistan with flat Rs. 250 shipping.`,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  return <ShopClient initialCategory={slug} />;
}

