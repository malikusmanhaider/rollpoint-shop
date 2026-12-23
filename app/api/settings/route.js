import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Setting from '@/lib/models/Setting';
import { getAdminFromRequest } from '@/lib/auth';
import { sanitizeSettingsObject } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    let settings = await Setting.findOne({ key: 'main_settings' }).lean();
    if (!settings) {
      const created = await Setting.create({
        key: 'main_settings',
        websiteName: process.env.STORE_NAME || 'QARVAN',
        whatsappNumber: process.env.WHATSAPP_NUMBER || '0308 9134302',
        whatsappIntl: process.env.WHATSAPP_INTL || '923089134302',
        contactEmail: process.env.STORE_EMAIL || 'malikusmanhaider0346@gmail.com',
        shippingRate: parseInt(process.env.FLAT_SHIPPING_RATE || '320', 10),
      });
      settings = created.toObject();
    }
    return NextResponse.json({ ok: true, settings: sanitizeSettingsObject(settings) });
  } catch (err) {
    console.error('GET /api/settings error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to load settings' }, { status: 500 });
  }
}

export async function PUT(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    delete body._id;
    delete body.key;

    await connectDB();
    const settings = await Setting.findOneAndUpdate(
      { key: 'main_settings' },
      { $set: body },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return NextResponse.json({ ok: true, message: 'Settings updated', settings });
  } catch (err) {
    console.error('PUT /api/settings error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to update settings' }, { status: 500 });
  }
}

