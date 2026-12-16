import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Review from '@/lib/models/Review';
import Product from '@/lib/models/Product';
import { getAdminFromRequest } from '@/lib/auth';
import { sanitizeStr } from '@/lib/helpers';

export async function GET(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const query = status && status !== 'all' ? { status } : {};
    const reviews = await Review.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ ok: true, count: reviews.length, reviews });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to load reviews.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { slug, name, rating, text } = body;
    const cleanName = sanitizeStr(name, 80);
    const cleanText = sanitizeStr(text, 800);
    const numRating = Number(rating);

    if (!slug || cleanName.length < 2 || cleanText.length < 5 || isNaN(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json({ ok: false, error: 'Please enter your name, rating (1–5), and review (min 5 chars).' }, { status: 400 });
    }

    await connectDB();
    const product = await Product.findOne({ slug }).lean();
    if (!product) {
      return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
    }

    const review = await Review.create({
      productId: product.id,
      productSlug: product.slug,
      name: cleanName,
      rating: numRating,
      text: cleanText,
      status: 'pending',
    });

    return NextResponse.json({
      ok: true,
      message: 'Thank you! Your review has been submitted for moderation.',
      review,
    }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to submit review.' }, { status: 500 });
  }
}

