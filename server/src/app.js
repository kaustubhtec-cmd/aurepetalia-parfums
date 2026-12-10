import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { initDatabase } from './db.js';
import { createRateLimiter, sanitizeInputs, securityHeaders } from './middleware/security.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import wishlistRoutes from './routes/wishlist.js';
import orderRoutes from './routes/orders.js';
import engageRoutes from './routes/engage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const ALLOWED_ORIGINS = new Set(
  [
    'https://aurepetalia-parfums.vercel.app',
    'https://aurepetalia-parfums-kaustubh-ed4e.vercel.app',
    'https://aurepetalia-parfums-git-main-kaustubh-ed4e.vercel.app',
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:5000',
    'http://localhost:4173'
  ].filter(Boolean)
);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://checkout.razorpay.com', 'https://accounts.google.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        mediaSrc: ["'self'", 'blob:'],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com', 'https://accounts.google.com', 'https://oauth2.googleapis.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com', 'https://accounts.google.com'],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"]
      }
    },
    crossOriginResourcePolicy: { policy: 'same-origin' }
  })
);
app.use(securityHeaders);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || ALLOWED_ORIGINS.has(origin) || /^https:\/\/aurepetalia-parfums-[a-z0-9-]+-kaustubh-ed4e\.vercel\.app$/.test(origin)) {
        return cb(null, true);
      }
      return cb(new Error('Origin not allowed by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(sanitizeInputs);

// Layered rate limiters against brute force, spam, and DoS
const apiLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 200, keyPrefix: 'api' });
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
  keyPrefix: 'auth',
  message: 'Too many authentication attempts. Please try again in 15 minutes.'
});
const orderLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  keyPrefix: 'orders',
  message: 'Too many order requests. Please wait a few minutes before retrying.'
});

app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'Aurepetalia Parfums', hardened: true });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderLimiter, orderRoutes);
app.use('/api/engage', orderLimiter, engageRoutes);

// Serve built client locally when not running on Vercel static CDN
if (!process.env.VERCEL) {
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

// Generic error handler (never leak stack traces to clients)
app.use((err, _req, res, _next) => {
  if (err?.message?.includes('CORS')) {
    return res.status(403).json({ error: 'Cross-origin request blocked.' });
  }
  console.error('Unhandled server error:', err?.message || err);
  return res.status(500).json({ error: 'An unexpected error occurred.' });
});

export default app;
