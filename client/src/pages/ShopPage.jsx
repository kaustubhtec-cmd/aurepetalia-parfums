import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiFetch } from '../utils/api';
import ProductCard from '../components/ProductCard';
import PerfumeAdBanner from '../components/PerfumeAdBanner';

const COLLECTION_META = {
  'floral-romance': {
    title: 'Floral Romance',
    subtitle: 'Soft, romantic and timeless floral compositions inspired by velvet roses and musk.'
  },
  'blooming-elegance': {
    title: 'Blooming Elegance',
    subtitle: 'Delicate flowers with sophisticated notes of pink peony, cherry blossom, and jasmine.'
  },
  'fresh-petals': {
    title: 'Fresh Petals',
    subtitle: 'Fresh, vibrant and uplifting fragrances evoking dewy morning petals and highland lavender.'
  },
  'exclusive-blossom': {
    title: 'Exclusive Blossom',
    subtitle: 'Rare, luxurious and unforgettable creations with black orchid, Sambac jasmine, and sandalwood.'
  }
};

const OCCASION_SECTIONS = {
  men: [
    {
      title: 'Club & Party',
      subtitle: 'Bold leather, black pepper & dark amber',
      q: 'leather',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Office & Work',
      subtitle: 'Sharp cedarwood, vetiver & neroli',
      q: 'cedar',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Wedding Party',
      subtitle: 'Regal smoked oud, saffron & golden amber',
      q: 'oud',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Everyday Boy',
      subtitle: 'Crisp bergamot, sea salt & lavender',
      q: 'bergamot',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Date Night',
      subtitle: 'Black orchid, spiced tobacco & vanilla',
      q: 'orchid',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80'
    }
  ],
  women: [
    {
      title: 'Wedding & Bridal',
      subtitle: 'Velvety Bulgarian rose, magnolia & vanilla',
      q: 'rose',
      image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Everyday Girl',
      subtitle: 'Soft pink peony, cherry blossom & pear',
      q: 'peony',
      image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Office & Work',
      subtitle: 'Luminous Sambac jasmine & white tea',
      q: 'jasmine',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Club & Date Night',
      subtitle: 'Midnight crimson rose, raspberry & praline',
      q: 'midnight',
      image: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=500&q=80'
    },
    {
      title: 'Sweet & Brunch',
      subtitle: 'Vanilla berry crème & blush white peach',
      q: 'vanilla',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80'
    }
  ]
};

