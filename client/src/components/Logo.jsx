import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ light = false, compact = false }) {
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <svg
          width={compact ? 20 : 24}
          height={compact ? 20 : 24}
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 3C20.5 9.5 26.5 13 33 18C26.5 23 20.5 26.5 18 33C15.5 26.5 9.5 23 3 18C9.5 13 15.5 9.5 18 3Z"
            stroke={accent}
            strokeWidth="1.2"
          />
          <path
            d="M18 8C19.8 12.2 23.8 14.5 28 18C23.8 21.5 19.8 23.8 18 28C16.2 23.8 12.2 21.5 8 18C12.2 14.5 16.2 12.2 18 8Z"
            fill={accent}
            fillOpacity="0.18"
            stroke={accent}
            strokeWidth="0.9"
          />
          <circle cx="18" cy="18" r="2.2" fill={accent} />
        </svg>
        <span
          className="serif"
          style={{
            fontSize: compact ? '1.45rem' : '1.92rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            color: primary
          }}
        >
          AUREPETALIA
        </span>
      </div>
      <span
        style={{
          fontSize: '0.58rem',
          fontWeight: 500,
          letterSpacing: '0.42em',
          color: accent,
          marginTop: 3,
          paddingLeft: '0.42em'
        }}
      >
        PARFUMS
      </span>
    </Link>
  );
}
