import React, { useState } from 'react';
import { PackageSearch, CheckCircle2 } from 'lucide-react';
import { apiFetch, formatINR } from '../utils/api';

export default function OrderTrackingPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleTrack(e) {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      const data = await apiFetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">SHIPPING & DELIVERY</div>
          <h1>Track Your Order</h1>
          <p>Enter your Aurepetalia order number and email address to view live fulfillment details.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ maxWidth: 620 }}>
          <form onSubmit={handleTrack} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 32, marginBottom: 28 }}>
            <div className="form-group">
              <label>Order Number</label>
              <input
                className="form-input"
                placeholder="e.g., AURE-2026-AB12CD"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address Used at Checkout</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {error && <div style={{ color: '#8E1A2B', fontSize: '0.84rem', marginBottom: 14 }}>{error}</div>}
            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
              <PackageSearch size={16} /> {loading ? 'Locating Order...' : 'Track Order'}
            </button>
          </form>

          {order && (
            <div style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 30 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <CheckCircle2 size={22} color="var(--burgundy)" />
                <div>
                  <div className="serif" style={{ fontSize: '1.5rem', fontWeight: 600 }}>{order.orderNumber}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--gold)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                    Status: {order.orderStatus} · Payment: {order.paymentStatus}
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gap: 10, paddingTop: 14, borderTop: '1px solid var(--border-soft)', fontSize: '0.88rem' }}>
                {order.items.map((it) => (
                  <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{it.product_name} ({it.size_ml}ml × {it.quantity})</span>
                    <strong>{formatINR(it.price * it.quantity)}</strong>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border-soft)', fontSize: '1.05rem' }}>
                  <strong>Total</strong>
                  <strong style={{ color: 'var(--burgundy)' }}>{formatINR(order.total)}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
