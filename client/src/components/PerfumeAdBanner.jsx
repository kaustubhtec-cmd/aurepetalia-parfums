import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function PerfumeAdBanner({ variant = 'home' }) {
  if (variant === 'men') {
    return (
      <section className="ad-banner-wrap">
        <div className="container">
          <Link to="/product/oud-botanique" className="campaign-billboard">
            <img
              src="/images/campaign-men.jpg"
              alt="Aurepetalia For Him — More Than a Fragrance, A Feeling — Wear The Extraordinary"
              loading="lazy"
            />
          </Link>
        </div>
      </section>
    );
  }

  if (variant === 'women') {
    return (
      <section className="ad-banner-wrap">
        <div className="container">
          <Link to="/product/rose-eternelle" className="campaign-billboard">
            <img
              src="/images/campaign-women.jpg"
              alt="Aurepetalia For Her — More Than a Fragrance, A Feeling — Fragrance For Every You"
              loading="lazy"
            />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="ad-banner-wrap">
      <div className="container">
        <div className="ad-campaign-banner ad-theme-home" style={{ gridTemplateColumns: '1fr', textAlign: 'center' }}>
          <div className="ad-campaign-copy" style={{ maxWidth: 760, margin: '0 auto' }}>
            <div className="ad-tag" style={{ justifyContent: 'center' }}>
              <Sparkles size={13} /> EXCLUSIVE CAMPAIGN · AUREPETALIA 2026
            </div>
            <h2 className="serif">Own Every Room. From Morning Meetings to Midnight Parties.</h2>
            <p>
              Discover our couture For Her &amp; For Him Extraits — 12-hour lasting sillage crafted with
              Bulgarian Rose, Smoked Oud, Black Orchid &amp; Madagascar Vanilla. Use code FIRST20 for 20% OFF.
            </p>
            <div className="ad-highlight">FREE SAMPLE + LUXURY GIFT BOX WITH EVERY BOTTLE</div>
            <div className="ad-actions" style={{ justifyContent: 'center' }}>
              <Link to="/men" className="btn-ivory">
                Shop Men’s Edition <ArrowRight size={14} />
              </Link>
              <Link to="/women" className="btn-ghost-light" style={{ padding: '12px 22px', fontSize: '0.7rem' }}>
                Shop Women’s Edition
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
