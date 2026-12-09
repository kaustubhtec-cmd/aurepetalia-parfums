import React, { useState } from 'react';
import { X, Clock } from 'lucide-react';

const ARTICLES = [
  {
    id: 1,
    category: 'BOTANICAL ARCHIVE',
    title: 'The Harvest of Dawn: Why Bulgarian Roses Are Picked Before Sunrise',
    readTime: '4 min read',
    image: '/images/story-flatlay.jpg',
    excerpt: 'Discover how morning dew protects the volatile aromatic oils inside every Damask rose petal.',
    body: 'In the misty valleys where Damask and Bulgarian roses bloom each spring, harvest begins before first light. As temperatures rise, sunlight evaporates the delicate top-note molecules that give Rose Éternelle its luminous opening. By hand-gathering petals at dawn and steam-distilling them within hours, our perfumers preserve an extraordinary velvety richness that lingers for hours on skin.'
  },
  {
    id: 2,
    category: 'FRAGRANCE RITUALS',
    title: 'How to Make Your Signature Floral Perfume Last All Day',
    readTime: '3 min read',
    image: '/images/hero-banner.jpg',
    excerpt: 'From pulse-point application to layering with unscented botanical oils, elevate your scent ritual.',
    body: 'Fragrance blooms best on hydrated skin. Apply an unscented moisturizer after your shower, then mist your Aurepetalia Eau de Parfum onto warm pulse points—wrists, inner elbows, and the base of the throat—without rubbing them together. Rubbing crushes delicate top notes like bergamot and peony. For evening longevity, lightly mist your scarf or coat lining from 20 cm away.'
  },
  {
    id: 3,
    category: 'SCENT WARDROBE',
    title: 'Choosing Your Olfactory Signature: From Peony Blush to Orchid Noir',
    readTime: '5 min read',
    image: '/images/collection-exclusive-blossom.jpg',
    excerpt: 'A guide to matching floral families with seasons, occasions, and personal mood.',
    body: 'Just as you curate a wardrobe of silk and cashmere, a fragrance wardrobe adapts to light and mood. Crisp mornings call for Lavender Mist or Peony Blush—radiant, airy, and uplifting. For golden-hour gatherings, Jasmine Aurelle wraps white blossoms in creamy Mysore sandalwood. When twilight falls, Orchid Noir and Rose Éternelle deliver intoxicating warmth and quiet confidence.'
  }
];

export default function JournalPage() {
  const [active, setActive] = useState(null);

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">AUREPETALIA JOURNAL</div>
          <h1>Notes on Flowers, Craft & Ritual</h1>
          <p>Editorial essays from our perfumery atelier exploring rare botanicals and the art of wearing scent.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
          {ARTICLES.map((a) => (
            <article key={a.id} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', display: 'flex', flexDirection: 'column' }}>
              <img src={a.image} alt={a.title} style={{ width: '100%', height: 220, objectFit: 'cover' }} />
              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="eyebrow">{a.category}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--brown-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> {a.readTime}
                  </span>
                </div>
                <h2 className="serif" style={{ fontSize: '1.55rem', fontWeight: 500, lineHeight: 1.2, marginBottom: 10 }}>
                  {a.title}
                </h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--brown-muted)', marginBottom: 20, flex: 1 }}>{a.excerpt}</p>
                <button type="button" className="btn-outline" onClick={() => setActive(a)}>
                  Read Essay
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {active && (
        <div className="modal-backdrop" onClick={() => setActive(null)}>
          <div className="modal-card" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActive(null)} aria-label="Close article">
              <X size={18} />
            </button>
            <img src={active.image} alt={active.title} style={{ width: '100%', height: 280, objectFit: 'cover' }} />
            <div style={{ padding: 34 }}>
              <div className="eyebrow">{active.category} · {active.readTime}</div>
              <h2 className="serif" style={{ fontSize: '2.1rem', fontWeight: 500, margin: '8px 0 16px', lineHeight: 1.15 }}>
                {active.title}
              </h2>
              <p style={{ fontSize: '0.96rem', color: 'var(--brown-muted)', lineHeight: 1.85 }}>{active.body}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
