import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function getUserCart(userId) {
  const rows = db
    .prepare(
      `SELECT c.id, c.product_id, c.size_ml, c.quantity,
              p.slug, p.name, p.concentration, p.price, p.sizes_json, p.image_url, p.bottle_color
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`
    )
    .all(userId);

  return rows.map((r) => {
    const sizes = JSON.parse(r.sizes_json || '[]');
    const matched = sizes.find((s) => s.ml === r.size_ml);
    const unitPrice = matched ? matched.price : r.price;
    return {
      id: r.id,
      productId: r.product_id,
      slug: r.slug,
      name: r.name,
      concentration: r.concentration,
      sizeMl: r.size_ml,
      price: unitPrice,
      quantity: r.quantity,
      imageUrl: r.image_url,
      bottleColor: r.bottle_color
    };
  });
}

router.get('/', requireAuth, (req, res) => {
  res.json({ items: getUserCart(req.user.id) });
});

router.post('/', requireAuth, (req, res) => {
  const { productId, sizeMl = 50, quantity = 1 } = req.body;
  const qty = Math.max(1, Math.min(20, Number(quantity) || 1));
  const size = Number(sizeMl) || 50;

  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(Number(productId));
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const existing = db
    .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND size_ml = ?')
    .get(req.user.id, product.id, size);

  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(
      Math.min(20, existing.quantity + qty),
      existing.id
    );
  } else {
    db.prepare('INSERT INTO cart_items (user_id, product_id, size_ml, quantity) VALUES (?, ?, ?, ?)').run(
      req.user.id,
      product.id,
      size,
      qty
    );
  }
  res.json({ items: getUserCart(req.user.id) });
});

router.put('/:itemId', requireAuth, (req, res) => {
  const qty = Number(req.body.quantity);
  if (Number.isNaN(qty) || qty < 1) {
    db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(Number(req.params.itemId), req.user.id);
  } else {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?').run(
      Math.min(20, qty),
      Number(req.params.itemId),
      req.user.id
    );
  }
  res.json({ items: getUserCart(req.user.id) });
});

router.delete('/:itemId', requireAuth, (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(Number(req.params.itemId), req.user.id);
  res.json({ items: getUserCart(req.user.id) });
});

router.delete('/', requireAuth, (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
  res.json({ items: [] });
});

export default router;
