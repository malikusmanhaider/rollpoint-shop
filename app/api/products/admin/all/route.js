import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const query = {};
    if (category) query.category = category;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { id: regex }, { slug: regex }, { category: regex }];
    }

    const products = await Product.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ ok: true, count: products.length, products });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to load admin products.' }, { status: 500 });
  }
}

