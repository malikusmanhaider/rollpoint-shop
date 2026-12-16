import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Review from '@/lib/models/Review';
import { getAdminFromRequest } from '@/lib/auth';

function buildIdFilter(id) {
  return id.match(/^[0-9a-fA-F]{24}$/) ? { $or: [{ id }, { _id: id }] } : { id };
}

export async function PUT(request, { params }) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const updateData = { ...body };

    if (updateData.price !== undefined) updateData.price = Math.max(0, Number(updateData.price));
    if (updateData.oldPrice !== undefined) updateData.oldPrice = updateData.oldPrice ? Number(updateData.oldPrice) : null;
    if (updateData.stock !== undefined) updateData.stock = Math.max(0, Number(updateData.stock));
    if (updateData.keywords !== undefined) {
      updateData.keywords = Array.isArray(updateData.keywords)
        ? updateData.keywords.map((k) => String(k).trim()).filter(Boolean)
        : String(updateData.keywords || '').split(',').map((k) => k.trim()).filter(Boolean);
    }
    if (Array.isArray(updateData.images)) {
      updateData.images = updateData.images.filter(Boolean);
    }
    if (Array.isArray(updateData.variations)) {
      updateData.variations = updateData.variations
        .map((v) => ({
          name: String(v.name || '').trim(),
          price: v.price !== undefined && v.price !== null && v.price !== '' ? Number(v.price) : null,
          oldPrice: v.oldPrice !== undefined && v.oldPrice !== null && v.oldPrice !== '' ? Number(v.oldPrice) : null,
          image: v.image || '',
          stock: v.stock !== undefined && v.stock !== null && v.stock !== '' ? Number(v.stock) : null,
        }))
        .filter((v) => v.name.length > 0);
    }

    await connectDB();
    const product = await Product.findOneAndUpdate(buildIdFilter(id), updateData, { new: true, runValidators: true }).lean();
    if (!product) return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });

    return NextResponse.json({ ok: true, message: 'Product updated', product });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message || 'Update failed.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    await connectDB();

    const product = await Product.findOne(buildIdFilter(id));
    if (!product) return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });

    if (body.togglePublish) {
      product.isPublished = !product.isPublished;
    }
    if (body.stock !== undefined && !isNaN(Number(body.stock)) && Number(body.stock) >= 0) {
      product.stock = Number(body.stock);
    }
    await product.save();

    return NextResponse.json({ ok: true, isPublished: product.isPublished, stock: product.stock });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to patch product.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  try {
    const { id } = await params;
    await connectDB();
    const product = await Product.findOneAndDelete(buildIdFilter(id));
    if (!product) return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });

    await Review.deleteMany({ $or: [{ productId: product.id }, { productSlug: product.slug }] });
    return NextResponse.json({ ok: true, message: 'Product deleted.' });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Delete failed.' }, { status: 500 });
  }
}

