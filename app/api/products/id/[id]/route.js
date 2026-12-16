import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const product = await Product.findOne({ id, isPublished: true }).lean();
    if (!product) {
      return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to fetch product.' }, { status: 500 });
  }
}

