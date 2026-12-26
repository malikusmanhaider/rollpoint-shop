import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import Setting from '@/lib/models/Setting';
import { CANONICAL_BASE, STORE_INFO, getProductDisplayName } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  let products = [];
  let shippingRate = 250;
  let codFeePercent = 6;

  try {
    await connectDB();
    const [catsDocs, prodsDocs, settingsDoc] = await Promise.all([
      Category.find().lean(),
      Product.find({ isPublished: true }).sort({ featured: -1, createdAt: -1 }).lean(),
      Setting.findOne({ key: 'main_settings' }).lean(),
    ]);
    const hiddenSlugs = new Set((catsDocs || []).filter((c) => c.isPublished === false).map((c) => c.slug));
    products = (prodsDocs || []).filter((p) => !hiddenSlugs.has(p.category));
    if (settingsDoc?.shippingRate !== undefined) shippingRate = Number(settingsDoc.shippingRate);
    if (settingsDoc?.codFeePercent !== undefined) codFeePercent = Number(settingsDoc.codFeePercent);
  } catch {
    // Serve core brand summary even if DB is temporarily unreachable
  }

  return NextResponse.json(
    {
      name: STORE_INFO.name,
      url: CANONICAL_BASE,
      description: 'QARVAN is an online store in Pakistan offering mini printers, plain 57mm thermal rolls, smart gadgets, and everyday essentials with nationwide delivery.',
      offerings: ['Mini printers', 'Thermal rolls (57mm)', 'Smart gadgets', 'Everyday essentials'],
      shipping: {
        flatRatePKR: shippingRate,
        areaServed: 'Pakistan',
        estimatedDelivery: '2–4 working days',
      },
      payment: {
        cashOnDeliveryFeePercent: codFeePercent,
        advancePaymentFeePercent: 0,
        methods: ['Cash on Delivery', 'Advance Payment (JazzCash, Easypaisa, Bank Transfer)'],
      },
      returns: '7-day replacement/return policy for damaged or defective items',
      contact: {
        whatsapp: STORE_INFO.phoneDisplay,
        whatsappUrl: 'https://wa.me/923089134302',
        address: `${STORE_INFO.streetAddress}, ${STORE_INFO.city}, Pakistan`,
        hours: 'Open 24 hours, Friday closed',
      },
      sameAs: STORE_INFO.sameAs,
      products: products.map((p) => ({
        name: getProductDisplayName(p),
        url: `${CANONICAL_BASE}/product/${p.slug}`,
        category: p.categoryName || p.category,
        pricePKR: Number(p.price),
        inStock: Number(p.stock) > 0,
        updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : undefined,
      })),
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
    }
  );
}
