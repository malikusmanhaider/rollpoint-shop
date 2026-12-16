import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Category from '@/lib/models/Category';
import Product from '@/lib/models/Product';
import Review from '@/lib/models/Review';
import { getAdminFromRequest } from '@/lib/auth';
import { slugify } from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get('includeAll') === 'true';

    const [dbCategories, products] = await Promise.all([
      Category.find().sort({ createdAt: 1 }).lean(),
      Product.find(includeAll ? {} : { isPublished: true }).select('category categoryName').lean(),
    ]);

    const categoryMap = new Map();
    dbCategories.forEach((c) => {
      categoryMap.set(c.slug, {
        slug: c.slug,
        name: c.name,
        tagline: c.tagline || '',
        image: c.image || '',
        count: 0,
      });
    });

    products.forEach((p) => {
      if (categoryMap.has(p.category)) {
        categoryMap.get(p.category).count += 1;
      } else if (p.category) {
        categoryMap.set(p.category, {
          slug: p.category,
          name: p.categoryName || p.category.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          tagline: '',
          image: '',
          count: 1,
        });
      }
    });

    const categories = Array.from(categoryMap.values());
    return NextResponse.json(
      { ok: true, categories },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err) {
    console.error('GET /api/products/categories error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to fetch categories.' }, { status: 500 });
  }
}

export async function POST(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const body = await request.json().catch(() => ({}));
    const { name, slug: customSlug, tagline, image } = body;
    if (!name || !String(name).trim()) {
      return NextResponse.json({ ok: false, error: 'Category name is required.' }, { status: 400 });
    }

    await connectDB();
    const slug = customSlug ? slugify(customSlug) : slugify(name);
    const exists = await Category.findOne({ $or: [{ slug }, { name: new RegExp(`^${String(name).trim()}$`, 'i') }] }).lean();
    if (exists) {
      return NextResponse.json({ ok: false, error: 'Category already exists.' }, { status: 400 });
    }

    const category = await Category.create({
      name: String(name).trim(),
      slug,
      tagline: String(tagline || '').trim(),
      image: String(image || '').trim(),
    });
    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message || 'Failed to create category.' }, { status: 500 });
  }
}

export async function PUT(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const body = await request.json().catch(() => ({}));
    const { oldSlug, name, tagline, image } = body;
    if (!oldSlug || !name) {
      return NextResponse.json({ ok: false, error: 'oldSlug and name are required.' }, { status: 400 });
    }

    await connectDB();
    const trimmedName = String(name).trim();
    const newSlug = slugify(trimmedName);
    const category = await Category.findOne({ slug: oldSlug });
    if (!category) return NextResponse.json({ ok: false, error: 'Category not found.' }, { status: 404 });

    category.name = trimmedName;
    category.slug = newSlug;
    category.tagline = String(tagline || '').trim();
    if (image !== undefined) category.image = String(image || '').trim();
    await category.save();

    await Product.updateMany({ category: oldSlug }, { $set: { category: newSlug, categoryName: trimmedName } });
    return NextResponse.json({ ok: true, category });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message || 'Failed to update category.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const body = await request.json().catch(() => ({}));
    const { slug, action, targetCategorySlug } = body;
    if (!slug) return NextResponse.json({ ok: false, error: 'Category slug is required.' }, { status: 400 });

    await connectDB();
    const productsInCategory = await Product.find({ category: slug }).lean();
    if (productsInCategory.length > 0) {
      if (action === 'shift') {
        if (!targetCategorySlug || targetCategorySlug === slug) {
          return NextResponse.json({ ok: false, error: 'Choose a valid destination category.' }, { status: 400 });
        }
        const target = await Category.findOne({ slug: targetCategorySlug }).lean();
        const targetName = target ? target.name : targetCategorySlug;
        await Product.updateMany({ category: slug }, { $set: { category: targetCategorySlug, categoryName: targetName } });
      } else if (action === 'delete') {
        const ids = productsInCategory.map((p) => p.id);
        const slugs = productsInCategory.map((p) => p.slug);
        await Review.deleteMany({ $or: [{ productId: { $in: ids } }, { productSlug: { $in: slugs } }] });
        await Product.deleteMany({ category: slug });
      } else {
        return NextResponse.json(
          { ok: false, error: `Category contains ${productsInCategory.length} product(s). Specify shift or delete.` },
          { status: 400 }
        );
      }
    }

    await Category.deleteOne({ slug });
    return NextResponse.json({ ok: true, message: 'Category deleted.' });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to delete category.' }, { status: 500 });
  }
}

