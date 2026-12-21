import { ShopClient } from '@/components/ShopClient';
import { connectDB } from '@/lib/db';
import Category from '@/lib/models/Category';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const fallbackLabel = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  let label = fallbackLabel;
  let description = `Explore ${fallbackLabel} products at QARVAN. Delivered across Pakistan with flat Rs. 250 shipping.`;
  let image = '/logo/03-square-dark.png';

  try {
    await connectDB();
    const cat = await Category.findOne({ slug }).lean();
    if (cat) {
      label = cat.name || fallbackLabel;
      description = cat.tagline || `Explore ${label} products at QARVAN. Delivered across Pakistan with flat Rs. 250 shipping.`;
      if (cat.image) image = cat.image;
    }
  } catch {
    // Fallback to slug-based metadata
  }

  const title = `${label} | QARVAN`;
  return {
    title,
    description,
    openGraph: {
      type: 'website',
      url: `/category/${slug}`,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: label }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  return <ShopClient initialCategory={slug} />;
}

