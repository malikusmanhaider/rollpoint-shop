import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import { getAdminFromRequest } from '@/lib/auth';
import { slugify } from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const q = searchParams.get('q');
    const inStockOnly = searchParams.get('inStockOnly') === 'true';
    const featuredOnly = searchParams.get('featuredOnly') === 'true';
    const sort = searchParams.get('sort') || 'featured';
    const limit = parseInt(searchParams.get('limit') || '0', 10);

    const hiddenCats = await Category.find({ isPublished: false }).select('slug').lean();
    const hiddenSlugs = hiddenCats.map((c) => c.slug);

    const query = { isPublished: true };
    if (category) {
      if (hiddenSlugs.includes(category)) {
        return NextResponse.json(
          { ok: true, count: 0, products: [] },
          { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
      }
      query.category = category;
    } else if (hiddenSlugs.length > 0) {
      query.category = { $nin: hiddenSlugs };
    }
    if (inStockOnly) query.stock = { $gt: 0 };
    if (featuredOnly) query.featured = true;
    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { name: regex },
        { shortDescription: regex },
        { description: regex },
        { category: regex },
        { keywords: { $in: [regex] } },
      ];
    }

    let sortOption = { featured: -1, rating: -1, createdAt: -1 };
    if (sort === 'price-asc') sortOption = { price: 1 };
    else if (sort === 'price-desc') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { rating: -1, reviewCount: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    let qb = Product.find(query).sort(sortOption).lean();
    if (limit > 0) qb = qb.limit(limit);
    const products = await qb.exec();

    return NextResponse.json(
      { ok: true, count: products.length, products },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err) {
    console.error('GET /api/products error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to fetch products.' }, { status: 500 });
  }
}

export async function POST(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const {
      name, price, oldPrice, category, categoryName, stock,
      shortDescription, description, specifications, images,
      keywords, featured, isPublished, variationTitle, variations
    } = body;

    if (!name || !String(name).trim() || price === undefined || Number(price) < 0 || !category) {
      return NextResponse.json({ ok: false, error: 'Valid name, non-negative price, and category are required.' }, { status: 400 });
    }

    await connectDB();
    let slug = slugify(name);
    if (!slug) slug = `prod-${Date.now()}`;
    const existingSlug = await Product.findOne({ slug }).lean();
    if (existingSlug) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const count = await Product.countDocuments();
    const id = `rp-${100 + count + 1}`;

    const cleanVariations = Array.isArray(variations)
      ? variations
          .map((v) => ({
            name: String(v.name || '').trim(),
            price: v.price !== undefined && v.price !== null && v.price !== '' ? Number(v.price) : null,
            oldPrice: v.oldPrice !== undefined && v.oldPrice !== null && v.oldPrice !== '' ? Number(v.oldPrice) : null,
            image: v.image || '',
            stock: v.stock !== undefined && v.stock !== null && v.stock !== '' ? Number(v.stock) : null,
          }))
          .filter((v) => v.name.length > 0)
      : [];

    const cleanKeywords = Array.isArray(keywords)
      ? keywords.map((k) => String(k).trim()).filter(Boolean)
      : String(keywords || '').split(',').map((k) => k.trim()).filter(Boolean);

    const product = await Product.create({
      id,
      name: String(name).trim(),
      slug,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : null,
      category: String(category).trim(),
      categoryName: categoryName || String(category).trim(),
      stock: stock !== undefined ? Math.max(0, Number(stock)) : 0,
      shortDescription: String(shortDescription || '').trim(),
      description: String(description || '').trim(),
      specifications: specifications || {},
      images: Array.isArray(images) ? images.filter(Boolean) : [],
      keywords: cleanKeywords,
      featured: Boolean(featured),
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      variationTitle: variationTitle ? String(variationTitle).trim() : 'Color Family',
      variations: cleanVariations,
    });

    return NextResponse.json({ ok: true, message: 'Product created', product }, { status: 201 });
  } catch (err) {
    console.error('POST /api/products error:', err);
    return NextResponse.json({ ok: false, error: err.message || 'Failed to create product.' }, { status: 500 });
  }
}

