import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Volume2, Sparkles } from 'lucide-react';

export default function FloatingAdPlayer() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const videoRef = useRef(null);
  const [needsTapForAudio, setNeedsTapForAudio] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const vid = videoRef.current;
    if (!vid) return;

    vid.loop = true;
    vid.volume = 1;
    vid.muted = false;

    const tryUnmutedPlay = () => {
      if (!vid) return;
      vid.muted = false;
      vid.volume = 1;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setNeedsTapForAudio(false);
          })
          .catch(() => {
            // Browser blocked unmuted autoplay before first user gesture:
            // keep looping visually and unmute automatically on first interaction
            vid.muted = true;
            vid.play().catch(() => {});
            setNeedsTapForAudio(true);
          });
      }
    };

    tryUnmutedPlay();

    const unlockAudio = () => {
      if (!vid) return;
      if (vid.muted || vid.paused) {
        vid.muted = false;
        vid.volume = 1;
        vid.play()
          .then(() => setNeedsTapForAudio(false))
          .catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, [isHome]);

  if (!isHome) return null;

  function handleActivateSound() {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = false;
    vid.volume = 1;
    vid.play()
      .then(() => setNeedsTapForAudio(false))
      .catch(() => {});
  }

  return (
    <aside className="floating-ad-widget" aria-label="Aurepetalia Parfums Luxury Campaign Film">
      <div className="floating-ad-header">
        <span>
          <Sparkles size={11} /> AUREPETALIA FILM
        </span>
        <span className="floating-ad-live">
          <Volume2 size={12} /> AUDIO ON
        </span>
      </div>

      <div className="floating-ad-video-wrap" onClick={handleActivateSound}>
        <video
          ref={videoRef}
          src="/videos/aurepetalia-ad.mp4"
          poster="/images/campaign-women.jpg"
          autoPlay
          loop
          playsInline
          preload="auto"
          className="floating-ad-video"
        />
        {needsTapForAudio && (
          <button type="button" className="floating-ad-sound-cta" onClick={handleActivateSound}>
            <Volume2 size={13} /> Tap to Enable Sound
          </button>
        )}
      </div>

      <div className="floating-ad-footer">
        <Link to="/women">For Her</Link>
        <span>·</span>
        <Link to="/men">For Him</Link>
        <span>·</span>
        <Link to="/shop" className="floating-ad-shop">Shop Now →</Link>
      </div>
    </aside>
  );
}