export default function ShopPage({ mode = 'all' }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [collection, setCollection] = useState(slug || searchParams.get('collection') || '');
  const [gender, setGender] = useState(
    mode === 'women' || mode === 'men' ? mode : searchParams.get('gender') || ''
  );
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  useEffect(() => {
    setCollection(slug || searchParams.get('collection') || '');
    setQuery(searchParams.get('q') || '');
    setGender(mode === 'women' || mode === 'men' ? mode : searchParams.get('gender') || '');
  }, [slug, searchParams, mode]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (collection) params.set('collection', collection);
    if (gender) params.set('gender', gender);
    if (mode === 'bestsellers') params.set('bestseller', 'true');
    if (mode === 'new-arrivals') params.set('newArrival', 'true');
    if (searchParams.get('giftSet') === 'true') params.set('giftSet', 'true');
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (sort) params.set('sort', sort);

    setLoading(true);
    apiFetch(`/api/products?${params.toString()}`)
      .then((d) => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [query, collection, gender, sort, maxPrice, mode, searchParams]);

  let pageTitle = 'All Fragrances';
  let pageSubtitle = 'Explore the complete Aurepetalia Parfums botanical fragrance wardrobe.';
  let eyebrow = 'AUREPETALIA BOUTIQUE';
  let themeClass = '';
  let moodChips = [];

  if (mode === 'women') {
    pageTitle = 'For Her — The Girl’s Fragrance Atelier';
    pageSubtitle =
      'Dreamy vanilla berries, blush peonies, sweet white peach, velvet roses, and luminous magnolia—crafted for every feminine mood.';
    eyebrow = 'FEMININE · ROMANTIC · SWEET & FLORAL';
    themeClass = 'theme-women';
    moodChips = [
      { label: 'All For Her', q: '' },
      { label: 'Sweet & Vanilla', q: 'vanilla' },
      { label: 'Romantic Rose', q: 'rose' },
      { label: 'Peony & Floral', q: 'peony' },
      { label: 'Fruity Peach', q: 'peach' }
    ];
  } else if (mode === 'men') {
    pageTitle = 'For Him — Men’s Signature Editions';
    pageSubtitle =
      'Engineered for every occasion a man needs: crisp aquatic citrus for daily wear, smoked leather & oud for nights out, and spiced amber for formal presence.';
    eyebrow = 'MASCULINE · BOLD · LONG-LASTING';
    themeClass = 'theme-men';
    moodChips = [
      { label: 'All For Him', q: '' },
      { label: 'Daily Fresh & Sport', q: 'bergamot' },
      { label: 'Night Out Leather & Oud', q: 'leather' },
      { label: 'Executive Amber & Tobacco', q: 'amber' },
      { label: 'Woody Cedar & Vetiver', q: 'cedar' }
    ];
  } else if (mode === 'bestsellers') {
    pageTitle = 'Bestsellers';
    pageSubtitle = 'Our most cherished signature scents, adored for their lasting elegance.';
    eyebrow = 'MOST LOVED';
  } else if (mode === 'new-arrivals') {
    pageTitle = 'New Arrivals';
    pageSubtitle = 'Recently unveiled floral creations from our perfumery atelier.';
    eyebrow = 'JUST UNVEILED';
  } else if (searchParams.get('giftSet') === 'true') {
    pageTitle = 'Luxury Gift Sets';
    pageSubtitle = 'Curated keepsake coffrets wrapped in signature burgundy and champagne gold.';
    eyebrow = 'THE ART OF GIFTING';
  } else if (slug && COLLECTION_META[slug]) {
    pageTitle = COLLECTION_META[slug].title;
    pageSubtitle = COLLECTION_META[slug].subtitle;
    eyebrow = 'COLLECTION';
  }

  return (
    <div className={themeClass}>
      <section className={`page-banner ${themeClass ? `${themeClass}-banner` : ''}`}>
        <div className="container">
          <div className="eyebrow">{eyebrow}</div>
          <h1>{pageTitle}</h1>
          <p>{pageSubtitle}</p>
          {moodChips.length > 0 && (
            <div className="mood-chips">
              {moodChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  className={`mood-chip ${query.toLowerCase() === chip.q ? 'active' : ''}`}
                  onClick={() => setQuery(chip.q)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {(mode === 'men' || mode === 'women') && <PerfumeAdBanner variant={mode} />}

      <section className="section-pad">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 14,
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 32,
              padding: '18px 20px',
              background: 'var(--white)',
              border: '1px solid var(--border-soft)'
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', flex: 1 }}>
              <div style={{ position: 'relative', minWidth: 230, flex: '1 1 240px', maxWidth: 340 }}>
                <Search
                  size={15}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--brown-muted)' }}
                />
                <input
                  type="text"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
                  placeholder="Search fragrances or notes..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              {mode !== 'women' && mode !== 'men' && (
                <select
                  className="form-select"
                  style={{ paddingTop: 9, paddingBottom: 9, width: 'auto' }}
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  aria-label="Filter by gender"
                >
                  <option value="">All Genders</option>
                  <option value="women">For Her (Women)</option>
                  <option value="men">For Him (Men)</option>
                </select>
              )}

              {!slug && (
                <select
                  className="form-select"
                  style={{ paddingTop: 9, paddingBottom: 9, width: 'auto' }}
                  value={collection}
                  onChange={(e) => setCollection(e.target.value)}
                  aria-label="Filter by collection"
                >
                  <option value="">All Collections</option>
                  <option value="floral-romance">Floral Romance</option>
                  <option value="blooming-elegance">Blooming Elegance</option>
                  <option value="fresh-petals">Fresh Petals</option>
                  <option value="exclusive-blossom">Exclusive Blossom</option>
                </select>
              )}

              <select
                className="form-select"
                style={{ paddingTop: 9, paddingBottom: 9 }}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                aria-label="Filter by price"
              >
                <option value="">Any Price</option>
                <option value="2300">Under ₹2,300</option>
                <option value="2600">Under ₹2,600</option>
                <option value="3000">Under ₹3,000</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SlidersHorizontal size={15} color="var(--gold)" />
              <select
                className="form-select"
                style={{ paddingTop: 9, paddingBottom: 9 }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort fragrances"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', padding: 48, color: 'var(--brown-muted)' }}>
              Curating your fragrances...
            </p>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 20px' }}>
              <h3 className="serif" style={{ fontSize: '1.8rem', marginBottom: 8 }}>
                No Fragrances Found
              </h3>
              <p style={{ color: 'var(--brown-muted)', marginBottom: 20 }}>
                Try adjusting your search or filter selections.
              </p>
              <button
                className="btn-outline"
                onClick={() => {
                  setQuery('');
                  setCollection('');
                  setMaxPrice('');
                  setSearchParams({});
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="shop-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
