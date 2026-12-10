import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = process.env.VERCEL ? '/tmp' : path.join(__dirname, '..', 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'aurepetalia.sqlite');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');
if (!process.env.VERCEL) {
  db.exec('PRAGMA journal_mode = WAL;');
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      phone TEXT DEFAULT '',
      address_json TEXT DEFAULT '{}',
      role TEXT NOT NULL DEFAULT 'customer',
      email_verified INTEGER NOT NULL DEFAULT 0,
      google_sub TEXT DEFAULT '',
      session_token_hash TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      concentration TEXT NOT NULL,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      collection_slug TEXT NOT NULL,
      collection_name TEXT NOT NULL,
      fragrance_family TEXT NOT NULL,
      top_notes TEXT NOT NULL,
      heart_notes TEXT NOT NULL,
      base_notes TEXT NOT NULL,
      bottle_color TEXT NOT NULL,
      price INTEGER NOT NULL,
      default_size_ml INTEGER NOT NULL DEFAULT 50,
      sizes_json TEXT NOT NULL,
      image_url TEXT NOT NULL,
      gallery_json TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 4.9,
      review_count INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_gift_set INTEGER NOT NULL DEFAULT 0,
      gender TEXT NOT NULL DEFAULT 'women',
      stock INTEGER NOT NULL DEFAULT 50,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      user_id INTEGER,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      title TEXT DEFAULT '',
      comment TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      size_ml INTEGER NOT NULL DEFAULT 50,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, product_id, size_ml),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_type TEXT NOT NULL CHECK(discount_type IN ('percent', 'fixed')),
      discount_value INTEGER NOT NULL,
      min_order INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address_json TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      shipping INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      coupon_code TEXT DEFAULT '',
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'PENDING',
      order_status TEXT NOT NULL DEFAULT 'CONFIRMED',
      razorpay_order_id TEXT DEFAULT '',
      razorpay_payment_id TEXT DEFAULT '',
      razorpay_signature TEXT DEFAULT '',
      gift_note TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      size_ml INTEGER NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS site_visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_id TEXT NOT NULL,
      path TEXT NOT NULL,
      referrer TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Ensure gender column exists on pre-existing databases
  try { db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'customer'"); } catch {}
  try { db.exec("ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0"); } catch {}
  try { db.exec("ALTER TABLE users ADD COLUMN google_sub TEXT DEFAULT ''"); } catch {}
  try { db.exec("ALTER TABLE users ADD COLUMN session_token_hash TEXT DEFAULT ''"); } catch {}
  try {
    db.exec("ALTER TABLE products ADD COLUMN gender TEXT NOT NULL DEFAULT 'women'");
  } catch {
    // column already exists
  }

  seedProducts();
  seedExpandedCatalog();
  seedCoupons();
}

