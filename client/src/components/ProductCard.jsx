import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/api';
import { getProductOccasion } from '../utils/occasions';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const wished = isInWishlist(product.id);
  const occasion = getProductOccasion(product.slug);

  return (
    <article className="product-card">
      <div className="product-card-media">
        <span className="occasion-pill">{occasion.badge}</span>

        <button
          className={`wishlist-float ${wished ? 'active' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          <Heart size={16} fill={wished ? '#4A091D' : 'none'} />
        </button>

        <Link to={`/product/${product.slug}`} style={{ width: '100%', height: '100%', display: 'block' }}>
          <img src={product.image_url} alt={product.name} loading="lazy" />
        </Link>

        <button
          className="quickview-bar"
          onClick={() => setQuickViewProduct(product)}
          type="button"
        >
          <Eye size={13} /> Quick View
        </button>
      </div>

      <div className="product-card-body">
        <Link to={`/product/${product.slug}`}>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>
        <div className="product-card-conc">{occasion.audience}</div>
        <p className="product-card-notes">{product.short_description}</p>

        <div className="product-card-rating" aria-label={`Rated ${product.rating} out of 5`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={12} fill="#C9A36A" stroke="#C9A36A" />
          ))}
          <span style={{ color: 'var(--brown-muted)', marginLeft: 4 }}>({product.rating.toFixed(1)})</span>
        </div>

        <div className="product-card-price">
          {formatINR(product.price)} <span>/ {product.default_size_ml}ml</span>
        </div>

        <button
          className="btn-primary"
          type="button"
          onClick={() => addToCart(product, product.default_size_ml || 50, 1)}
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
