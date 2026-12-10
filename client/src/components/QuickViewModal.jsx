import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/api';

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isInWishlist } = useStore();
  const [selectedSize, setSelectedSize] = useState(50);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.default_size_ml || 50);
      setQty(1);
    }
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKey = (e) => { if (e.key === 'Escape') setQuickViewProduct(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const sizes = quickViewProduct.sizes?.length
    ? quickViewProduct.sizes
    : [{ ml: 50, price: quickViewProduct.price }];
  const activeSizeObj = sizes.find((s) => s.ml === selectedSize) || sizes[0];
  const wished = isInWishlist(quickViewProduct.id);

  return (
    <div className="modal-backdrop" onClick={() => setQuickViewProduct(null)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setQuickViewProduct(null)} aria-label="Close quick view">
          <X size={18} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}>
          <div style={{ background: '#FFFDFB', padding: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img
              src={quickViewProduct.image_url}
              alt={quickViewProduct.name}
              style={{ maxHeight: 380, objectFit: 'contain' }}
            />
          </div>

          <div style={{ padding: '32px 30px' }}>
            <div className="eyebrow">{quickViewProduct.collection_name}</div>
            <h2 className="serif" style={{ fontSize: '2rem', fontWeight: 500, margin: '6px 0 4px' }}>
              {quickViewProduct.name}
            </h2>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.16em', color: 'var(--gold)', marginBottom: 12 }}>
              {quickViewProduct.concentration} · {quickViewProduct.bottle_color}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 14 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={13} fill="#C9A36A" stroke="#C9A36A" />
              ))}
              <span style={{ fontSize: '0.78rem', color: 'var(--brown-muted)' }}>
                {quickViewProduct.rating.toFixed(1)} · {quickViewProduct.fragrance_family}
              </span>
            </div>

            <div style={{ fontSize: '1.45rem', fontWeight: 600, color: 'var(--burgundy)', marginBottom: 14 }}>
              {formatINR(activeSizeObj.price)}
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--brown-muted)', marginBottom: 16 }}>
              {quickViewProduct.description}
            </p>

            <div style={{ fontSize: '0.78rem', marginBottom: 18, padding: '12px 14px', background: 'var(--blush-pale)' }}>
              <div><strong>Top:</strong> {quickViewProduct.top_notes}</div>
              <div><strong>Heart:</strong> {quickViewProduct.heart_notes}</div>
              <div><strong>Base:</strong> {quickViewProduct.base_notes}</div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8, fontWeight: 600 }}>
                Bottle Size
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {sizes.map((s) => (
                  <button
                    key={s.ml}
                    type="button"
                    onClick={() => setSelectedSize(s.ml)}
                    style={{
                      padding: '8px 14px',
                      border: `1px solid ${selectedSize === s.ml ? 'var(--burgundy)' : 'var(--border-dark)'}`,
                      background: selectedSize === s.ml ? 'var(--burgundy)' : 'var(--white)',
                      color: selectedSize === s.ml ? 'var(--ivory)' : 'var(--brown)',
                      fontSize: '0.76rem'
                    }}
                  >
                    {s.ml}ml
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'inline-flex', border: '1px solid var(--border-dark)', background: '#fff' }}>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  style={{ width: 34, height: 42, border: 'none', background: 'none' }}
                >
                  −
                </button>
                <span style={{ width: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.86rem' }}>
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  style={{ width: 34, height: 42, border: 'none', background: 'none' }}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  addToCart(quickViewProduct, activeSizeObj.ml, qty);
                  setQuickViewProduct(null);
                }}
              >
                Add to Cart
              </button>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: '11px 13px' }}
                onClick={() => toggleWishlist(quickViewProduct)}
                aria-label="Toggle wishlist"
              >
                <Heart size={16} fill={wished ? '#4A091D' : 'none'} />
              </button>
            </div>

            <Link
              to={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.75rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--burgundy)',
                fontWeight: 500
              }}
            >
              View Full Fragrance Details <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
