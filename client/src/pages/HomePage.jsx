import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Sparkles,
  Clock,
  Flower2,
  Gift,
  Award,
  Leaf,
  Gem,
  Shield,
  ChevronLeft,
  ChevronRight,
  Star,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import SectionHeading from '../components/SectionHeading';
import ProductCard from '../components/ProductCard';
import PerfumeAdBanner from '../components/PerfumeAdBanner';
import WinterScrollIntro from '../components/WinterScrollIntro';

const SAMPLE_TESTIMONIALS = [
  {
    id: 1,
    name: 'Ananya S.',
    initials: 'AS',
    city: 'Mumbai',
    quote:
      'Aurepetalia Parfums is pure floral poetry. Rose Éternelle feels sophisticated, warm, and lingers effortlessly from morning to evening.'
  },
  {
    id: 2,
    name: 'Meera K.',
    initials: 'MK',
    city: 'Bengaluru',
    quote:
      'The craftsmanship in every heavy glass bottle is extraordinary. Peony Blush smells like a sunlit botanical garden in full bloom.'
  },
  {
    id: 3,
    name: 'Rhea D.',
    initials: 'RD',
    city: 'New Delhi',
    quote:
      'I finally found my signature fragrance in Orchid Noir. Rich, rare, and captivating—and the luxury burgundy gift wrapping is unforgettable.'
  },
  {
    id: 4,
    name: 'Diya V.',
    initials: 'DV',
    city: 'Hyderabad',
    quote:
      'Jasmine Aurelle balances luminous white flowers with creamy sandalwood in the most graceful way. Truly an international luxury experience.'
  },
  {
    id: 5,
    name: 'Kavya M.',
    initials: 'KM',
    city: 'Pune',
    quote:
      'Lavender Mist is serene and velvety, never sharp. The complimentary sample included with my order was such a thoughtful luxury touch.'
  }
];

