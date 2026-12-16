import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Review from '@/lib/models/Review';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    await connectDB();
    const product = await Product.findOne({ slug, isPublished: true }).lean();
    if (!product) return { title: 'Product Not Found — Rolls Point' };

    const title = `${product.name} — Rs. ${Number(product.price || 0).toLocaleString()} | Rolls Point`;
    const description = product.shortDescription
      || (product.description ? product.description.replace(/<[^>]*>/g, '').slice(0, 155) : '')
      || `Order ${product.name} for Rs. ${Number(product.price || 0).toLocaleString()} at Rolls Point.`;
    const image = product.images?.[0] || '/rolls-point-preview.jpg?v=4';

    return {
      title,
      description,
      openGraph: {
        type: 'website',
        title,
        description,
        images: [{ url: image, width: 1200, height: 630, alt: product.name }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
    };
  } catch {
    return { title: 'Rolls Point' };
  }
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  await connectDB();
  const product = await Product.findOne({ slug, isPublished: true }).lean();
  if (!product) notFound();

  const [reviews, related] = await Promise.all([
    Review.find({
      $or: [{ productSlug: product.slug }, { productId: product.id }],
      status: 'approved',
    }).sort({ date: -1 }).lean(),
    Product.find({ category: product.category, isPublished: true, id: { $ne: product.id } }).limit(4).lean(),
  ]);

  return (
    <ProductDetailClient
      product={JSON.parse(JSON.stringify({ ...product, reviews }))}
      related={JSON.parse(JSON.stringify(related))}
    />
  );
}

