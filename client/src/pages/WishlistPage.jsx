import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">CURATED FAVORITES</div>
          <h1>Your Wishlist</h1>
          <p>Save the floral compositions that speak to your heart.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {wishlist.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <Heart size={42} strokeWidth={1.2} color="var(--gold)" style={{ margin: '0 auto 14px' }} />
              <h2 className="serif" style={{ fontSize: '2rem', marginBottom: 10 }}>No Saved Fragrances Yet</h2>
              <p style={{ color: 'var(--brown-muted)', marginBottom: 24 }}>
                Tap the heart icon on any perfume to add it to your personal wishlist.
              </p>
              <Link to="/shop" className="btn-primary">Explore Fragrances</Link>
            </div>
          ) : (
            <div className="shop-grid">
              {wishlist.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