const PETALS = [
  { left: '8%', delay: '0s', duration: '14s' },
  { left: '22%', delay: '3.5s', duration: '17s' },
  { left: '41%', delay: '7s', duration: '15s' },
  { left: '66%', delay: '2s', duration: '18s' },
  { left: '84%', delay: '5.5s', duration: '16s' }
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [womenProducts, setWomenProducts] = useState([]);
  const [menProducts, setMenProducts] = useState([]);
  const [activeGenderTab, setActiveGenderTab] = useState('women');
  const [collections, setCollections] = useState([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [nlStatus, setNlStatus] = useState({ type: '', text: '' });
  const [nlLoading, setNlLoading] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [cinemaPlaying, setCinemaPlaying] = useState(true);
  const [cinemaMuted, setCinemaMuted] = useState(false);
  const videoRef = useRef(null);
  const cinemaRef = useRef(null);

  useEffect(() => {
    const vid = cinemaRef.current;
    if (!vid) return;
    vid.muted = false;
    vid.volume = 1;
    vid.play().catch(() => {
      vid.muted = true;
      setCinemaMuted(true);
      vid.play().catch(() => {});
    });
  }, []);

  function toggleCinemaAudio() {
    const vid = cinemaRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    vid.volume = 1;
    setCinemaMuted(vid.muted);
    if (vid.paused) {
      vid.play().catch(() => {});
      setCinemaPlaying(true);
    }
  }

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, 50]);

  function toggleHeroVideo() {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      vid.pause();
      setVideoPlaying(false);
    }
  }

  function toggleCinemaVideo() {
    const vid = cinemaRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setCinemaPlaying(true);
    } else {
      vid.pause();
      setCinemaPlaying(false);
    }
  }

  useEffect(() => {
    apiFetch('/api/products?featured=true')
      .then((d) => setFeatured(d.products || []))
      .catch(() => {});
    apiFetch('/api/products?gender=women')
      .then((d) => setWomenProducts((d.products || []).filter((p) => !p.is_gift_set).slice(0, 5)))
      .catch(() => {});
    apiFetch('/api/products?gender=men')
      .then((d) => setMenProducts((d.products || []).filter((p) => !p.is_gift_set).slice(0, 5)))
      .catch(() => {});
    apiFetch('/api/products/collections')
      .then((d) => setCollections(d.collections || []))
      .catch(() => {});
  }, []);

  const visibleTestimonials = [0, 1, 2].map(
    (offset) => SAMPLE_TESTIMONIALS[(slideIdx + offset) % SAMPLE_TESTIMONIALS.length]
  );

  async function handleNewsletter(e) {
    e.preventDefault();
    setNlStatus({ type: '', text: '' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setNlStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    setNlLoading(true);
    try {
      const data = await apiFetch('/api/engage/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() })
      });
      setNlStatus({ type: 'success', text: data.message });
      setEmail('');
    } catch (err) {
      setNlStatus({ type: 'error', text: err.message });
    } finally {
      setNlLoading(false);
    }
  }

  return (
    <div>
      {/* 0. SCROLL-DRIVEN WINTER EDITION MOUNTAIN INTRO ANIMATION */}
      <WinterScrollIntro />

      {/* 1. HERO SECTION — CINEMATIC VIDEO BACKDROP */}
      <section id="main-storefront" className="hero-section">
        <div className="hero-bg-wrap">
          <motion.div className="hero-media-parallax" style={{ y: heroY }}>
            <video
              ref={videoRef}
              className="hero-bg-video"
              src="/videos/hero-film.mp4"
              poster="/images/hero-banner.jpg"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            />
          </motion.div>
          <div className="hero-overlay hero-overlay-cinema" />
          <div className="petal-layer" aria-hidden="true">
            {PETALS.map((p, idx) => (
              <span
                key={idx}
                className="petal"
                style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }}
              />
            ))}
          </div>

          <div className="container">
            <motion.div
              className="hero-content"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="eyebrow">CRAFTED TO CAPTIVATE</div>
              <h1 className="hero-title">
                Every Flower Has a Story. Every Scent Leaves a Memory.
              </h1>
              <p className="hero-desc">
                Discover extraordinary fragrances inspired by the timeless beauty of nature.
                Experience elegance, femininity, and unforgettable luxury in every drop.
              </p>
              <div className="hero-actions">
                <Link to="/shop" className="btn-primary">
                  Discover the Collection
                </Link>
                <Link to="/story" className="btn-outline">
                  Explore Our Story
                </Link>
              </div>
            </motion.div>
          </div>

          <button
            type="button"
            className="hero-video-toggle"
            onClick={toggleHeroVideo}
            aria-label={videoPlaying ? 'Pause background film' : 'Play background film'}
          >
            {videoPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{videoPlaying ? 'Pause Film' : 'Play Film'}</span>
          </button>
        </div>

        {/* 2. BRAND FEATURES STRIP */}
        <div className="features-strip">
          <div className="container">
            <div className="features-grid">
              {[
                { icon: Sparkles, label: 'Premium Ingredients' },
                { icon: Clock, label: 'Long-Lasting Fragrance' },
                { icon: Flower2, label: 'Inspired by Nature' },
                { icon: Gift, label: 'Luxury Packaging' }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="feature-item">
                    <Icon size={20} strokeWidth={1.4} className="feature-icon" />
                    <span className="feature-label">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SHOP BY COLLECTION */}
      <section className="section-pad">
        <div className="container">
          <SectionHeading title="Shop by Collection" />
          <div className="collections-grid">
            {collections.map((col, idx) => (
              <motion.div
                key={col.slug}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
              >
                <Link to={`/collections/${col.slug}`} className="collection-card">
                  <img src={col.image} alt={col.name} loading="lazy" />
                  <div className="collection-card-body">
                    <h3>{col.name}</h3>
                    <p>{col.tagline}</p>
                    <span className="btn-ghost-light">Shop Now</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED FRAGRANCES */}
      <section className="section-pad" style={{ paddingTop: 12 }}>
        <div className="container">
          <SectionHeading title="Featured Fragrances" />
          <div className="featured-grid">
            {featured.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 34 }}>
            <Link
              to="/shop"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.76rem',
                fontWeight: 600,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--burgundy)'
              }}
            >
              View All Fragrances <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4B. FOR HER & FOR HIM — LUXURY MEN & WOMEN SHOWCASE */}
      <section className="section-pad" style={{ background: 'var(--blush-pale)', borderTop: '1px solid var(--border-soft)', borderBottom: '1px solid var(--border-soft)' }}>
        <div className="container">
          <SectionHeading
            title="For Her & For Him"
            subtitle="Distinct olfactory wardrobes crafted for timeless feminine radiance and bold masculine elegance."
          />

          {/* Editorial Dual Banners — User Campaign Artwork */}
          <div className="gender-banner-grid">
            <Link to="/women" className="gender-card gender-campaign-card">
              <img src="/images/campaign-women.jpg" alt="Aurepetalia For Her — More Than a Fragrance, A Feeling" loading="lazy" />
              <div className="gender-campaign-pill">Explore For Her →</div>
            </Link>

            <Link to="/men" className="gender-card gender-campaign-card">
              <img src="/images/campaign-men.jpg" alt="Aurepetalia For Him — Wear The Extraordinary" loading="lazy" />
              <div className="gender-campaign-pill">Explore For Him →</div>
            </Link>
          </div>

          {/* Interactive Women / Men Product Switcher */}
          <div className="gender-tabs" role="tablist" aria-label="Filter showcase by gender">
            <button
              type="button"
              role="tab"
              aria-selected={activeGenderTab === 'women'}
              className={`gender-tab-btn ${activeGenderTab === 'women' ? 'active' : ''}`}
              onClick={() => setActiveGenderTab('women')}
            >
              For Her · Women&apos;s Collection ({womenProducts.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeGenderTab === 'men'}
              className={`gender-tab-btn ${activeGenderTab === 'men' ? 'active' : ''}`}
              onClick={() => setActiveGenderTab('men')}
            >
              For Him · Men&apos;s Collection ({menProducts.length})
            </button>
          </div>

          <div className="featured-grid">
            {(activeGenderTab === 'women' ? womenProducts : menProducts).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to={activeGenderTab === 'women' ? '/women' : '/men'} className="btn-outline">
              Shop All {activeGenderTab === 'women' ? "Women's" : "Men's"} Fragrances <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4C. AESTHETIC LUXURY FILM SHOWCASE */}
      <section className="cinema-showcase">
        <div className="container">
          <div className="cinema-frame">
            <video
              ref={cinemaRef}
              src="/videos/aurepetalia-ad.mp4"
              poster="/images/campaign-women.jpg"
              autoPlay
              loop
              muted={cinemaMuted}
              playsInline
              className="cinema-video"
            />
            <div className="cinema-scrim" />
            <div className="cinema-content">
              <div className="eyebrow" style={{ color: 'var(--gold-light)' }}>AUREPETALIA OFFICIAL CAMPAIGN FILM</div>
              <h2 className="serif">Where Petals Meet Eternity.</h2>
              <p>
                Experience the luxury film of sunlit blossoms, hand-harvested essences, and
                jewel-cut glass flacons crafted for both Him and Her.
              </p>
              <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/women" className="btn-ivory">Shop For Her</Link>
                <Link to="/men" className="btn-ghost-light" style={{ padding: '13px 26px', fontSize: '0.72rem' }}>
                  Shop For Him
                </Link>
              </div>
            </div>
            <div style={{ position: 'absolute', right: 24, bottom: 20, zIndex: 4, display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="hero-video-toggle"
                style={{ position: 'static' }}
                onClick={toggleCinemaAudio}
                aria-label={cinemaMuted ? 'Unmute campaign film' : 'Mute campaign film'}
              >
                {cinemaMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                <span>{cinemaMuted ? 'Enable Sound' : 'Sound On'}</span>
              </button>
              <button
                type="button"
                className="hero-video-toggle"
                style={{ position: 'static' }}
                onClick={toggleCinemaVideo}
                aria-label={cinemaPlaying ? 'Pause atelier film' : 'Play atelier film'}
              >
                {cinemaPlaying ? <Pause size={13} /> : <Play size={13} />}
                <span>{cinemaPlaying ? 'Pause Film' : 'Play Film'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4D. LUXURY PERFUME ADVERTISEMENT CAMPAIGN */}
      <PerfumeAdBanner variant="home" />

      {/* 5. OUR STORY SECTION */}
      <section className="story-section">
        <div className="container">
          <div className="story-split">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7 }}
            >
              <div className="eyebrow">OUR STORY</div>
              <h2 className="story-heading">The Beauty of Nature, Captured in Every Drop.</h2>
              <p className="story-text">
                At Aurepetalia Parfums, we believe that every flower carries an emotion and every
                fragrance tells a story. Inspired by nature&apos;s most beautiful blossoms, we
                create extraordinary fragrances that celebrate elegance, individuality and timeless
                beauty.
              </p>
              <Link to="/story" className="btn-primary">
                Discover Our Story
              </Link>
            </motion.div>

            <motion.div
              className="story-image-wrap"
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7 }}
            >
              <img
                src="/images/story-flatlay.jpg"
                alt="Aurepetalia Parfums editorial flat-lay with roses, petals, and vanilla"
                loading="lazy"
              />
            </motion.div>
          </div>

          <div className="story-values">
            {[
              {
                icon: Gem,
                title: 'Carefully Selected Ingredients',
                desc: 'Rare Damask roses, Sambac jasmine, and responsibly harvested botanicals.'
              },
              {
                icon: Leaf,
                title: 'Inspired by Nature',
                desc: 'Every accord honours the living aroma of petals blooming at golden hour.'
              },
              {
                icon: Award,
                title: 'Elegant Craftsmanship',
                desc: 'Small-batch maceration and jewel-cut glass flacons finished in champagne gold.'
              },
              {
                icon: Shield,
                title: 'Timeless Quality',
                desc: 'High-concentration Eau de Parfum and Extrait formulas made to linger gracefully.'
              }
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="story-value-item">
                  <Icon size={22} strokeWidth={1.4} className="story-value-icon" />
                  <div>
                    <h4>{val.title}</h4>
                    <p>{val.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SPECIAL OFFER BANNER */}
      <section className="promo-banner-section">
        <div className="container">
          <motion.div
            className="promo-banner"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
          >
            <div className="promo-big">
              20% <small>OFF</small>
            </div>
            <div className="promo-divider" />
            <div className="promo-copy">
              <h3>A Little Luxury, Just for You.</h3>
              <p>
                Enjoy 20% off your first order and discover your signature fragrance. Use code{' '}
                <strong style={{ color: 'var(--gold-light)', letterSpacing: '0.1em' }}>FIRST20</strong> at checkout.
              </p>
            </div>
            <div>
              <Link to="/shop" className="btn-ivory">
                Shop the Offer
              </Link>
            </div>

            <svg className="promo-floral-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
              <path
                d="M60 10C72 34 86 48 110 60C86 72 72 86 60 110C48 86 34 72 10 60C34 48 48 34 60 10Z"
                stroke="#DFC397"
                strokeWidth="1.2"
              />
              <circle cx="60" cy="60" r="16" stroke="#DFC397" strokeWidth="1" />
            </svg>
          </motion.div>
        </div>
      </section>

      {/* 7. CUSTOMER TESTIMONIALS */}
      <section className="section-pad">
        <div className="container">
          <SectionHeading
            title="Loved by Our Customers"
            subtitle="Illustrative sample reviews shown for demonstration until verified customer reviews are collected."
          />

          <div className="testimonials-wrap">
            <button
              className="carousel-arrow"
              onClick={() =>
                setSlideIdx((i) => (i - 1 + SAMPLE_TESTIMONIALS.length) % SAMPLE_TESTIMONIALS.length)
              }
              aria-label="Previous testimonials"
              type="button"
            >
              <ChevronLeft size={19} />
            </button>

            <div className="testimonials-grid">
              {visibleTestimonials.map((t) => (
                <article key={t.id} className="testimonial-card">
                  <div>
                    <div className="testimonial-top">
                      <span className="quote-mark">“</span>
                      <div style={{ display: 'flex', gap: 2 }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={13} fill="#C9A36A" stroke="#C9A36A" />
                        ))}
                      </div>
                    </div>
                    <p className="testimonial-text">&ldquo;{t.quote}&rdquo;</p>
                  </div>

                  <div className="testimonial-author">
                    <div className="author-avatar">{t.initials}</div>
                    <div>
                      <div className="author-name">{t.name}</div>
                      <div className="author-meta">{t.city} · Sample Review</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <button
              className="carousel-arrow"
              onClick={() => setSlideIdx((i) => (i + 1) % SAMPLE_TESTIMONIALS.length)}
              aria-label="Next testimonials"
              type="button"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      </section>

      {/* 8. NEWSLETTER */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-inner">
            <div className="newsletter-floral">
              <img src="/images/newsletter-peonies.jpg" alt="Soft pink peonies" loading="lazy" />
            </div>

            <div className="newsletter-copy">
              <h3>A World of Fragrance Awaits.</h3>
              <p>
                Join our fragrance community for exclusive offers, new arrivals and beautiful surprises.
              </p>
            </div>

            <div>
              <form className="newsletter-form" onSubmit={handleNewsletter} noValidate>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                  required
                />
                <button type="submit" disabled={nlLoading}>
                  {nlLoading ? 'Joining...' : 'Sign Me Up'}
                </button>
              </form>
              {nlStatus.text && (
                <div
                  style={{
                    marginTop: 10,
                    fontSize: '0.78rem',
                    color: nlStatus.type === 'error' ? '#FFD0D0' : 'var(--gold-light)'
                  }}
                >
                  {nlStatus.text}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
