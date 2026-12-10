import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch, formatINR } from '../utils/api';

export default function SearchModal() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(() => {
      setLoading(true);
      apiFetch(`/api/products?q=${encodeURIComponent(query)}`)
        .then((d) => setResults((d.products || []).slice(0, 6)))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setSearchOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
      <div className="modal-card" style={{ maxWidth: 680, padding: 28 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span className="eyebrow">Search Aurepetalia Parfums</span>
          <button className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={17} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--brown-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ width: '100%', paddingLeft: 42 }}
              placeholder="Search by perfume, note (rose, jasmine, vanilla, orchid)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>

        {loading ? (
          <p style={{ fontSize: '0.84rem', color: 'var(--brown-muted)' }}>Searching our fragrance archive...</p>
        ) : results.length === 0 ? (
          <p style={{ fontSize: '0.84rem', color: 'var(--brown-muted)' }}>
            No fragrances matched "{query}". Try "rose", "peony", "jasmine", "lavender", or "orchid".
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {results.map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.slug}`}
                onClick={() => setSearchOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: 10,
                  background: 'var(--white)',
                  border: '1px solid var(--border-soft)'
                }}
              >
                <img src={p.image_url} alt={p.name} style={{ width: 52, height: 64, objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div className="serif" style={{ fontSize: '1.1rem', fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--brown-muted)' }}>{p.short_description}</div>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--burgundy)' }}>{formatINR(p.price)}</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
