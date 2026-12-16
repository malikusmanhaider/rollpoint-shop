import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Review from '@/lib/models/Review';

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    await connectDB();

    const product = await Product.findOne({ slug, isPublished: true }).lean();
    if (!product) {
      return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
    }

    const reviews = await Review.find({
      $or: [{ productSlug: product.slug }, { productId: product.id }],
      status: 'approved',
    }).sort({ date: -1 }).lean();

    return NextResponse.json({ ok: true, product: { ...product, reviews } });
  } catch (err) {
    console.error('GET /api/products/[slug] error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to fetch product.' }, { status: 500 });
  }
}

