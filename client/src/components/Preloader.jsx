import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1950);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="aure-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Loading Aurepetalia Parfums"
        >
          <div className="aure-preloader-inner">
            <motion.div
              className="aure-preloader-logo-wrap"
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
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
              initial={{ opacity: 0, y: 12, letterSpacing: '0.32em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.2em' }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              AUREPETALIA
            </motion.h1>

            <motion.div
              className="aure-preloader-sub"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
            >
              PARFUMS · WHERE FLOWERS BECOME FOREVER
            </motion.div>

            <div className="aure-preloader-bar-track" aria-hidden="true">
              <motion.div
                className="aure-preloader-bar-fill"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
