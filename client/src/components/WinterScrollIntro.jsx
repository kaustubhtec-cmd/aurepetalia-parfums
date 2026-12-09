import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, Snowflake, Sparkles } from 'lucide-react';

// Multi-depth crystalline snowflakes that swirl and burst as the white bottle materializes
const FLAKES_BACK = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 4.3 + 2) % 98}%`,
  delay: `${(i * 0.45) % 8}s`,
  duration: `${6 + (i % 5) * 1.4}s`,
  size: 4 + (i % 4) * 3,
  blur: i % 3 === 0 ? 1.5 : 0
}));

const FLAKES_BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return {
    dx: Math.round(Math.cos(angle) * (130 + (i % 3) * 55)),
    dy: Math.round(Math.sin(angle) * (110 + (i % 2) * 50)),
    size: 10 + (i % 3) * 6,
    rot: (i * 37) % 360
  };
});

export default function WinterScrollIntro() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // 1. Photorealistic Mountain Dark -> Luminous Snowy White-Ivory Transition (exact Montfort feel)
  const mountainScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.02, 1.12, 1.2]);
  const mountainY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const dayMountainOpacity = useTransform(scrollYProgress, [0.12, 0.48], [0, 1]);

  // 2. Vertical luxury hairline guide lines (signature minimalist editorial touch from video)
  const linesOpacity = useTransform(scrollYProgress, [0.15, 0.35, 0.85, 1], [0, 0.38, 0.38, 0]);

  // 3. Company Name split-reveal across the snowy summit: AUREPETALIA · PARFUMS
  const leftBrandX = useTransform(scrollYProgress, [0.06, 0.34, 0.72], ['-14vw', '0vw', '-4vw']);
  const rightBrandX = useTransform(scrollYProgress, [0.06, 0.34, 0.72], ['14vw', '0vw', '4vw']);
  const brandY = useTransform(scrollYProgress, [0.04, 0.34, 0.65], ['22vh', '-18vh', '-26vh']);
  const brandOpacity = useTransform(scrollYProgress, [0.04, 0.22, 0.74, 0.94], [0, 1, 1, 0]);

  // 4. Swirling Snowflake Cloud & Bottle Emerging Directly Out of the Snowflakes!
  const snowCloudScale = useTransform(scrollYProgress, [0.24, 0.48, 0.75], [0.4, 1.15, 1.5]);
  const snowCloudOpacity = useTransform(scrollYProgress, [0.22, 0.44, 0.72, 0.9], [0, 0.95, 0.5, 0]);

  const bottleY = useTransform(scrollYProgress, [0.3, 0.56, 0.88], ['34vh', '4vh', '-6vh']);
  const bottleScale = useTransform(scrollYProgress, [0.3, 0.56, 0.88], [0.58, 1, 1.08]);
  const bottleBlur = useTransform(scrollYProgress, [0.3, 0.48], ['blur(12px)', 'blur(0px)']);
  const bottleOpacity = useTransform(scrollYProgress, [0.28, 0.5, 0.86, 0.98], [0, 1, 1, 0]);

  // 5. Scroll cue & smooth ivory dissolve into main storefront
  const hintOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);
  const exitVeilOpacity = useTransform(scrollYProgress, [0.85, 1], [0, 1]);

  function skipToMain() {
    const mainEl = document.getElementById('main-storefront');
    if (mainEl) mainEl.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section ref={containerRef} className="winter-scroll-track" aria-label="Aurepetalia Winter Edition Mountain Reveal">
      <div className="winter-sticky-stage" style={{ background: '#070B12' }}>
        {/* LAYER 1: Photorealistic Dark Snowy Mountain Peak */}
        <motion.img
          src="/images/winter-mountain.jpg"
          alt="Snow-capped alpine mountain at night"
          className="winter-photo-layer"
          style={{ scale: mountainScale, y: mountainY }}
        />

        {/* LAYER 2: Photorealistic Luminous Snowy-Mist Daytime Mountain (Crossfades on Scroll) */}
        <motion.img
          src="/images/winter-mountain-day.jpg"
          alt="Luminous snow-mist alpine mountain"
          className="winter-photo-layer"
          style={{ scale: mountainScale, y: mountainY, opacity: dayMountainOpacity }}
        />

        {/* Subtle Dark-to-Bright Readability Scrim */}
        <motion.div
          className="winter-mist-scrim"
          style={{ opacity: dayMountainOpacity }}
          aria-hidden="true"
        />

        {/* Editorial Vertical Hairlines (like the reference video) */}
        <motion.div className="winter-editorial-lines" style={{ opacity: linesOpacity }} aria-hidden="true">
          <span /><span /><span /><span />
        </motion.div>

        {/* Continuous Falling 3D Snowflakes */}
        <div className="winter-snow-layer" aria-hidden="true">
          {FLAKES_BACK.map((f, idx) => (
            <span
              key={idx}
              className="winter-flake"
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                filter: f.blur ? `blur(${f.blur}px)` : 'none',
                animationDelay: f.delay,
                animationDuration: f.duration
              }}
            />
          ))}
        </div>

        {/* LAYER 3: Split Wide-Tracked Company Name Emerging Over the Mountain Summit */}
        <motion.div
          className="winter-brand-split"
          style={{ y: brandY, opacity: brandOpacity }}
        >
          <div className="winter-brand-eyebrow-dark">
            <Snowflake size={13} /> WINTER EDITION · UNISEX HAUTE PARFUMERIE
          </div>
          <div className="winter-split-row serif">
            <motion.span style={{ x: leftBrandX }}>AUREPETALIA</motion.span>
            <span className="winter-split-dot">·</span>
            <motion.span style={{ x: rightBrandX }}>PARFUMS</motion.span>
          </div>
        </motion.div>

        {/* LAYER 4: Crystalline Snowflake Burst Cloud Around the Emerging Bottle */}
        <motion.div
          className="winter-flake-burst"
          style={{ scale: snowCloudScale, opacity: snowCloudOpacity }}
          aria-hidden="true"
        >
          {FLAKES_BURST.map((fb, idx) => (
            <Snowflake
              key={idx}
              size={fb.size}
              strokeWidth={1.3}
              className="winter-crystal-flake"
              style={{
                transform: `translate(${fb.dx}px, ${fb.dy}px) rotate(${fb.rot}deg)`
              }}
            />
          ))}
        </motion.div>

        {/* LAYER 5: White Winter Edition Unisex Bottle Emerging Directly Out of the Snowflakes */}
        <motion.div
          className="winter-bottle-stage"
          style={{ y: bottleY, scale: bottleScale, opacity: bottleOpacity, filter: bottleBlur }}
        >
          <div className="winter-bottle-showcase">
            <div className="winter-bottle-halo" />
            <div className="winter-bottle-visual">
              <img
                src="/images/bottle-glacier-blanc.jpg"
                alt="Aurepetalia Glacier Blanc — White Winter Edition Unisex Perfume"
                className="winter-bottle-img-clean"
              />
            </div>

            <div className="winter-bottle-copy">
              <div className="winter-badge">
                <Sparkles size={12} /> WINTER EDITION · UNISEX
              </div>
              <h3 className="serif">GLACIER BLANC</h3>
              <p>
                Born from alpine snow crystals — Glacial Ice Accord, White Iris, Snow-Dusted Cedar &amp; Frosted Musk.
              </p>
              <div className="winter-bottle-actions">
                <Link to="/product/glacier-blanc" className="btn-primary">
                  Shop Glacier Blanc · ₹3,499
                </Link>
                <button type="button" className="btn-outline" onClick={skipToMain}>
                  Enter Aurepetalia ↓
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Initial Scroll Prompt */}
        <motion.div className="winter-scroll-hint" style={{ opacity: hintOpacity }}>
          <span>Scroll Down to Unveil the Winter Edition</span>
          <ChevronDown size={18} className="winter-bounce" />
        </motion.div>

        {/* Skip Intro Button */}
        <button type="button" className="winter-skip-btn" onClick={skipToMain}>
          Skip Intro ↓
        </button>

        {/* Seamless Dissolve into Main Storefront */}
        <motion.div className="winter-exit-veil" style={{ opacity: exitVeilOpacity }} />
      </div>
    </section>
  );
}
