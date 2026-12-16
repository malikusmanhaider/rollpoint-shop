import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Review from '@/lib/models/Review';
import Product from '@/lib/models/Product';
import { getAdminFromRequest } from '@/lib/auth';

export async function PATCH(request, { params }) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { status } = body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json({ ok: false, error: 'Invalid status.' }, { status: 400 });
    }

    await connectDB();
    const review = await Review.findByIdAndUpdate(id, { status }, { new: true });
    if (!review) return NextResponse.json({ ok: false, error: 'Review not found.' }, { status: 404 });

    await Review.recalculateProductRating(review.productId, review.productSlug);
    const product = await Product.findOne({ $or: [{ id: review.productId }, { slug: review.productSlug }] }).lean();

    return NextResponse.json({
      ok: true,
      message: `Review marked as ${status}.`,
      review,
      product: product ? { rating: product.rating, reviewCount: product.reviewCount } : null,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to update review.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const { id } = await params;
    await connectDB();
    const review = await Review.findByIdAndDelete(id);
    if (!review) return NextResponse.json({ ok: false, error: 'Review not found.' }, { status: 404 });

    await Review.recalculateProductRating(review.productId, review.productSlug);
    return NextResponse.json({ ok: true, message: 'Review deleted.' });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to delete review.' }, { status: 500 });
  }
}

