import crypto from 'node:crypto';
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

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function signToken(user) {
  const sid = crypto.randomBytes(24).toString('hex');
  const sidHash = crypto.createHash('sha256').update(sid).digest('hex');
  db.prepare('UPDATE users SET session_token_hash = ? WHERE id = ?').run(sidHash, user.id);
  return jwt.sign({ id: user.id, email: user.email, role: user.role || 'customer', sid }, JWT_SECRET, {
    expiresIn: '365d'
  });
}

export function setAuthCookie(res, token) {
  res.cookie('aure_token', token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    secure: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
    maxAge: ONE_YEAR_MS
  });
}

export function extractToken(req) {
  if (req.cookies?.aure_token) return req.cookies.aure_token;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

function loadVerifiedUser(token) {
  const decoded = jwt.verify(token, JWT_SECRET);
  const user = db
    .prepare(
      'SELECT id, name, email, phone, address_json, role, email_verified, google_sub, session_token_hash, created_at FROM users WHERE id = ?'
    )
    .get(decoded.id);
  if (!user) return null;
  // Bind session strictly to the active browser/Chrome profile that signed in
  if (decoded.sid && user.session_token_hash) {
    const incomingHash = crypto.createHash('sha256').update(decoded.sid).digest('hex');
    if (incomingHash !== user.session_token_hash) return null;
  }
  return user;
}

export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  try {
    const user = loadVerifiedUser(token);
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
      const user = loadVerifiedUser(token);
      if (user) req.user = user;
    } catch {
      // ignore invalid optional token
    }
  }
  next();
}
