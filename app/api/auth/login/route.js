import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Admin from '@/lib/models/Admin';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  getCookieName,
  recordFailedLogin,
  signAdminToken,
} from '@/lib/auth';

export async function POST(request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const limit = checkLoginRateLimit(ip);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: `Too many failed login attempts. Try again in ${limit.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: 'Email and password are required.' }, { status: 400 });
    }

    await connectDB();
    const admin = await Admin.findOne({ email });
    if (!admin || !(await admin.comparePassword(password))) {
      recordFailedLogin(ip);
      return NextResponse.json({ ok: false, error: 'Invalid email or password.' }, { status: 401 });
    }

    clearFailedLogins(ip);
    admin.lastLogin = new Date();
    await admin.save();

    const token = signAdminToken(admin);
    const res = NextResponse.json({
      ok: true,
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });

    res.cookies.set(getCookieName(), token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error('Admin login error:', err);
    return NextResponse.json({ ok: false, error: 'Login failed.' }, { status: 500 });
  }
}

