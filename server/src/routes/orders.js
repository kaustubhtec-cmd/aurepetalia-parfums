import express from 'express';
import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { db } from '../db.js';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/auth.js';
import { sendOrderNotificationEmail } from '../utils/mailer.js';

const router = express.Router();

const FREE_SHIPPING_THRESHOLD = 2999;
const SHIPPING_FEE = 149;

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return {
    keyId,
    keySecret,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret })
  };
}

function generateOrderNumber() {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `AURE-${new Date().getFullYear()}-${rand}`;
}

function resolveLineItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }
  const resolved = [];
  for (const item of items) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(item.productId));
    if (!product) throw new Error('One or more items are no longer available.');
    const sizes = JSON.parse(product.sizes_json || '[]');
    const sizeMl = Number(item.sizeMl) || product.default_size_ml;
    const matched = sizes.find((s) => s.ml === sizeMl);
    const unitPrice = matched ? matched.price : product.price;
    const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    resolved.push({
      productId: product.id,
      productName: product.name,
      sizeMl,
      price: unitPrice,
      quantity,
      imageUrl: product.image_url
    });
  }
  return resolved;
}

function computeTotals(resolvedItems, couponCode = '') {
  const subtotal = resolvedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  let discount = 0;
  let appliedCoupon = null;

  if (couponCode?.trim()) {
    const code = couponCode.trim().toUpperCase();
    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(code);
    if (coupon && subtotal >= coupon.min_order) {
      if (coupon.discount_type === 'percent') {
        discount = Math.round((subtotal * coupon.discount_value) / 100);
      } else {
        discount = Math.min(subtotal, coupon.discount_value);
      }
      appliedCoupon = coupon;
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0 ? 0 : SHIPPING_FEE;
  const total = afterDiscount + shipping;
  return { subtotal, discount, shipping, total, appliedCoupon };
}

router.get('/payment-config', (_req, res) => {
  const rzp = getRazorpayClient();
  res.json({
    razorpayConfigured: Boolean(rzp),
    razorpayKeyId: rzp ? rzp.keyId : null,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    shippingFee: SHIPPING_FEE
  });
});

router.post('/validate-coupon', (req, res) => {
  const { code = '', subtotal = 0 } = req.body;
  const clean = code.trim().toUpperCase();
  if (!clean) return res.status(400).json({ error: 'Please enter a coupon code.' });

  const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(clean);
  if (!coupon) return res.status(404).json({ error: 'Invalid or expired coupon code.' });
  if (Number(subtotal) < coupon.min_order) {
    return res
      .status(400)
      .json({ error: `Minimum order of ₹${coupon.min_order.toLocaleString('en-IN')} required for ${coupon.code}.` });
  }
  const discount =
    coupon.discount_type === 'percent'
      ? Math.round((Number(subtotal) * coupon.discount_value) / 100)
      : Math.min(Number(subtotal), coupon.discount_value);

  res.json({
    valid: true,
    code: coupon.code,
    description: coupon.description,
    discount
  });
});

// Create order via Cash on Delivery (real order persisted in SQLite, no simulated online payment)
router.post('/cod', optionalAuth, async (req, res) => {
  try {
    const { items, shippingAddress, customerName, customerEmail, customerPhone, couponCode = '', giftNote = '' } =
      req.body;

    if (!customerName?.trim() || !customerEmail?.trim() || !customerPhone?.trim() || !shippingAddress?.line1?.trim()) {
      return res.status(400).json({ error: 'Please complete all required shipping details.' });
    }

    const resolvedItems = resolveLineItems(items);
    const { subtotal, discount, shipping, total, appliedCoupon } = computeTotals(resolvedItems, couponCode);
    const orderNumber = generateOrderNumber();

    const info = db
      .prepare(
        `INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_address_json, subtotal, discount, shipping, total, coupon_code,
          payment_method, payment_status, order_status, gift_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COD', 'PENDING_ON_DELIVERY', 'CONFIRMED', ?)`
      )
      .run(
        orderNumber,
        req.user?.id || null,
        customerName.trim(),
        customerEmail.trim().toLowerCase(),
        customerPhone.trim(),
        JSON.stringify(shippingAddress),
        subtotal,
        discount,
        shipping,
        total,
        appliedCoupon ? appliedCoupon.code : '',
        giftNote.trim()
      );

    const orderId = Number(info.lastInsertRowid);
    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, product_name, size_ml, price, quantity, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const item of resolvedItems) {
      insertItem.run(orderId, item.productId, item.productName, item.sizeMl, item.price, item.quantity, item.imageUrl);
    }

    if (req.user) {
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
    }

    const emailStatus = await sendOrderNotificationEmail({
      orderNumber,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      customerPhone: customerPhone.trim(),
      shippingAddress,
      subtotal,
      discount,
      shipping,
      total,
      couponCode: appliedCoupon ? appliedCoupon.code : '',
      paymentMethod: 'COD',
      paymentStatus: 'PENDING_ON_DELIVERY',
      giftNote: giftNote.trim(),
      items: resolvedItems
    });

    res.status(201).json({
      order: {
        id: orderId,
        orderNumber,
        subtotal,
        discount,
        shipping,
        total,
        paymentMethod: 'COD',
        paymentStatus: 'PENDING_ON_DELIVERY',
        orderStatus: 'CONFIRMED',
        items: resolvedItems,
        emailNotified: emailStatus.sent
      }
    });
  } catch (err) {
    console.error('COD order error:', err);
    res.status(400).json({ error: err.message || 'Unable to place order.' });
  }
});

// Create Razorpay order (requires live/test Razorpay credentials in server/.env)
router.post('/razorpay/create-order', optionalAuth, async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        error:
          'Razorpay online payments require RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET configured in server/.env. You may select Cash on Delivery to place your order now.'
      });
    }

    const { items, shippingAddress, customerName, customerEmail, customerPhone, couponCode = '', giftNote = '' } =
      req.body;
    if (!customerName?.trim() || !customerEmail?.trim() || !customerPhone?.trim() || !shippingAddress?.line1?.trim()) {
      return res.status(400).json({ error: 'Please complete all required shipping details.' });
    }

    const resolvedItems = resolveLineItems(items);
    const { subtotal, discount, shipping, total, appliedCoupon } = computeTotals(resolvedItems, couponCode);
    const orderNumber = generateOrderNumber();

    const rzpOrder = await rzp.client.orders.create({
      amount: total * 100, // in paise
      currency: 'INR',
      receipt: orderNumber
    });

    const info = db
      .prepare(
        `INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_address_json, subtotal, discount, shipping, total, coupon_code,
          payment_method, payment_status, order_status, razorpay_order_id, gift_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RAZORPAY', 'AWAITING_PAYMENT', 'PENDING_PAYMENT', ?, ?)`
      )
      .run(
        orderNumber,
        req.user?.id || null,
        customerName.trim(),
        customerEmail.trim().toLowerCase(),
        customerPhone.trim(),
        JSON.stringify(shippingAddress),
        subtotal,
        discount,
        shipping,
        total,
        appliedCoupon ? appliedCoupon.code : '',
        rzpOrder.id,
        giftNote.trim()
      );

    const orderId = Number(info.lastInsertRowid);
    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, product_name, size_ml, price, quantity, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const item of resolvedItems) {
      insertItem.run(orderId, item.productId, item.productName, item.sizeMl, item.price, item.quantity, item.imageUrl);
    }

    res.json({
      keyId: rzp.keyId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      orderNumber
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    res.status(500).json({ error: 'Unable to initialize Razorpay payment. Please check gateway configuration.' });
  }
});

