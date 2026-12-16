import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Admin from '@/lib/models/Admin';
import { getAdminFromRequest, getCookieName, signAdminToken } from '@/lib/auth';

export async function GET(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();
  const admin = await Admin.findById(decoded.id).select('-password').lean();
  if (!admin) {
    return NextResponse.json({ ok: false, error: 'Admin account not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, admin });
}

export async function PUT(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const { name, email, currentPassword, newPassword } = body;

  await connectDB();
  const admin = await Admin.findById(decoded.id);
  if (!admin) {
    return NextResponse.json({ ok: false, error: 'Admin not found' }, { status: 404 });
  }

  if (!currentPassword || !(await admin.comparePassword(String(currentPassword)))) {
    return NextResponse.json({ ok: false, error: 'Current password is incorrect.' }, { status: 403 });
  }

  if (name && String(name).trim()) admin.name = String(name).trim();
  if (email && String(email).trim()) admin.email = String(email).trim().toLowerCase();
  if (newPassword) {
    if (String(newPassword).length < 6) {
      return NextResponse.json({ ok: false, error: 'New password must be at least 6 characters.' }, { status: 400 });
    }
    admin.password = String(newPassword);
  }

  await admin.save();
  const token = signAdminToken(admin);
  const res = NextResponse.json({
    ok: true,
    token,
    admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
  });

  res.cookies.set(getCookieName(), token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}

