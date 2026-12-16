import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'rp_admin_session';

// Simple in-memory rate limiter for Admin Login (Checklist Section 1)
const loginAttempts = global._rpLoginAttempts || (global._rpLoginAttempts = new Map());

export function checkLoginRateLimit(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 6;
  const entry = loginAttempts.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  loginAttempts.set(ip, entry);
  return {
    allowed: entry.count < maxAttempts,
    remaining: Math.max(0, maxAttempts - entry.count),
    retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
  };
}

export function recordFailedLogin(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 1;
    entry.resetAt = now + windowMs;
  } else {
    entry.count += 1;
  }
  loginAttempts.set(ip, entry);
}

export function clearFailedLogins(ip) {
  loginAttempts.delete(ip);
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  return secret;
}

export function signAdminToken(admin) {
  return jwt.sign(
    { id: String(admin._id), email: admin.email, role: admin.role || 'admin' },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function verifyAdminToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

export async function getAdminFromRequest(request) {
  // 1. Check Authorization Bearer header
  const authHeader = request?.headers?.get?.('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    const decoded = verifyAdminToken(authHeader.slice(7).trim());
    if (decoded) return decoded;
  }

  // 2. Check httpOnly session cookie
  try {
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get(COOKIE_NAME)?.value;
    if (cookieToken) {
      const decoded = verifyAdminToken(cookieToken);
      if (decoded) return decoded;
    }
  } catch {
    // ignore outside request context
  }
  return null;
}

export function getCookieName() {
  return COOKIE_NAME;
}

