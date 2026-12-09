import express from 'express';
import { db } from '../db.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

function formatProduct(row) {
  return {
    ...row,
    sizes: JSON.parse(row.sizes_json || '[]'),
    gallery: JSON.parse(row.gallery_json || '[]'),
    is_featured: Boolean(row.is_featured),
    is_bestseller: Boolean(row.is_bestseller),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_gift_set: Boolean(row.is_gift_set)
  };
}

export const COLLECTIONS = [
  {
    slug: 'floral-romance',
    name: 'FLORAL ROMANCE',
    tagline: 'Soft, romantic and timeless.',
    description:
      'Velvety Damask roses, sweet vanilla infusions, and delicate musk compositions crafted for unforgettable romantic elegance.',
    image: '/images/collection-floral-romance.jpg',
    tone: '#3D0A1A'
  },
  {
    slug: 'blooming-elegance',
    name: 'BLOOMING ELEGANCE',
    tagline: 'Delicate flowers with sophisticated notes.',
    description:
      'Luminous pink peonies, spring cherry blossoms, and refined floral accords that celebrate effortless grace.',
    image: '/images/collection-blooming-elegance.jpg',
    tone: '#B88A90'
  },
  {
    slug: 'fresh-petals',
    name: 'FRESH PETALS',
    tagline: 'Fresh, vibrant and uplifting fragrances.',
    description:
      'Crisp highland lavender, sparkling bergamot, and sunlit morning botanicals designed to invigorate the senses.',
    image: '/images/collection-fresh-petals.jpg',
    tone: '#350B18'
  },
  {
    slug: 'exclusive-blossom',
    name: 'EXCLUSIVE BLOSSOM',
    tagline: 'Rare, luxurious and unforgettable.',
    description:
      'Our rarest haute-parfumerie creations uniting night-blooming jasmine, black orchid, Mysore sandalwood, and golden amber.',
    image: '/images/collection-exclusive-blossom.jpg',
    tone: '#B89B7A'
  }
];

router.get('/collections', (_req, res) => {
  const counts = db
    .prepare('SELECT collection_slug, COUNT(*) as count FROM products GROUP BY collection_slug')
    .all();
  const countMap = Object.fromEntries(counts.map((c) => [c.collection_slug, c.count]));
  const enriched = COLLECTIONS.map((c) => ({ ...c, productCount: countMap[c.slug] || 0 }));
  res.json({ collections: enriched });
});

router.get('/', (req, res) => {
  try {
    const {
      q = '',
      collection = '',
      featured = '',
      bestseller = '',
      newArrival = '',
      giftSet = '',
      gender = '',
      family = '',
      minPrice = '',
      maxPrice = '',
      sort = 'popular'
    } = req.query;

    const where = [];
    const params = [];

    if (q.trim()) {
      const term = `%${q.trim().toLowerCase()}%`;
      where.push(
        '(LOWER(name) LIKE ? OR LOWER(short_description) LIKE ? OR LOWER(description) LIKE ? OR LOWER(top_notes) LIKE ? OR LOWER(heart_notes) LIKE ? OR LOWER(base_notes) LIKE ? OR LOWER(collection_name) LIKE ?)'
      );
      params.push(term, term, term, term, term, term, term);
    }
    if (collection) {
      where.push('collection_slug = ?');
      params.push(collection);
    }
    if (featured === 'true') where.push('is_featured = 1');
    if (bestseller === 'true') where.push('is_bestseller = 1');
    if (newArrival === 'true') where.push('is_new_arrival = 1');
    if (giftSet === 'true') where.push('is_gift_set = 1');
    if (gender === 'men' || gender === 'women') {
      where.push("(gender = ? OR gender = 'unisex')");
      params.push(gender);
    }
    if (family) {
      where.push('LOWER(fragrance_family) LIKE ?');
      params.push(`%${family.toLowerCase()}%`);
    }
    if (minPrice && !Number.isNaN(Number(minPrice))) {
      where.push('price >= ?');
      params.push(Number(minPrice));
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      where.push('price <= ?');
      params.push(Number(maxPrice));
    }

    let orderBy = 'is_featured DESC, is_bestseller DESC, rating DESC, id ASC';
    if (sort === 'price_asc') orderBy = 'price ASC';
    else if (sort === 'price_desc') orderBy = 'price DESC';
    else if (sort === 'newest') orderBy = 'is_new_arrival DESC, id DESC';
    else if (sort === 'rating') orderBy = 'rating DESC, review_count DESC';

    const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${orderBy}`;
    const rows = db.prepare(sql).all(...params);
    res.json({ products: rows.map(formatProduct) });
  } catch (err) {
    console.error('Products fetch error:', err);
    res.status(500).json({ error: 'Unable to load fragrances.' });
  }
});

router.get('/:slug', (req, res) => {
  try {
    const product = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
    if (!product) return res.status(404).json({ error: 'Fragrance not found.' });

    const reviews = db
      .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC')
      .all(product.id);

    const related = db
      .prepare('SELECT * FROM products WHERE id != ? ORDER BY (collection_slug = ?) DESC, is_featured DESC LIMIT 4')
      .all(product.id, product.collection_slug);

    res.json({
      product: formatProduct(product),
      reviews: reviews.map((r) => ({ ...r, is_sample: Boolean(r.is_sample) })),
      related: related.map(formatProduct)
    });
  } catch (err) {
    console.error('Product detail error:', err);
    res.status(500).json({ error: 'Unable to load fragrance details.' });
  }
});

router.post('/:slug/reviews', optionalAuth, (req, res) => {
  try {
    const product = db.prepare('SELECT id FROM products WHERE slug = ?').get(req.params.slug);
    if (!product) return res.status(404).json({ error: 'Fragrance not found.' });

    const { authorName, rating, title = '', comment } = req.body;
    const name = req.user ? req.user.name : authorName?.trim();
    const numericRating = Number(rating);

    if (!name || !comment?.trim() || Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Please provide your name, a rating (1-5), and a review.' });
    }

    const info = db
      .prepare(
        'INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, is_sample) VALUES (?, ?, ?, ?, ?, ?, 0)'
      )
      .run(product.id, req.user?.id || null, name, numericRating, title.trim(), comment.trim());

    const stats = db
      .prepare('SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE product_id = ?')
      .get(product.id);

    db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(
      Math.round((stats.avg_rating || 5) * 10) / 10,
      stats.count,
      product.id
    );

    const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ review: { ...created, is_sample: false } });
  } catch (err) {
    console.error('Review submit error:', err);
    res.status(500).json({ error: 'Unable to submit review.' });
  }
});

export default router;
