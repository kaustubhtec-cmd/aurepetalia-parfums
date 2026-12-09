import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { apiFetch, formatINR } from '../utils/api';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, cartSubtotal, clearCart, notify } = useStore();

  const [paymentConfig, setPaymentConfig] = useState({ razorpayConfigured: false });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
    giftNote: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    apiFetch('/api/orders/payment-config')
      .then((cfg) => {
        setPaymentConfig(cfg);
        if (cfg.razorpayConfigured) setPaymentMethod('RAZORPAY');
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        line1: prev.line1 || user.address?.line1 || '',
        city: prev.city || user.address?.city || '',
        state: prev.state || user.address?.state || '',
        pincode: prev.pincode || user.address?.pincode || ''
      }));
    }
  }, [user]);

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shipping = afterDiscount >= 2999 || afterDiscount === 0 ? 0 : 149;
  const grandTotal = afterDiscount + shipping;

  async function applyCoupon(e) {
    e.preventDefault();
    setCouponError('');
    try {
      const data = await apiFetch('/api/orders/validate-coupon', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput, subtotal: cartSubtotal })
      });
      setAppliedCoupon(data);
      notify(`Coupon ${data.code} applied!`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message);
    }
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      items: cart.map((i) => ({ productId: i.productId, sizeMl: i.sizeMl, quantity: i.quantity })),
      customerName: form.name,
      customerEmail: form.email,
      customerPhone: form.phone,
      shippingAddress: {
        line1: form.line1,
        city: form.city,
        state: form.state,
        pincode: form.pincode
      },
      couponCode: appliedCoupon?.code || '',
      giftNote: form.giftNote
    };

    try {
      if (paymentMethod === 'COD') {
        const data = await apiFetch('/api/orders/cod', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        await clearCart();
        setConfirmedOrder(data.order);
      } else {
        const init = await apiFetch('/api/orders/razorpay/create-order', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        if (!window.Razorpay) {
          throw new Error('Razorpay Checkout SDK could not load. Please check your network connection.');
        }

        const rzp = new window.Razorpay({
          key: init.keyId,
          amount: init.amount,
          currency: init.currency,
          name: 'AUREPETALIA PARFUMS',
          description: `Order ${init.orderNumber}`,
          order_id: init.razorpayOrderId,
          prefill: {
            name: form.name,
            email: form.email,
            contact: form.phone
          },
          theme: { color: '#4A091D' },
          handler: async (response) => {
            try {
              const verified = await apiFetch('/api/orders/razorpay/verify', {
                method: 'POST',
                body: JSON.stringify(response)
              });
              await clearCart();
              setConfirmedOrder(verified.order);
            } catch (vErr) {
              setError(vErr.message);
            }
          }
        });
        rzp.open();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="container section-pad" style={{ maxWidth: 680, textAlign: 'center' }}>
        <CheckCircle2 size={54} strokeWidth={1.3} color="var(--burgundy)" style={{ margin: '0 auto 14px' }} />
        <div className="eyebrow">ORDER CONFIRMED</div>
        <h1 className="serif" style={{ fontSize: '2.5rem', fontWeight: 500, margin: '8px 0 12px' }}>
          Thank You for Choosing Aurepetalia
        </h1>
        <p style={{ color: 'var(--brown-muted)', marginBottom: 24 }}>
          Your fragrances are being hand-wrapped with a complimentary sample and luxury burgundy ribbon.
        </p>

        <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 28, textAlign: 'left', marginBottom: 26 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span>Order Number</span>
            <strong style={{ color: 'var(--burgundy)' }}>{confirmedOrder.orderNumber}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span>Payment Status</span>
            <strong>{confirmedOrder.paymentStatus}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.08rem', paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}>
            <span>Total Amount</span>
            <strong style={{ color: 'var(--burgundy)' }}>{formatINR(confirmedOrder.total)}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/track-order" className="btn-primary">Track Your Order</Link>
          <Link to="/shop" className="btn-outline">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container section-pad" style={{ textAlign: 'center' }}>
        <h2 className="serif" style={{ fontSize: '2rem', marginBottom: 12 }}>Your Shopping Bag is Empty</h2>
        <Link to="/shop" className="btn-primary">Return to Boutique</Link>
      </div>
    );
  }

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">SECURE CHECKOUT</div>
          <h1>Complete Your Order</h1>
          <p>Encrypted checkout with Razorpay server-side verification & Cash on Delivery across India.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 40, alignItems: 'start' }}>
          <form onSubmit={handlePlaceOrder} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 32 }}>
            <h2 className="serif" style={{ fontSize: '1.75rem', fontWeight: 500, marginBottom: 20 }}>
              Shipping Details
            </h2>

            {error && (
              <div style={{ background: '#FBEAEA', color: '#7A1626', padding: '12px 14px', fontSize: '0.84rem', marginBottom: 18 }}>
                {error}
              </div>
            )}

            <div className="form-group">
              <label>Full Name *</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input type="tel" className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
            </div>

            <div className="form-group">
              <label>Street Address *</label>
              <input className="form-input" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} placeholder="Apartment, building, street" required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label>City *</label>
                <input className="form-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>State *</label>
                <input className="form-input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>PIN Code *</label>
                <input className="form-input" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} required />
              </div>
            </div>

            <div className="form-group">
              <label>Complimentary Gift Card Note (Optional)</label>
              <textarea className="form-textarea" rows={2} value={form.giftNote} onChange={(e) => setForm({ ...form, giftNote: e.target.value })} placeholder="Add a personal message for our hand-calligraphed gift card..." />
            </div>

            <h3 className="serif" style={{ fontSize: '1.5rem', fontWeight: 500, margin: '26px 0 14px' }}>
              Payment Method
            </h3>

            <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: 14,
                  border: `1px solid ${paymentMethod === 'RAZORPAY' ? 'var(--burgundy)' : 'var(--border-dark)'}`,
                  background: paymentMethod === 'RAZORPAY' ? 'var(--blush-pale)' : '#fff',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'RAZORPAY'}
                  onChange={() => setPaymentMethod('RAZORPAY')}
                />
                <div>
                  <strong style={{ fontSize: '0.86rem' }}>Razorpay Online Payment (UPI, Cards, NetBanking)</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--brown-muted)' }}>
                    {paymentConfig.razorpayConfigured
                      ? 'Verified server-side with HMAC-SHA256 signature validation.'
                      : 'Requires RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server/.env (no simulated online payments).'}
                  </div>
                </div>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: 14,
                  border: `1px solid ${paymentMethod === 'COD' ? 'var(--burgundy)' : 'var(--border-dark)'}`,
                  background: paymentMethod === 'COD' ? 'var(--blush-pale)' : '#fff',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                />
                <div>
                  <strong style={{ fontSize: '0.86rem' }}>Cash on Delivery (COD)</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--brown-muted)' }}>
                    Pay conveniently upon doorstep delivery across India.
                  </div>
                </div>
              </label>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={submitting}>
              <Lock size={14} /> {submitting ? 'Processing...' : `Place Order · ${formatINR(grandTotal)}`}
            </button>
          </form>

          {/* Right Summary */}
          <aside style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 28 }}>
            <h2 className="serif" style={{ fontSize: '1.65rem', fontWeight: 500, marginBottom: 16 }}>
              Your Order ({cart.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <div style={{ display: 'grid', gap: 14, marginBottom: 20, paddingBottom: 18, borderBottom: '1px solid var(--border-soft)' }}>
              {cart.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <img src={item.imageUrl} alt={item.name} style={{ width: 52, height: 64, objectFit: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <div className="serif" style={{ fontSize: '1.05rem', fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--brown-muted)' }}>
                      {item.sizeMl}ml × {item.quantity}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }}>{formatINR(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>

            <form onSubmit={applyCoupon} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                className="form-input"
                style={{ flex: 1 }}
                placeholder="Coupon code (e.g., FIRST20)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button type="submit" className="btn-outline" style={{ padding: '10px 16px' }}>
                <Tag size={14} /> Apply
              </button>
            </form>
            {couponError && <div style={{ color: '#8E1A2B', fontSize: '0.78rem', marginBottom: 10 }}>{couponError}</div>}
            {appliedCoupon && (
              <div style={{ color: 'var(--burgundy)', fontSize: '0.8rem', marginBottom: 12 }}>
                Applied <strong>{appliedCoupon.code}</strong>: {appliedCoupon.description}
              </div>
            )}

            <div style={{ display: 'grid', gap: 10, fontSize: '0.88rem', paddingTop: 14, borderTop: '1px solid var(--border-soft)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--burgundy)' }}>
                  <span>Privilege Discount</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 600, paddingTop: 12, borderTop: '1px solid var(--border-soft)' }}>
                <span>Total</span>
                <span style={{ color: 'var(--burgundy)' }}>{formatINR(grandTotal)}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