function seedProducts() {
  const count = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
  if (count > 0) return;

  const products = [
    {
      slug: 'rose-eternelle',
      name: 'ROSE ÉTERNELLE',
      concentration: 'EXTRAIT DE PARFUM',
      short_description: 'Rose, Bulgarian rose, vanilla and musk.',
      description:
        'An opulent tribute to the queen of flowers. Rose Éternelle opens with dew-kissed Damask rose petals harvested at dawn, unfolding into a velvety heart of rare Bulgarian rose absolute. Warm Madagascar vanilla and sensual white musk linger on the skin for an unforgettable, timeless trail.',
      collection_slug: 'floral-romance',
      collection_name: 'Floral Romance',
      fragrance_family: 'Floral Oriental',
      top_notes: 'Damask Rose Petals, Pink Peppercorn, Dewy Lychee',
      heart_notes: 'Bulgarian Rose Absolute, Turkish Rose, Velvety Peony',
      base_notes: 'Madagascar Vanilla, Silky White Musk, Cashmere Wood',
      bottle_color: 'Deep Burgundy Glass',
      price: 2499,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1799 },
        { ml: 50, price: 2499 },
        { ml: 100, price: 4199 }
      ]),
      image_url: '/images/bottle-rose-eternelle.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-rose-eternelle.jpg',
        '/images/story-flatlay.jpg',
        '/images/collection-floral-romance.jpg'
      ]),
      rating: 4.9,
      review_count: 3,
      is_featured: 1,
      is_bestseller: 1,
      is_new_arrival: 0,
      is_gift_set: 0
    },
    {
      slug: 'peony-blush',
      name: 'PEONY BLUSH',
      concentration: 'EAU DE PARFUM',
      short_description: 'Pink peony, jasmine and soft amber.',
      description:
        'Delicate, luminous, and effortlessly graceful. Peony Blush captures the first sunlight touching a garden of blooming pink peonies. Infused with star jasmine and grounded in a sheer veil of soft golden amber, it evokes quiet romance and modern femininity.',
      collection_slug: 'blooming-elegance',
      collection_name: 'Blooming Elegance',
      fragrance_family: 'Soft Floral',
      top_notes: 'Pink Peony, Mandarin Blossom, Crisp Pear',
      heart_notes: 'Royal Jasmine, Rosewater, Sweet Magnolia',
      base_notes: 'Soft Golden Amber, White Suede, Sheer Musk',
      bottle_color: 'Blush Pink Glass',
      price: 2299,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1649 },
        { ml: 50, price: 2299 },
        { ml: 100, price: 3899 }
      ]),
      image_url: '/images/bottle-peony-blush.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-peony-blush.jpg',
        '/images/collection-blooming-elegance.jpg',
        '/images/hero-banner.jpg'
      ]),
      rating: 4.8,
      review_count: 2,
      is_featured: 1,
      is_bestseller: 1,
      is_new_arrival: 0,
      is_gift_set: 0
    },
    {
      slug: 'jasmine-aurelle',
      name: 'JASMINE AURELLE',
      concentration: 'EAU DE PARFUM',
      short_description: 'Jasmine, white flowers and sandalwood.',
      description:
        'Radiant and serene, Jasmine Aurelle celebrates night-blooming Sambac jasmine intertwined with luminous white blossoms. Creamy Mysore sandalwood gives this creation a warm, golden sophistication that transitions seamlessly from sun-drenched mornings to candlelit evenings.',
      collection_slug: 'exclusive-blossom',
      collection_name: 'Exclusive Blossom',
      fragrance_family: 'White Floral Woody',
      top_notes: 'Neroli Blossom, White Bergamot, Dewy Freesia',
      heart_notes: 'Sambac Jasmine, Tuberose, Orange Blossom',
      base_notes: 'Mysore Sandalwood, Warm Cedar, Ambergris Accord',
      bottle_color: 'Champagne Ivory Glass',
      price: 2699,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1949 },
        { ml: 50, price: 2699 },
        { ml: 100, price: 4499 }
      ]),
      image_url: '/images/bottle-jasmine-aurelle.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-jasmine-aurelle.jpg',
        '/images/collection-exclusive-blossom.jpg',
        '/images/hero-banner.jpg'
      ]),
      rating: 4.9,
      review_count: 2,
      is_featured: 1,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0
    },
    {
      slug: 'lavender-mist',
      name: 'LAVENDER MIST',
      concentration: 'EAU DE PARFUM',
      short_description: 'Lavender, bergamot and vanilla.',
      description:
        'A serene breeze across sun-warmed botanical fields. Lavender Mist pairs aromatic French highland lavender with sparkling Calabrian bergamot, softening into a comforting embrace of whipped vanilla bean and pale woods.',
      collection_slug: 'fresh-petals',
      collection_name: 'Fresh Petals',
      fragrance_family: 'Aromatic Floral',
      top_notes: 'Calabrian Bergamot, Crushed Violet Leaf, Lemon Verbena',
      heart_notes: 'Highland Lavender, White Iris, Chamomile Flower',
      base_notes: 'Tahitian Vanilla, Tonka Bean, Soft Musk',
      bottle_color: 'Lavender Transparent Glass',
      price: 2199,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1599 },
        { ml: 50, price: 2199 },
        { ml: 100, price: 3699 }
      ]),
      image_url: '/images/bottle-lavender-mist.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-lavender-mist.jpg',
        '/images/collection-fresh-petals.jpg',
        '/images/story-flatlay.jpg'
      ]),
      rating: 4.8,
      review_count: 2,
      is_featured: 1,
      is_bestseller: 0,
      is_new_arrival: 1,
      is_gift_set: 0
    },
    {
      slug: 'orchid-noir',
      name: 'ORCHID NOIR',
      concentration: 'EXTRAIT DE PARFUM',
      short_description: 'Black orchid, amber and warm woods.',
      description:
        'Mysterious, magnetic, and deeply intoxicating. Orchid Noir blends rare black orchid with spiced plum and luminous saffron, resting on a rich tapestry of molten amber, dark patchouli, and aged warm woods.',
      collection_slug: 'exclusive-blossom',
      collection_name: 'Exclusive Blossom',
      fragrance_family: 'Woody Amber Floral',
      top_notes: 'Black Truffle Accord, Spiced Plum, Golden Saffron',
      heart_notes: 'Rare Black Orchid, Velvet Rose, Ylang-Ylang',
      base_notes: 'Molten Amber, Oud Wood, Smoked Vanilla, Patchouli',
      bottle_color: 'Golden Amber Glass',
      price: 2899,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 2099 },
        { ml: 50, price: 2899 },
        { ml: 100, price: 4799 }
      ]),
      image_url: '/images/bottle-orchid-noir.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-orchid-noir.jpg',
        '/images/collection-exclusive-blossom.jpg',
        '/images/story-flatlay.jpg'
      ]),
      rating: 5.0,
      review_count: 2,
      is_featured: 1,
      is_bestseller: 1,
      is_new_arrival: 0,
      is_gift_set: 0
    },
    {
      slug: 'sakura-velours',
      name: 'SAKURA VELOURS',
      concentration: 'EAU DE PARFUM',
      short_description: 'Cherry blossom, white peach and soft rosewood.',
      description:
        'Inspired by fleeting spring cherry blossoms drifting in warm afternoon light. Sakura Velours marries airy Japanese sakura petals with juicy white peach and whisper-soft rosewood for an ethereal signature.',
      collection_slug: 'blooming-elegance',
      collection_name: 'Blooming Elegance',
      fragrance_family: 'Fruity Floral',
      top_notes: 'Japanese Cherry Blossom, White Peach, Pink Grapefruit',
      heart_notes: 'Sakura Petals, Lily of the Valley, Rose Centifolia',
      base_notes: 'Soft Rosewood, Almond Milk, Cotton Musk',
      bottle_color: 'Blush Rose Glass',
      price: 2399,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1699 },
        { ml: 50, price: 2399 },
        { ml: 100, price: 3999 }
      ]),
      image_url: '/images/bottle-peony-blush.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-peony-blush.jpg',
        '/images/collection-blooming-elegance.jpg'
      ]),
      rating: 4.9,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 0,
      is_new_arrival: 1,
      is_gift_set: 0
    },
    {
      slug: 'petal-rose',
      name: 'PÉTAL ROSÉ',
      concentration: 'EAU DE PARFUM',
      short_description: 'Dewy petals, neroli, white tea and cedar.',
      description:
        'Crisp, sunlit, and rejuvenating. Pétal Rosé captures morning dew on freshly cut botanical stems, brightened with sparkling neroli and delicate white tea leaves over clean blonde cedar.',
      collection_slug: 'fresh-petals',
      collection_name: 'Fresh Petals',
      fragrance_family: 'Fresh Floral',
      top_notes: 'Italian Neroli, Green Mandarin, Morning Dew',
      heart_notes: 'White Tea, Wild Rosebud, Lily Petals',
      base_notes: 'Blonde Cedarwood, Ambrette Seed, Clean Musk',
      bottle_color: 'Champagne Ivory Glass',
      price: 2249,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1599 },
        { ml: 50, price: 2249 },
        { ml: 100, price: 3799 }
      ]),
      image_url: '/images/bottle-jasmine-aurelle.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-jasmine-aurelle.jpg',
        '/images/collection-fresh-petals.jpg'
      ]),
      rating: 4.8,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 0,
      is_new_arrival: 1,
      is_gift_set: 0
    },
    {
      slug: 'la-fleur-discovery-coffret',
      name: 'LA FLEUR DISCOVERY COFFRET',
      concentration: 'GIFT SET · 5 × 10ML',
      short_description: 'Five signature botanical fragrances in a keepsake burgundy box.',
      description:
        'Experience the complete world of Aurepetalia Parfums. Presented in our gold-embossed deep burgundy velvet keepsake coffret, this curated gift set includes 10ml travel flacons of Rose Éternelle, Peony Blush, Jasmine Aurelle, Lavender Mist, and Orchid Noir.',
      collection_slug: 'floral-romance',
      collection_name: 'Floral Romance',
      fragrance_family: 'Curated Floral Wardrobe',
      top_notes: 'Rose, Peony, Jasmine, Lavender & Black Orchid',
      heart_notes: 'All Five Signature Aurepetalia Botanicals',
      base_notes: 'Vanilla, Sandalwood, Golden Amber & Warm Woods',
      bottle_color: 'Burgundy & Gold Coffret',
      price: 3499,
      default_size_ml: 50,
      sizes_json: JSON.stringify([{ ml: 50, price: 3499 }]),
      image_url: '/images/bottle-rose-eternelle.jpg',
      gallery_json: JSON.stringify([
        '/images/bottle-rose-eternelle.jpg',
        '/images/story-flatlay.jpg',
        '/images/hero-banner.jpg'
      ]),
      rating: 5.0,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 1
    }
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, name, concentration, short_description, description,
      collection_slug, collection_name, fragrance_family,
      top_notes, heart_notes, base_notes, bottle_color,
      price, default_size_ml, sizes_json, image_url, gallery_json,
      rating, review_count, is_featured, is_bestseller, is_new_arrival, is_gift_set
    ) VALUES (
      @slug, @name, @concentration, @short_description, @description,
      @collection_slug, @collection_name, @fragrance_family,
      @top_notes, @heart_notes, @base_notes, @bottle_color,
      @price, @default_size_ml, @sizes_json, @image_url, @gallery_json,
      @rating, @review_count, @is_featured, @is_bestseller, @is_new_arrival, @is_gift_set
    )
  `);

  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, author_name, rating, title, comment, is_sample)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

  for (const p of products) {
    const info = insertProduct.run(p);
    const pid = Number(info.lastInsertRowid);
    if (p.slug === 'rose-eternelle') {
      insertReview.run(pid, 'Ananya S.', 5, 'Timeless velvety rose', 'The Bulgarian rose and warm vanilla dry-down feels like couture in a bottle. Lasts easily 10 hours on my silk scarf.');
      insertReview.run(pid, 'Meera K.', 5, 'Pure luxury packaging', 'From the heavy deep burgundy glass to the complimentary sample, every detail feels extraordinary.');
      insertReview.run(pid, 'Rhea D.', 5, 'My signature evening scent', 'Sophisticated and romantic without ever being overpowering. I receive compliments every single time.');
    } else if (p.slug === 'peony-blush') {
      insertReview.run(pid, 'Kavya M.', 5, 'Soft, radiant & feminine', 'Like stepping into a sunlit flower atelier. Peony and jasmine blend so smoothly.');
      insertReview.run(pid, 'Ishita R.', 5, 'Effortless daytime elegance', 'Light yet long-lasting. The blush glass bottle looks stunning on my vanity.');
    } else if (p.slug === 'jasmine-aurelle') {
      insertReview.run(pid, 'Diya V.', 5, 'Luminous jasmine & sandalwood', 'The Mysore sandalwood base gives the white florals an unforgettable creamy warmth.');
      insertReview.run(pid, 'Naina P.', 5, 'Truly exquisite', 'Feels like an international haute parfumerie creation. Worth every rupee.');
    } else if (p.slug === 'lavender-mist') {
      insertReview.run(pid, 'Tara B.', 5, 'Calming yet refined', 'Not a sharp lavender at all—the bergamot and vanilla make it silky and serene.');
      insertReview.run(pid, 'Aarohi N.', 5, 'Fresh all day', 'My favorite everyday fragrance for warm afternoons.');
    } else if (p.slug === 'orchid-noir') {
      insertReview.run(pid, 'Sanya G.', 5, 'Hypnotic & opulent', 'Black orchid and molten amber create such a captivating evening aura.');
      insertReview.run(pid, 'Zoya A.', 5, 'Showstopper fragrance', 'Deep, warm, and luxurious. The golden amber bottle is a work of art.');
    } else {
      insertReview.run(pid, 'Priya M.', 5, 'Beautifully crafted', 'Delicate botanical notes with remarkable longevity and luxury presentation.');
    }
  }
}

function seedExpandedCatalog() {
  // Tag existing products with accurate gender categories
  db.prepare("UPDATE products SET gender = 'men' WHERE slug IN ('orchid-noir', 'lavender-mist')").run();
  db.prepare("UPDATE products SET gender = 'unisex' WHERE slug = 'la-fleur-discovery-coffret'").run();

  const extras = [
    {
      slug: 'velvet-magnolia',
      name: 'VELVET MAGNOLIA',
      concentration: 'EAU DE PARFUM',
      short_description: 'White magnolia, honeyed pear and cashmere vanilla.',
      description:
        'A luminous, creamy white floral crafted for modern elegance. Velvet Magnolia opens with sun-ripened pear and bergamot zest, blossoming into velvety magnolia petals wrapped in warm cashmere vanilla.',
      collection_slug: 'blooming-elegance',
      collection_name: 'Blooming Elegance',
      fragrance_family: 'Creamy White Floral',
      top_notes: 'Honeyed Pear, White Bergamot, Dewy Freesia',
      heart_notes: 'White Magnolia, Gardenia, Rosewater',
      base_notes: 'Cashmere Vanilla, Blonde Woods, Soft Musk',
      bottle_color: 'Pearl Rose Glass',
      price: 2599,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1849 },
        { ml: 50, price: 2599 },
        { ml: 100, price: 4299 }
      ]),
      image_url: '/images/bottle-velvet-magnolia.jpg',
      gallery_json: JSON.stringify(['/images/bottle-velvet-magnolia.jpg', '/images/collection-blooming-elegance.jpg']),
      rating: 4.9,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'women'
    },
    {
      slug: 'oud-botanique',
      name: 'OUD BOTANIQUE',
      concentration: 'EXTRAIT DE PARFUM',
      short_description: 'Smoked agarwood, dark rose, saffron and supple leather.',
      description:
        'Commanding, regal, and deeply sensual. Oud Botanique pairs rare smoked agarwood with crimson Damask rose and golden Kashmir saffron, settling into supple Italian leather and warm cedar.',
      collection_slug: 'exclusive-blossom',
      collection_name: 'Exclusive Blossom',
      fragrance_family: 'Woody Oud Floral',
      top_notes: 'Kashmir Saffron, Black Cardamom, Bergamot',
      heart_notes: 'Dark Damask Rose, Smoked Oud, Incense',
      base_notes: 'Supple Leather, Aged Cedarwood, Dark Amber',
      bottle_color: 'Smoked Espresso Glass',
      price: 3199,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 2299 },
        { ml: 50, price: 3199 },
        { ml: 100, price: 5299 }
      ]),
      image_url: '/images/bottle-oud-botanique.jpg',
      gallery_json: JSON.stringify(['/images/bottle-oud-botanique.jpg', '/images/story-flatlay.jpg']),
      rating: 5.0,
      review_count: 2,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'men'
    },
    {
      slug: 'cedar-nocturne',
      name: 'CEDAR NOCTURNE',
      concentration: 'EAU DE PARFUM',
      short_description: 'Atlas cedarwood, crushed cardamom, vetiver and musk.',
      description:
        'Refined evening sophistication in a bottle. Cedar Nocturne balances crisp spiced cardamom and juniper berry with smoky Atlas cedarwood, earthy vetiver, and clean masculine musk.',
      collection_slug: 'exclusive-blossom',
      collection_name: 'Exclusive Blossom',
      fragrance_family: 'Woody Aromatic',
      top_notes: 'Crushed Cardamom, Juniper Berry, Grapefruit Peel',
      heart_notes: 'Atlas Cedarwood, Clary Sage, Violet Leaf',
      base_notes: 'Haitian Vetiver, Smoked Guaiac, Warm Musk',
      bottle_color: 'Charcoal Slate Glass',
      price: 2799,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1999 },
        { ml: 50, price: 2799 },
        { ml: 100, price: 4599 }
      ]),
      image_url: '/images/bottle-cedar-nocturne.jpg',
      gallery_json: JSON.stringify(['/images/bottle-cedar-nocturne.jpg', '/images/collection-fresh-petals.jpg']),
      rating: 4.9,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'men'
    },
    {
      slug: 'amber-royale',
      name: 'AMBER ROYALE',
      concentration: 'EXTRAIT DE PARFUM',
      short_description: 'Golden amber resin, roasted tonka, bergamot and sandalwood.',
      description:
        'Warm, magnetic, and effortlessly aristocratic. Amber Royale glows with resinous golden amber and roasted tonka bean, lifted by sparkling bergamot and anchored in rich Mysore sandalwood.',
      collection_slug: 'floral-romance',
      collection_name: 'Floral Romance',
      fragrance_family: 'Amber Woody',
      top_notes: 'Sicilian Bergamot, Cinnamon Bark, Nutmeg',
      heart_notes: 'Golden Amber Resin, Labdanum, Geranium',
      base_notes: 'Roasted Tonka Bean, Mysore Sandalwood, Vanilla',
      bottle_color: 'Golden Amber Glass',
      price: 2999,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 2149 },
        { ml: 50, price: 2999 },
        { ml: 100, price: 4899 }
      ]),
      image_url: '/images/bottle-orchid-noir.jpg',
      gallery_json: JSON.stringify(['/images/bottle-orchid-noir.jpg', '/images/collection-exclusive-blossom.jpg']),
      rating: 4.9,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 0,
      is_gift_set: 0,
      gender: 'men'
    },
    {
      slug: 'vetiver-soleil',
      name: 'VETIVER SOLEIL',
      concentration: 'EAU DE PARFUM',
      short_description: 'Haitian vetiver, neroli blossom, cypress and oakmoss.',
      description:
        'Crisp, sunlit, and invigorating. Vetiver Soleil evokes a Mediterranean morning with sparkling neroli blossom and Italian lemon, evolving into noble cypress, oakmoss, and clean vetiver root.',
      collection_slug: 'fresh-petals',
      collection_name: 'Fresh Petals',
      fragrance_family: 'Fresh Woody Citrus',
      top_notes: 'Italian Lemon, Neroli Blossom, Green Mandarin',
      heart_notes: 'Mediterranean Cypress, Rosemary, White Pepper',
      base_notes: 'Haitian Vetiver, Oakmoss, Clean Cedar',
      bottle_color: 'Emerald Champagne Glass',
      price: 2549,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1849 },
        { ml: 50, price: 2549 },
        { ml: 100, price: 4199 }
      ]),
      image_url: '/images/bottle-vetiver-soleil.jpg',
      gallery_json: JSON.stringify(['/images/bottle-vetiver-soleil.jpg', '/images/collection-fresh-petals.jpg']),
      rating: 4.8,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 0,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'men'
    },
    {
      slug: 'vanilla-berry-creme',
      name: 'VANILLA BERRY CRÈME',
      concentration: 'EAU DE PARFUM',
      short_description: 'Wild strawberry, spun sugar, Madagascar vanilla and pink musk.',
      description:
        'Dreamy, sweet, and utterly addictive. Vanilla Berry Crème blends juicy wild strawberries and delicate pink peony with whipped Madagascar vanilla bean and silky cotton musk—crafted for girls who adore a warm, compliment-getting sweet signature.',
      collection_slug: 'floral-romance',
      collection_name: 'Floral Romance',
      fragrance_family: 'Sweet Gourmand Floral',
      top_notes: 'Wild Strawberry, Pink Raspberry, Mandarin',
      heart_notes: 'Spun Sugar, Pink Peony, Jasmine Blossom',
      base_notes: 'Madagascar Vanilla, Cashmere Musk, Soft Amber',
      bottle_color: 'Berry Blush Glass',
      price: 2299,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1649 },
        { ml: 50, price: 2299 },
        { ml: 100, price: 3899 }
      ]),
      image_url: '/images/bottle-vanilla-berry.jpg',
      gallery_json: JSON.stringify(['/images/bottle-vanilla-berry.jpg', '/images/collection-blooming-elegance.jpg']),
      rating: 5.0,
      review_count: 2,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'women'
    },
    {
      slug: 'blush-peach-nectar',
      name: 'BLUSH PEACH NECTAR',
      concentration: 'EAU DE PARFUM',
      short_description: 'White peach, rose petals, honeyed blossom and soft musk.',
      description:
        'Radiant, playful, and sun-kissed. Blush Peach Nectar opens with lush orchard white peach and sparkling lychee, melting into delicate pink rose petals and sheer golden amber for effortless all-day freshness.',
      collection_slug: 'blooming-elegance',
      collection_name: 'Blooming Elegance',
      fragrance_family: 'Fruity Floral',
      top_notes: 'White Peach, Dewy Lychee, Pink Grapefruit',
      heart_notes: 'Pink Rose Petals, Magnolia, Orange Blossom',
      base_notes: 'Honeyed Amber, White Musk, Blonde Cedar',
      bottle_color: 'Peach Rose Glass',
      price: 2349,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1699 },
        { ml: 50, price: 2349 },
        { ml: 100, price: 3949 }
      ]),
      image_url: '/images/bottle-blush-peach.jpg',
      gallery_json: JSON.stringify(['/images/bottle-blush-peach.jpg', '/images/collection-blooming-elegance.jpg']),
      rating: 4.9,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'women'
    },
    {
      slug: 'midnight-rose-velvet',
      name: 'MIDNIGHT ROSE VELVET',
      concentration: 'EXTRAIT DE PARFUM',
      short_description: 'Crimson rose, raspberry, praline and warm vanilla.',
      description:
        'Enchanting and unforgettable after dusk. Midnight Rose Velvet drapes velvety crimson rose in dark raspberry nectar, toasted praline, and warm sensual vanilla—the ultimate feminine date-night fragrance.',
      collection_slug: 'floral-romance',
      collection_name: 'Floral Romance',
      fragrance_family: 'Sweet Floral Oriental',
      top_notes: 'Dark Raspberry, Blackcurrant, Pink Pepper',
      heart_notes: 'Velvet Crimson Rose, Jasmine Sambac, Orchid',
      base_notes: 'Toasted Praline, Bourbon Vanilla, Cashmere Wood',
      bottle_color: 'Deep Ruby Glass',
      price: 2799,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1999 },
        { ml: 50, price: 2799 },
        { ml: 100, price: 4599 }
      ]),
      image_url: '/images/bottle-midnight-rose.jpg',
      gallery_json: JSON.stringify(['/images/bottle-midnight-rose.jpg', '/images/collection-floral-romance.jpg']),
      rating: 5.0,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'women'
    },
    {
      slug: 'aqua-bergamot-sport',
      name: 'AQUA BERGAMOT SPORT',
      concentration: 'EAU DE PARFUM',
      short_description: 'Sea salt, Calabrian bergamot, crushed mint and white cedar.',
      description:
        'Clean, energizing, and razor-sharp for daily wear, office hours, and active days. Aqua Bergamot Sport bursts with icy bergamot, Mediterranean sea breeze, and crisp mint over smooth white cedarwood.',
      collection_slug: 'fresh-petals',
      collection_name: 'Fresh Petals',
      fragrance_family: 'Fresh Aquatic Citrus',
      top_notes: 'Calabrian Bergamot, Sea Salt Accord, Crushed Mint',
      heart_notes: 'Blue Lavender, Rosemary, Crisp Geranium',
      base_notes: 'White Cedarwood, Ambroxan, Clean Musk',
      bottle_color: 'Ice Slate Glass',
      price: 2199,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 1599 },
        { ml: 50, price: 2199 },
        { ml: 100, price: 3699 }
      ]),
      image_url: '/images/bottle-aqua-bergamot.jpg',
      gallery_json: JSON.stringify(['/images/bottle-aqua-bergamot.jpg', '/images/collection-fresh-petals.jpg']),
      rating: 4.9,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'men'
    },
    {
      slug: 'noir-leather-intense',
      name: 'NOIR LEATHER INTENSE',
      concentration: 'EXTRAIT DE PARFUM',
      short_description: 'Black pepper, smoked leather, dark amber and patchouli.',
      description:
        'Bold, magnetic, and built to command the room. Noir Leather Intense combines cracked black pepper and juniper with rich smoked leather, dark patchouli, and golden amber for powerful evening presence.',
      collection_slug: 'exclusive-blossom',
      collection_name: 'Exclusive Blossom',
      fragrance_family: 'Leather Woody',
      top_notes: 'Cracked Black Pepper, Juniper Berry, Cardamom',
      heart_notes: 'Smoked Birch Leather, Orris Root, Incense',
      base_notes: 'Dark Amber, Aged Patchouli, Vetiver',
      bottle_color: 'Obsidian Smoked Glass',
      price: 3299,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 2399 },
        { ml: 50, price: 3299 },
        { ml: 100, price: 5499 }
      ]),
      image_url: '/images/bottle-noir-leather.jpg',
      gallery_json: JSON.stringify(['/images/bottle-noir-leather.jpg', '/images/collection-exclusive-blossom.jpg']),
      rating: 5.0,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'men'
    },
    {
      slug: 'spiced-tobacco-vanille',
      name: 'SPICED TOBACCO VANILLE',
      concentration: 'EXTRAIT DE PARFUM',
      short_description: 'Warm tobacco leaf, spiced cinnamon, cacao and vanilla bean.',
      description:
        'Opulent, smooth, and tailored for black-tie evenings and cool nights. Spiced Tobacco Vanille layers aromatic cured tobacco leaf and Ceylon cinnamon over velvety dark cacao and roasted vanilla bean.',
      collection_slug: 'exclusive-blossom',
      collection_name: 'Exclusive Blossom',
      fragrance_family: 'Warm Spicy Amber',
      top_notes: 'Ceylon Cinnamon, Ginger Root, Clove Bud',
      heart_notes: 'Cured Tobacco Leaf, Dark Cacao, Tonka Bean',
      base_notes: 'Roasted Vanilla Bean, Dried Fruits, Warm Woods',
      bottle_color: 'Bronze Amber Glass',
      price: 3099,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 2249 },
        { ml: 50, price: 3099 },
        { ml: 100, price: 5099 }
      ]),
      image_url: '/images/bottle-tobacco-vanille.jpg',
      gallery_json: JSON.stringify(['/images/bottle-tobacco-vanille.jpg', '/images/story-flatlay.jpg']),
      rating: 4.9,
      review_count: 1,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'men'
    },
    {
      slug: 'glacier-blanc',
      name: 'GLACIER BLANC',
      concentration: 'WINTER EDITION · UNISEX EXTRAIT',
      short_description: 'Glacial ice accord, white iris, snow-dusted cedar and frosted musk.',
      description:
        'Our limited Winter Edition Unisex masterpiece. Inspired by crisp high-altitude snow peaks at dawn, Glacier Blanc opens with sparkling frozen bergamot and glacial alpine air, unfolding into powdery white iris and silver pine over creamy cashmere cedar and frosted white musk.',
      collection_slug: 'exclusive-blossom',
      collection_name: 'Exclusive Blossom',
      fragrance_family: 'Fresh Woody Musk (Unisex)',
      top_notes: 'Glacial Ice Accord, Frozen Bergamot, Silver Pine Needle',
      heart_notes: 'White Iris, Alpine Snowflower, Crisp Cardamom',
      base_notes: 'Frosted White Musk, Cashmere Cedar, Crisp Ambergris',
      bottle_color: 'Frosted Glacier White Glass',
      price: 3499,
      default_size_ml: 50,
      sizes_json: JSON.stringify([
        { ml: 30, price: 2499 },
        { ml: 50, price: 3499 },
        { ml: 100, price: 5699 }
      ]),
      image_url: '/images/bottle-glacier-blanc.jpg',
      gallery_json: JSON.stringify(['/images/bottle-glacier-blanc.jpg', '/images/hero-banner.jpg']),
      rating: 5.0,
      review_count: 2,
      is_featured: 0,
      is_bestseller: 1,
      is_new_arrival: 1,
      is_gift_set: 0,
      gender: 'unisex'
    }
  ];

  const insertExtra = db.prepare(`
    INSERT OR IGNORE INTO products (
      slug, name, concentration, short_description, description,
      collection_slug, collection_name, fragrance_family,
      top_notes, heart_notes, base_notes, bottle_color,
      price, default_size_ml, sizes_json, image_url, gallery_json,
      rating, review_count, is_featured, is_bestseller, is_new_arrival, is_gift_set, gender
    ) VALUES (
      @slug, @name, @concentration, @short_description, @description,
      @collection_slug, @collection_name, @fragrance_family,
      @top_notes, @heart_notes, @base_notes, @bottle_color,
      @price, @default_size_ml, @sizes_json, @image_url, @gallery_json,
      @rating, @review_count, @is_featured, @is_bestseller, @is_new_arrival, @is_gift_set, @gender
    )
  `);

  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, author_name, rating, title, comment, is_sample)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

  for (const p of extras) {
    const res = insertExtra.run(p);
    if (res.changes > 0) {
      const pid = Number(res.lastInsertRowid);
      insertReview.run(
        pid,
        p.gender === 'men' ? 'Arjun M.' : 'Neha S.',
        5,
        'Extraordinary depth & longevity',
        'A truly refined fragrance with remarkable projection and luxury presentation.'
      );
    }
  }
}

function seedCoupons() {
  const insertCoupon = db.prepare(`
    INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order, description, active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);
  insertCoupon.run('FIRST20', 'percent', 20, 999, '20% off your first luxury order');
  insertCoupon.run('AURE10', 'percent', 10, 0, '10% off any Aurepetalia creation');
  insertCoupon.run('BLOOM500', 'fixed', 500, 3999, '₹500 off orders above ₹3,999');
}
