import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ light = false, compact = false, variant = 'image' }) {
  if (variant === 'wordmark') {
    const primary = light ? '#FFF9F3' : '#34201D';
    const accent = light ? '#DFC397' : '#C9A36A';
    return (
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          lineHeight: 1,
          textDecoration: 'none'
        }}
        aria-label="Aurepetalia Parfums Home"
      >
        <span
          className="serif"
          style={{
            fontSize: compact ? '1.45rem' : '2.05rem',
            fontWeight: 500,
            letterSpacing: '0.14em',
            color: primary,
            paddingLeft: '0.14em'
          }}
        >
          AUREPETALIA
        </span>
        <span
          style={{
            fontSize: '0.58rem',
            fontWeight: 500,
            letterSpacing: '0.44em',
            color: accent,
            marginTop: 4,
            paddingLeft: '0.44em'
          }}
        >
          PARFUMS
        </span>
      </Link>
    );
  }

  return (
    <Link
      to="/"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        textDecoration: 'none',
        flexShrink: 0
      }}
      aria-label="Aurepetalia Parfume Home"
    >
      <img
        src="/images/aurepetalia-logo.png"
        alt="Aurepetalia Parfume — Fragrances Beyond Time"
        style={{
          height: compact ? 48 : light ? 74 : 56,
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
