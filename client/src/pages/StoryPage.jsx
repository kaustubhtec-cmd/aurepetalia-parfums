import React from 'react';
import { Link } from 'react-router-dom';
import { Flower2, Gem, Leaf, Award } from 'lucide-react';

export default function StoryPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">THE MAISON</div>
          <h1>Where Flowers Become Forever.</h1>
          <p>
            The story of Aurepetalia Parfums—a tribute to rare botanical blossoms, artisanal distillation,
            and timeless emotional luxury.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="story-split" style={{ marginBottom: 64 }}>
            <div>
              <div className="eyebrow">OUR PHILOSOPHY</div>
              <h2 className="story-heading">The Beauty of Nature, Captured in Every Drop.</h2>
              <p className="story-text">
                Born from a reverence for fleeting floral moments—a Damask rose unfolding at sunrise,
                night-blooming Sambac jasmine warmed by dusk, pink peonies swaying in spring light—
                Aurepetalia Parfums transforms nature&apos;s most precious petals into enduring olfactory art.
              </p>
              <p className="story-text">
                Every creation is macerated patiently in small batches to achieve remarkable depth,
                radiance, and longevity on skin.
              </p>
              <Link to="/shop" className="btn-primary">Explore Our Fragrances</Link>
            </div>
            <div className="story-image-wrap">
              <img src="/images/story-flatlay.jpg" alt="Aurepetalia Parfums botanical craftsmanship" />
            </div>
          </div>

          <div id="ingredients" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {[
              {
                id: 'ingredients',
                icon: Flower2,
                title: 'Precious Botanicals',
                text: 'We source Bulgarian rose absolute, French highland lavender, Madurai Sambac jasmine, pink peony accords, and rare black orchid.'
              },
              {
                id: 'craftsmanship',
                icon: Award,
                title: 'Artisanal Craftsmanship',
                text: 'Each flacon is crafted in heavy faceted glass with champagne-gold hardware, hand-inspected and sealed in small batches.'
              },
              {
                id: 'quality',
                icon: Gem,
                title: 'High Concentration',
                text: 'Formulated at 22%–30% Eau de Parfum and Extrait de Parfum concentrations for an unforgettable 8–12 hour sillage.'
              },
              {
                id: 'sustainability',
                icon: Leaf,
                title: 'Conscious Sustainability',
                text: '100% cruelty-free formulations, recyclable glass flacons, and FSC-certified luxury burgundy keepsake packaging.'
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} id={item.id} style={{ background: 'var(--white)', border: '1px solid var(--border-soft)', padding: 28 }}>
                  <Icon size={24} strokeWidth={1.4} color="var(--gold)" style={{ marginBottom: 14 }} />
                  <h3 className="serif" style={{ fontSize: '1.5rem', fontWeight: 500, marginBottom: 10 }}>{item.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--brown-muted)' }}>{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
