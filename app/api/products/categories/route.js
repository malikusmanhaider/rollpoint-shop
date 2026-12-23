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

    const [dbCategories, allProducts] = await Promise.all([
      Category.find().sort({ createdAt: 1 }).lean(),
      Product.find().select('category categoryName isPublished').lean(),
    ]);

    const categoryMap = new Map();
    dbCategories.forEach((c) => {
      categoryMap.set(c.slug, {
        slug: c.slug,
        name: c.name,
        tagline: c.tagline || '',
        image: c.image || '',
        seoTitle: c.seoTitle || '',
        seoDescription: c.seoDescription || '',
        guideHeading: c.guideHeading || '',
        guideText: c.guideText || '',
        faqs: Array.isArray(c.faqs) ? c.faqs : [],
        isPublished: c.isPublished !== false,
        count: 0,
        totalCount: 0,
        hiddenCount: 0,
      });
    });

    allProducts.forEach((p) => {
      const pub = p.isPublished !== false;
      if (categoryMap.has(p.category)) {
        const entry = categoryMap.get(p.category);
        entry.totalCount += 1;
        if (pub) entry.count += 1;
        else entry.hiddenCount += 1;
      } else if (p.category && (includeAll || pub)) {
        categoryMap.set(p.category, {
          slug: p.category,
          name: p.categoryName || p.category.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          tagline: '',
          image: '',
          isPublished: true,
          count: pub ? 1 : 0,
          totalCount: 1,
          hiddenCount: pub ? 0 : 1,
        });
      }
    });

    const categories = Array.from(categoryMap.values()).filter((c) =>
      includeAll ? true : c.isPublished !== false
    );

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
      isPublished: true,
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
    const {
      oldSlug, slug: bodySlug, name, tagline, image,
      seoTitle, seoDescription, guideHeading, guideText, faqs,
      isPublished, togglePublish, action, targetCategorySlug, restoreProducts,
    } = body;
    const lookupSlug = oldSlug || bodySlug;
    if (!lookupSlug) {
      return NextResponse.json({ ok: false, error: 'oldSlug is required.' }, { status: 400 });
    }

    await connectDB();
    const category = await Category.findOne({ slug: lookupSlug });
    if (!category) return NextResponse.json({ ok: false, error: 'Category not found.' }, { status: 404 });

    // Visibility ON/OFF toggle mode (with optional hideProducts / shift / restoreProducts)
    if (togglePublish || (typeof isPublished === 'boolean' && name === undefined)) {
      const nextPublished = typeof isPublished === 'boolean' ? isPublished : !(category.isPublished !== false);
      let affectedProducts = 0;

      if (!nextPublished) {
        if (action === 'shift') {
          if (!targetCategorySlug || targetCategorySlug === lookupSlug) {
            return NextResponse.json({ ok: false, error: 'Choose a valid destination category.' }, { status: 400 });
          }
          const target = await Category.findOne({ slug: targetCategorySlug }).lean();
          if (!target) {
            return NextResponse.json({ ok: false, error: 'Destination category not found.' }, { status: 404 });
          }
          const res = await Product.updateMany(
            { category: lookupSlug },
            { $set: { category: targetCategorySlug, categoryName: target.name } }
          );
          affectedProducts = res.modifiedCount || 0;
        } else if (action === 'hideProducts') {
          const res = await Product.updateMany(
            { category: lookupSlug },
            { $set: { isPublished: false } }
          );
          affectedProducts = res.modifiedCount || 0;
        }
      } else if (restoreProducts) {
        const res = await Product.updateMany(
          { category: lookupSlug },
          { $set: { isPublished: true } }
        );
        affectedProducts = res.modifiedCount || 0;
      }

      category.isPublished = nextPublished;
      await category.save();

      return NextResponse.json({
        ok: true,
        isPublished: nextPublished,
        affectedProducts,
        category,
      });
    }

    if (!name || !String(name).trim()) {
      return NextResponse.json({ ok: false, error: 'name is required.' }, { status: 400 });
    }

    const trimmedName = String(name).trim();
    const newSlug = slugify(trimmedName);

    category.name = trimmedName;
    category.slug = newSlug;
    category.tagline = String(tagline || '').trim();
    if (image !== undefined) category.image = String(image || '').trim();
    if (seoTitle !== undefined) category.seoTitle = String(seoTitle || '').trim();
    if (seoDescription !== undefined) category.seoDescription = String(seoDescription || '').trim();
    if (guideHeading !== undefined) category.guideHeading = String(guideHeading || '').trim();
    if (guideText !== undefined) category.guideText = String(guideText || '').trim();
    if (Array.isArray(faqs)) {
      category.faqs = faqs
        .map((f) => ({ q: String(f?.q || '').trim(), a: String(f?.a || '').trim() }))
        .filter((f) => f.q && f.a);
    }
    if (typeof isPublished === 'boolean') category.isPublished = isPublished;
    await category.save();

    await Product.updateMany({ category: lookupSlug }, { $set: { category: newSlug, categoryName: trimmedName } });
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
