import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import { getAdminFromRequest } from '@/lib/auth';

export async function PATCH(request, { params }) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { status } = body;
    if (!['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      return NextResponse.json({ ok: false, error: 'Invalid order status.' }, { status: 400 });
    }

    await connectDB();
    const existing = await Order.findOne({ orderId: id }).lean();
    if (!existing) return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });

    const lineItems = Array.isArray(existing.items) && existing.items.length > 0
      ? existing.items
      : [{ productId: existing.productId, quantity: existing.quantity }];

    let order;
    if (status === 'Cancelled') {
      // Atomic guard: only transition to Cancelled & restore stock if not already Cancelled/restored
      order = await Order.findOneAndUpdate(
        { orderId: id, orderStatus: { $ne: 'Cancelled' }, stockRestored: { $ne: true } },
        { $set: { orderStatus: 'Cancelled', stockRestored: true } },
        { new: true }
      ).lean();

      if (order) {
        for (const it of lineItems) {
          if (it.productId && it.quantity > 0) {
            await Product.updateOne({ id: it.productId }, { $inc: { stock: Number(it.quantity) } });
          }
        }
      } else {
        // Already cancelled — return current order without restoring stock again
        order = await Order.findOneAndUpdate(
          { orderId: id },
          { $set: { orderStatus: 'Cancelled' } },
          { new: true }
        ).lean();
      }
    } else {
      // If un-cancelling an order whose stock was restored, re-deduct atomically
      if (existing.orderStatus === 'Cancelled' && existing.stockRestored) {
        for (const it of lineItems) {
          if (it.productId && it.quantity > 0) {
            await Product.updateOne(
              { id: it.productId, stock: { $gte: Number(it.quantity) } },
              { $inc: { stock: -Number(it.quantity) } }
            );
          }
        }
      }
      order = await Order.findOneAndUpdate(
        { orderId: id },
        { $set: { orderStatus: status, stockRestored: false } },
        { new: true }
      ).lean();
    }

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to update order status.' }, { status: 500 });
  }
}

