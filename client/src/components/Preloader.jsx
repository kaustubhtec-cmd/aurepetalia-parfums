import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem('aure_preloader_done');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setVisible(false);
      try { sessionStorage.setItem('aure_preloader_done', '1'); } catch {}
    }, 1250);
    return () => clearTimeout(timer);
  }, [visible]);

  function dismiss() {
    setVisible(false);
    try { sessionStorage.setItem('aure_preloader_done', '1'); } catch {}
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="aure-preloader"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Loading Aurepetalia Parfums"
        >
          <div className="aure-preloader-inner">
            <motion.div
              className="aure-preloader-logo-wrap"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="aure-preloader-glow" />
              <img
                src="/images/aurepetalia-logo.png"
                alt="Aurepetalia Parfume Logo"
                className="aure-preloader-logo"
              />
            </motion.div>

            <motion.h1
              className="aure-preloader-name serif"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15 }}
            >
              AUREPETALIA
            </motion.h1>

            <motion.div
              className="aure-preloader-sub"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              PARFUMS · WHERE FLOWERS BECOME FOREVER
            </motion.div>

            <div className="aure-preloader-bar-track" aria-hidden="true">
              <motion.div
                className="aure-preloader-bar-fill"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.0, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
