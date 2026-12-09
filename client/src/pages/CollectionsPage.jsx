import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function CollectionsPage() {
  const [collections, setCollections] = useState([]);

  useEffect(() => {
    apiFetch('/api/products/collections')
      .then((d) => setCollections(d.collections || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">OLFACTORY WORLDS</div>
          <h1>Our Fragrance Collections</h1>
          <p>
            Four distinct floral chapters crafted from rare petals, sunlit botanicals, and precious woods.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'grid', gap: 32 }}>
          {collections.map((col, idx) => (
            <div
              key={col.slug}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                background: 'var(--white)',
                border: '1px solid var(--border-soft)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-soft)'
              }}
            >
              <div style={{ order: idx % 2 === 1 ? 2 : 1, minHeight: 300 }}>
                <img
                  src={col.image}
                  alt={col.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div
                style={{
                  order: idx % 2 === 1 ? 1 : 2,
                  padding: '44px 40px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center'
                }}
              >
                <div className="eyebrow">Collection 0{idx + 1} · {col.productCount} Creations</div>
                <h2 className="serif" style={{ fontSize: '2.3rem', fontWeight: 500, margin: '8px 0 10px' }}>
                  {col.name}
                </h2>
                <p className="italic-promo" style={{ fontSize: '1.15rem', color: 'var(--burgundy)', marginBottom: 14 }}>
                  {col.tagline}
                </p>
                <p style={{ fontSize: '0.9rem', color: 'var(--brown-muted)', marginBottom: 26 }}>
                  {col.description}
                </p>
                <div>
                  <Link to={`/collections/${col.slug}`} className="btn-primary">
                    Explore Collection <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
