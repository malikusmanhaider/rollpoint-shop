import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Order from '@/lib/models/Order';
import Review from '@/lib/models/Review';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  await connectDB();
  const [totalProducts, publishedProducts, totalOrders, pendingOrders, confirmedOrders, deliveredOrders, pendingReviews, revenueAgg] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isPublished: true }),
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: 'Pending' }),
    Order.countDocuments({ orderStatus: 'Confirmed' }),
    Order.countDocuments({ orderStatus: 'Delivered' }),
    Review.countDocuments({ status: 'pending' }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } },
    ]),
  ]);

  const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(8).lean();

  return NextResponse.json({
    ok: true,
    stats: {
      totalProducts,
      publishedProducts,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      deliveredOrders,
      pendingReviews,
      totalRevenue: revenueAgg[0]?.total || 0,
    },
    recentOrders,
  });
}

