import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ light = false, compact = false }) {
  return (
    <Link
      to="/"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        textDecoration: 'none'
      }}
      aria-label="Aurepetalia Parfume Home"
    >
      <img
        src="/images/aurepetalia-logo.png"
        alt="Aurepetalia Parfume — Fragrances Beyond Time"
        style={{
          height: compact ? 54 : light ? 76 : 64,
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
          filter: light
            ? 'brightness(1.18) drop-shadow(0 2px 10px rgba(201, 163, 106, 0.28))'
            : 'drop-shadow(0 1px 2px rgba(52, 32, 29, 0.08))'
        }}
      />
    </Link>
  );
}
