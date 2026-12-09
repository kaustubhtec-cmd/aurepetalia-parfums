import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function getUserWishlist(userId) {
  const rows = db
    .prepare(
      `SELECT p.*
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`
    )
    .all(userId);
  return rows.map((r) => ({
    ...r,
    sizes: JSON.parse(r.sizes_json || '[]'),
    gallery: JSON.parse(r.gallery_json || '[]')
  }));
}

router.get('/', requireAuth, (req, res) => {
  res.json({ items: getUserWishlist(req.user.id) });
});

router.post('/toggle', requireAuth, (req, res) => {
  const productId = Number(req.body.productId);
  const exists = db
    .prepare('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?')
    .get(req.user.id, productId);

  if (exists) {
    db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(exists.id);
  } else {
    const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    db.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(req.user.id, productId);
  }
  res.json({ items: getUserWishlist(req.user.id), wished: !exists });
});

export default router;
