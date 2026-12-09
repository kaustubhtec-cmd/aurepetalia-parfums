import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Star, Truck, Gift, ShieldCheck } from 'lucide-react';
import { apiFetch, formatINR } from '../utils/api';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist, notify } = useStore();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState(50);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    apiFetch(`/api/products/${slug}`)
      .then((d) => {
        setProduct(d.product);
        setReviews(d.reviews || []);
        setRelated(d.related || []);
        setActiveImage(d.product.image_url);
        setSelectedSize(d.product.default_size_ml || 50);
        setQty(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="container section-pad" style={{ textAlign: 'center' }}>Loading fragrance details...</div>;
  }

  if (!product) {
    return (
      <div className="container section-pad" style={{ textAlign: 'center' }}>
        <h2 className="serif" style={{ fontSize: '2rem', marginBottom: 12 }}>Fragrance Not Found</h2>
        <Link to="/shop" className="btn-primary">Return to Boutique</Link>
      </div>
    );
  }

  const sizes = product.sizes?.length ? product.sizes : [{ ml: 50, price: product.price }];
  const activeSizeObj = sizes.find((s) => s.ml === selectedSize) || sizes[0];
  const gallery = product.gallery?.length ? product.gallery : [product.image_url];
  const wished = isInWishlist(product.id);

  async function handleBuyNow() {
    await addToCart(product, activeSizeObj.ml, qty);
    navigate('/checkout');
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setRevSubmitting(true);
    try {
      const data = await apiFetch(`/api/products/${product.slug}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          authorName: user ? user.name : revName,
          rating: revRating,
          title: revTitle,
          comment: revComment
        })
      });
      setReviews((prev) => [data.review, ...prev]);
      setRevName('');
      setRevTitle('');
      setRevComment('');
      notify('Thank you for sharing your review.');
    } catch (err) {
      notify(err.message);
    } finally {
      setRevSubmitting(false);
    }
  }

  return (
    <div className="container section-pad" style={{ paddingTop: 36 }}>
      <div style={{ fontSize: '0.74rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--brown-muted)', marginBottom: 24 }}>
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> /{' '}
        <Link to={`/collections/${product.collection_slug}`}>{product.collection_name}</Link> /{' '}
        <span style={{ color: 'var(--burgundy)' }}>{product.name}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 48, alignItems: 'start' }}>
        {/* Left Gallery */}
        <div>
          <div style={{ background: '#FFFDFB', border: '1px solid var(--border-soft)', padding: 24, marginBottom: 14 }}>
            <img
              src={activeImage}
              alt={product.name}
              style={{ width: '100%', maxHeight: 500, objectFit: 'contain', margin: '0 auto' }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {gallery.map((imgUrl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveImage(imgUrl)}
                style={{
                  border: `2px solid ${activeImage === imgUrl ? 'var(--burgundy)' : 'var(--border-soft)'}`,
                  padding: 4,
                  background: '#fff'
                }}
              >
                <img src={imgUrl} alt={`${product.name} view ${i + 1}`} style={{ width: '100%', height: 96, objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        </div>

        {/* Right Info */}
        <div>
          <div className="eyebrow">{product.collection_name}</div>
          <h1 className="serif" style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3rem)', fontWeight: 500, margin: '6px 0 4px' }}>
            {product.name}
          </h1>
          <div style={{ fontSize: '0.74rem', letterSpacing: '0.2em', color: 'var(--gold)', marginBottom: 12 }}>
            {product.concentration} · {product.bottle_color}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 18 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={15} fill="#C9A36A" stroke="#C9A36A" />
            ))}
            <span style={{ fontSize: '0.82rem', color: 'var(--brown-muted)' }}>
              {product.rating.toFixed(1)} ({reviews.length} reviews)
            </span>
          </div>

          <div style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--burgundy)', marginBottom: 18 }}>
            {formatINR(activeSizeObj.price)}{' '}
            <span style={{ fontSize: '0.82rem', fontWeight: 400, color: 'var(--brown-muted)' }}>
              Inclusive of all taxes
            </span>
          </div>

          <p style={{ fontSize: '0.94rem', color: 'var(--brown-muted)', lineHeight: 1.8, marginBottom: 24 }}>
            {product.description}
          </p>

          {/* Size Selector */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 10 }}>
              Select Bottle Size
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {sizes.map((s) => (
                <button
                  key={s.ml}
                  type="button"
                  onClick={() => setSelectedSize(s.ml)}
                  style={{
                    padding: '10px 20px',
                    border: `1px solid ${selectedSize === s.ml ? 'var(--burgundy)' : 'var(--border-dark)'}`,
                    background: selectedSize === s.ml ? 'var(--burgundy)' : 'var(--white)',
                    color: selectedSize === s.ml ? 'var(--ivory)' : 'var(--brown)',
                    fontSize: '0.8rem',
                    letterSpacing: '0.1em'
                  }}
                >
                  {s.ml}ml — {formatINR(s.price)}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 26 }}>
            <div style={{ display: 'inline-flex', border: '1px solid var(--border-dark)', background: '#fff' }}>
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                style={{ width: 40, height: 46, border: 'none', background: 'none', fontSize: '1.1rem' }}
              >
                −
              </button>
              <span style={{ width: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 500 }}>
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                style={{ width: 40, height: 46, border: 'none', background: 'none', fontSize: '1.1rem' }}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ flex: '1 1 170px', height: 48 }}
              onClick={() => addToCart(product, activeSizeObj.ml, qty)}
            >
              Add to Cart
            </button>

            <button
              type="button"
              className="btn-outline"
              style={{ flex: '1 1 150px', height: 48 }}
              onClick={handleBuyNow}
            >
              Buy Now
            </button>

            <button
              type="button"
              className="btn-outline"
              style={{ height: 48, padding: '0 14px' }}
              onClick={() => toggleWishlist(product)}
              aria-label="Save to wishlist"
            >
              <Heart size={18} fill={wished ? '#4A091D' : 'none'} />
            </button>
          </div>

          {/* Olfactory Pyramid */}
          <div style={{ background: 'var(--blush-pale)', border: '1px solid var(--border-soft)', padding: 24, marginBottom: 22 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Olfactory Architecture · {product.fragrance_family}</div>
            <div style={{ display: 'grid', gap: 12, fontSize: '0.86rem' }}>
              <div>
                <strong style={{ color: 'var(--burgundy)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.72rem', display: 'block' }}>
                  Top Notes
                </strong>
                {product.top_notes}
              </div>
              <div>
                <strong style={{ color: 'var(--burgundy)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.72rem', display: 'block' }}>
                  Heart Notes
                </strong>
                {product.heart_notes}
              </div>
              <div>
                <strong style={{ color: 'var(--burgundy)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.72rem', display: 'block' }}>
                  Base Notes
                </strong>
                {product.base_notes}
              </div>
            </div>
          </div>

          {/* Delivery Info */}
          <div style={{ display: 'grid', gap: 10, fontSize: '0.82rem', color: 'var(--brown-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Truck size={16} color="var(--gold)" /> Complimentary express delivery across India on orders over ₹2,999 (2–4 business days).
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Gift size={16} color="var(--gold)" /> Every order includes a complimentary perfume sample & signature luxury gift wrapping.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={16} color="var(--gold)" /> 100% authentic Aurepetalia atelier bottling with secure Razorpay & COD checkout.
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section style={{ marginTop: 72, paddingTop: 48, borderTop: '1px solid var(--border-soft)' }}>
        <SectionHeading title="Customer Reviews" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 36 }}>
          <div style={{ display: 'grid', gap: 16 }}>
            {reviews.map((r) => (
              <article key={r.id} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong style={{ fontSize: '0.84rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {r.author_name}{' '}
                    {r.is_sample && (
                      <span style={{ fontSize: '0.68rem', color: 'var(--gold)', fontWeight: 500 }}>(Sample Review)</span>
                    )}
                  </strong>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} size={12} fill="#C9A36A" stroke="#C9A36A" />
                    ))}
                  </div>
                </div>
                {r.title && <div className="serif" style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: 4 }}>{r.title}</div>}
                <p style={{ fontSize: '0.86rem', color: 'var(--brown-muted)' }}>{r.comment}</p>
              </article>
            ))}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            style={{ background: 'var(--blush-pale)', border: '1px solid var(--border-soft)', padding: 28, height: 'fit-content' }}
          >
            <h3 className="serif" style={{ fontSize: '1.65rem', fontWeight: 500, marginBottom: 14 }}>
              Write a Review
            </h3>
            {!user && (
              <div className="form-group">
                <label>Your Name</label>
                <input
                  className="form-input"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="form-group">
              <label>Rating</label>
              <select className="form-select" value={revRating} onChange={(e) => setRevRating(Number(e.target.value))}>
                <option value={5}>5 Stars — Extraordinary</option>
                <option value={4}>4 Stars — Lovely</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Poor</option>
              </select>
            </div>
            <div className="form-group">
              <label>Review Title</label>
              <input className="form-input" value={revTitle} onChange={(e) => setRevTitle(e.target.value)} placeholder="e.g., Unforgettable floral elegance" />
            </div>
            <div className="form-group">
              <label>Your Experience</label>
              <textarea
                className="form-textarea"
                rows={4}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={revSubmitting}>
              {revSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Related Fragrances */}
      {related.length > 0 && (
        <section style={{ marginTop: 72 }}>
          <SectionHeading title="You May Also Adore" />
          <div className="shop-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