// Verify Razorpay HMAC-SHA256 signature on the server
router.post('/razorpay/verify', optionalAuth, async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({ error: 'Razorpay gateway is not configured on the server.' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification parameters.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', rzp.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature), "utf8");
    const expBuf = Buffer.from(expectedSignature, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    const order = db.prepare('SELECT * FROM orders WHERE razorpay_order_id = ?').get(razorpay_order_id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    db.prepare(
      `UPDATE orders
       SET payment_status = 'PAID', order_status = 'CONFIRMED',
           razorpay_payment_id = ?, razorpay_signature = ?
       WHERE id = ?`
    ).run(razorpay_payment_id, razorpay_signature, order.id);

    if (req.user) {
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    const emailStatus = await sendOrderNotificationEmail({
      orderNumber: order.order_number,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      shippingAddress: JSON.parse(order.shipping_address_json || '{}'),
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      couponCode: order.coupon_code,
      paymentMethod: 'RAZORPAY',
      paymentStatus: 'PAID',
      razorpayPaymentId: razorpay_payment_id,
      giftNote: order.gift_note,
      items
    });

    res.json({
      verified: true,
      order: {
        orderNumber: order.order_number,
        total: order.total,
        paymentStatus: 'PAID',
        orderStatus: 'CONFIRMED',
        items,
        emailNotified: emailStatus.sent
      }
    });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    res.status(500).json({ error: 'Payment verification error.' });
  }
});

router.get('/my', requireAuth, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(req.user.id);

  const enriched = orders.map((o) => ({
    ...o,
    shippingAddress: JSON.parse(o.shipping_address_json || '{}'),
    items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id)
  }));
  res.json({ orders: enriched });
});

router.get('/track', (req, res) => {
  const { orderNumber = '', email = '' } = req.query;
  if (!orderNumber.trim() || !email.trim()) {
    return res.status(400).json({ error: 'Order number and email address are required.' });
  }
  const order = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ? AND LOWER(customer_email) = ?')
    .get(orderNumber.trim().toUpperCase(), email.trim().toLowerCase());

  if (!order) {
    return res.status(404).json({ error: 'No matching order found. Please check your order number and email.' });
  }

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.json({
    order: {
      orderNumber: order.order_number,
      customerName: order.customer_name,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
      orderStatus: order.order_status,
      shippingAddress: JSON.parse(order.shipping_address_json || '{}'),
      createdAt: order.created_at,
      items
    }
  });
});

// ADMIN: List all customer orders with full delivery addresses and items to pack
router.get('/admin/all', requireAuth, requireAdmin, (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC').all();
  const enriched = orders.map((o) => ({
    ...o,
    shippingAddress: JSON.parse(o.shipping_address_json || '{}'),
    items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id)
  }));
  const totalRevenue = enriched.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pendingCount = enriched.filter((o) => o.order_status !== 'DELIVERED' && o.order_status !== 'CANCELLED').length;

  const totalVisits = db.prepare('SELECT COUNT(*) as c FROM site_visits').get().c || 0;
  const uniqueVisitors = db.prepare('SELECT COUNT(DISTINCT visitor_id) as c FROM site_visits').get().c || 0;
  const todayVisits =
    db.prepare("SELECT COUNT(*) as c FROM site_visits WHERE DATE(created_at) = DATE('now')").get().c || 0;
  const registeredUsers =
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role != 'admin'").get().c || 0;
  const topPages = db
    .prepare('SELECT path, COUNT(*) as views FROM site_visits GROUP BY path ORDER BY views DESC LIMIT 6')
    .all();

  res.json({
    stats: {
      totalOrders: enriched.length,
      totalRevenue,
      pendingDeliveries: pendingCount,
      totalVisits,
      uniqueVisitors,
      todayVisits,
      registeredUsers
    },
    topPages,
    orders: enriched
  });
});
});

// ADMIN: Update order parcel dispatch / delivery status
const VALID_STATUSES = new Set(['CONFIRMED', 'PACKING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']);
router.patch('/admin/:orderId/status', requireAuth, requireAdmin, (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const orderId = Number(req.params.orderId);
  const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(orderId);
  if (!existing) return res.status(404).json({ error: 'Order not found.' });

  if (orderStatus && VALID_STATUSES.has(orderStatus)) {
    db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run(orderStatus, orderId);
  }
  if (paymentStatus && ['PENDING_ON_DELIVERY', 'PAID', 'AWAITING_PAYMENT', 'REFUNDED'].includes(paymentStatus)) {
    db.prepare('UPDATE orders SET payment_status = ? WHERE id = ?').run(paymentStatus, orderId);
  }
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.json({
    order: {
      ...updated,
      shippingAddress: JSON.parse(updated.shipping_address_json || '{}'),
      items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId)
    }
  });
});

export default router;
