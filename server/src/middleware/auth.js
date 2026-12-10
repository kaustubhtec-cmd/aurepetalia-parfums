import jwt from 'jsonwebtoken';
import { db } from '../db.js';

export const ADMIN_EMAIL = (process.env.ORDER_NOTIFY_EMAIL || 'kaustubh.tec@gmail.com').trim().toLowerCase();

const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === 'production'
    ? (() => {
        throw new Error('JWT_SECRET must be set in production');
      })()
    : 'aurepetalia-dev-secret-change-in-production');

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role || 'customer' }, JWT_SECRET, {
    expiresIn: '30d'
  });
}

export function setAuthCookie(res, token) {
  res.cookie('aure_token', token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    secure: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
}

export function extractToken(req) {
  if (req.cookies?.aure_token) return req.cookies.aure_token;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db
      .prepare('SELECT id, name, email, phone, address_json, role, email_verified, created_at FROM users WHERE id = ?')
      .get(decoded.id);
    if (!user) return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin' || req.user.email.toLowerCase() !== ADMIN_EMAIL) {
    return res.status(403).json({ error: 'Administrator access required.' });
  }
  next();
}

export function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = db
        .prepare('SELECT id, name, email, phone, address_json, role, email_verified, created_at FROM users WHERE id = ?')
        .get(decoded.id);
      if (user) req.user = user;
    } catch {
      // ignore invalid optional token
    }
  }
  next();
}
