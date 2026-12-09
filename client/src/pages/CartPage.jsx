import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/api';

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart } = useStore();
  const freeShippingRemaining = Math.max(0, 2999 - cartSubtotal);
  const shipping = cartSubtotal >= 2999 || cartSubtotal === 0 ? 0 : 149;

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">YOUR SELECTION</div>
          <h1>Shopping Bag</h1>
          <p>
            {freeShippingRemaining > 0 && cart.length > 0
              ? `Add ${formatINR(freeShippingRemaining)} more to enjoy complimentary express shipping.`
              : 'Your order qualifies for complimentary shipping, a free perfume sample, and luxury gift wrapping.'}
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <ShoppingBag size={42} strokeWidth={1.2} color="var(--gold)" style={{ margin: '0 auto 14px' }} />
              <h2 className="serif" style={{ fontSize: '2rem', marginBottom: 10 }}>Your Shopping Bag is Empty</h2>
              <p style={{ color: 'var(--brown-muted)', marginBottom: 24 }}>
                Explore our signature floral creations to find your next unforgettable scent.
              </p>
              <Link to="/shop" className="btn-primary">Discover the Collection</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 36, alignItems: 'start' }}>
              <div style={{ display: 'grid', gap: 16 }}>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '96px 1fr auto',
                      gap: 18,
                      alignItems: 'center',
                      padding: 18,
                      background: 'var(--white)',
                      border: '1px solid var(--border-soft)'
                    }}
                  >
                    <Link to={`/product/${item.slug}`}>
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        style={{ width: 96, height: 112, objectFit: 'cover', background: '#FFFDFB' }}
                      />
                    </Link>

                    <div>
                      <Link to={`/product/${item.slug}`} className="serif" style={{ fontSize: '1.3rem', fontWeight: 600 }}>
                        {item.name}
                      </Link>
                      <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--gold)', marginBottom: 6 }}>
                        {item.concentration} · {item.sizeMl}ml
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--burgundy)', marginBottom: 10 }}>
                        {formatINR(item.price)}
                      </div>
                      <div style={{ display: 'inline-flex', border: '1px solid var(--border-dark)' }}>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          style={{ width: 32, height: 32, border: 'none', background: 'none' }}
                        >
                          −
                        </button>
                        <span style={{ width: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.84rem' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          style={{ width: 32, height: 32, border: 'none', background: 'none' }}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600, marginBottom: 12 }}>
                        {formatINR(item.price * item.quantity)}
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <aside style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 28 }}>
                <h2 className="serif" style={{ fontSize: '1.7rem', fontWeight: 500, marginBottom: 18 }}>
                  Order Summary
                </h2>
                <div style={{ display: 'grid', gap: 12, fontSize: '0.88rem', paddingBottom: 18, borderBottom: '1px solid var(--border-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Subtotal</span>
                    <strong>{formatINR(cartSubtotal)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gold)' }}>
                    <span>Complimentary Sample & Gift Wrap</span>
                    <span>Included</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 600, margin: '18px 0 22px' }}>
                  <span>Estimated Total</span>
                  <span style={{ color: 'var(--burgundy)' }}>{formatINR(cartSubtotal + shipping)}</span>
                </div>
                <Link to="/checkout" className="btn-primary" style={{ width: '100%', marginBottom: 12 }}>
                  Proceed to Checkout <ArrowRight size={15} />
                </Link>
                <p style={{ fontSize: '0.75rem', color: 'var(--brown-muted)', textAlign: 'center' }}>
                  Have a privilege code like <strong>FIRST20</strong>? Apply it at checkout.
                </p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
