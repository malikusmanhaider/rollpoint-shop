import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Setting from '@/lib/models/Setting';
import { CANONICAL_BASE, STORE_INFO } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  let shippingRate = 250;
  let codFeePercent = 6;

  try {
    await connectDB();
    const settingsDoc = await Setting.findOne({ key: 'main_settings' }).lean();
    if (settingsDoc?.shippingRate !== undefined) shippingRate = Number(settingsDoc.shippingRate);
    if (settingsDoc?.codFeePercent !== undefined) codFeePercent = Number(settingsDoc.codFeePercent);
  } catch {
    // Use verified store defaults
  }

  return NextResponse.json(
    {
      provider: STORE_INFO.name,
      website: CANONICAL_BASE,
      serviceType: 'E-commerce Store & Nationwide Delivery',
      areaServed: 'Pakistan',
      catalog: ['Mini printers', '57mm plain white thermal rolls', 'Smart gadgets', 'Everyday essentials'],
      shipping: {
        currency: 'PKR',
        flatRate: shippingRate,
        dispatchWindow: 'Within 24 hours of confirmation',
        deliveryWindow: '2–4 working days nationwide',
      },
      paymentOptions: [
        {
          method: 'Cash on Delivery (COD)',
          extraFeePercent: codFeePercent,
        },
        {
          method: 'Advance Payment (JazzCash, Easypaisa, Bank Transfer)',
          extraFeePercent: 0,
        },
      ],
      returnPolicy: {
        url: `${CANONICAL_BASE}/return-policy`,
        windowDays: 7,
        coverage: 'Damaged, defective, or wrong items',
      },
      tools: [
        {
          name: 'COD Calculator Pakistan',
          url: `${CANONICAL_BASE}/tools/cod-calculator`,
        },
      ],
      contact: {
        whatsapp: STORE_INFO.phoneDisplay,
        whatsappUrl: 'https://wa.me/923089134302',
        contactPage: `${CANONICAL_BASE}/contact`,
        address: `${STORE_INFO.streetAddress}, ${STORE_INFO.city}, Pakistan`,
        hours: 'Open 24 hours, Friday closed',
      },
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
    }
  );
}
