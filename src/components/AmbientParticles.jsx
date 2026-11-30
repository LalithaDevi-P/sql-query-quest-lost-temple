import React, { useMemo } from 'react';

const FLOATING_DBS = [
  { id: 0, left: '8%', top: '18%', size: 46, delay: '0s', duration: '11s', label: 'SQL' },
  { id: 1, left: '86%', top: '24%', size: 52, delay: '1.8s', duration: '13s', label: 'DB' },
  { id: 2, left: '14%', top: '68%', size: 42, delay: '3.2s', duration: '12s', label: 'TBL' },
  { id: 3, left: '82%', top: '72%', size: 48, delay: '0.9s', duration: '14s', label: 'SQL' },
  { id: 4, left: '48%', top: '12%', size: 38, delay: '2.4s', duration: '10.5s', label: 'KEY' },
];

const SQL_STARS = [
  { id: 0, left: '22%', top: '20%', glyph: '✦', delay: '0.2s', duration: '3.2s' },
  { id: 1, left: '74%', top: '16%', glyph: '✧', delay: '1.1s', duration: '3.8s' },
  { id: 2, left: '30%', top: '52%', glyph: '★', delay: '2.0s', duration: '4.2s' },
  { id: 3, left: '68%', top: '46%', glyph: '✦', delay: '0.7s', duration: '3.5s' },
  { id: 4, left: '18%', top: '84%', glyph: '✧', delay: '1.6s', duration: '3.9s' },
  { id: 5, left: '88%', top: '56%', glyph: '✦', delay: '2.7s', duration: '4.1s' },
  { id: 6, left: '54%', top: '78%', glyph: '✧', delay: '1.3s', duration: '3.4s' },
  { id: 7, left: '41%', top: '30%', glyph: '✦', delay: '2.9s', duration: '3.7s' },
];

const GOLDEN_DROPS = [
  { id: 0, left: '11%', delay: '0s', duration: '4.6s', scale: 1.0 },
  { id: 1, left: '25%', delay: '1.4s', duration: '5.2s', scale: 0.85 },
  { id: 2, left: '38%', delay: '2.7s', duration: '4.9s', scale: 1.1 },
  { id: 3, left: '52%', delay: '0.8s', duration: '5.5s', scale: 0.9 },
  { id: 4, left: '65%', delay: '3.1s', duration: '4.7s', scale: 1.05 },
  { id: 5, left: '78%', delay: '1.9s', duration: '5.1s', scale: 0.95 },
  { id: 6, left: '91%', delay: '0.5s', duration: '4.8s', scale: 1.0 },
];

export default function AmbientParticles({ count = 28, burst = false }) {
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 37.3 + 11) % 100}%`,
      size: (i % 4) + 2,
      delay: `${((i * 1.37) % 8).toFixed(2)}s`,
      duration: `${(7 + (i % 7) * 1.4).toFixed(2)}s`,
      opacity: (0.25 + (i % 5) * 0.14).toFixed(2),
    }));
  }, [count]);

  return (
    <div className={`ambient-particles ${burst ? 'ambient-particles--burst' : ''}`} aria-hidden="true">
      {/* Drifting Golden Temple Mist */}
      <div className="ambient-mist ambient-mist--one" />
      <div className="ambient-mist ambient-mist--two" />

      {/* Rotating Ancient Arcane Astrolabe Rings */}
      <div className="arcane-ring arcane-ring--outer" />
      <div className="arcane-ring arcane-ring--inner" />

      {/* Floating Golden SQL Database Cylinders */}
      {FLOATING_DBS.map((db) => (
        <div
          key={`db-${db.id}`}
          className="floating-sql-db"
          style={{
            left: db.left,
            top: db.top,
            width: `${db.size}px`,
            animationDelay: db.delay,
            animationDuration: db.duration,
          }}
        >
          <svg viewBox="0 0 54 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id={`floatGold-${db.id}`} x1="6" y1="6" x2="48" y2="58" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#d4af37" />
                <stop offset="100%" stopColor="#855817" />
              </linearGradient>
            </defs>
            <path
              d="M7 16 L7 48 C7 55, 47 55, 47 48 L47 16"
              fill="rgba(26, 18, 9, 0.72)"
              stroke={`url(#floatGold-${db.id})`}
              strokeWidth="2.2"
            />
            <ellipse
              cx="27"
              cy="16"
              rx="20"
              ry="7.5"
              fill="rgba(54, 38, 18, 0.85)"
              stroke="#fde047"
              strokeWidth="2"
            />
            <path d="M7 28 C7 35, 47 35, 47 28" stroke="#d4af37" strokeWidth="1.5" />
            <path d="M7 39 C7 46, 47 46, 47 39" stroke="#d4af37" strokeWidth="1.5" />
            <text
              x="27"
              y="45"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="9"
              fontFamily="Space Mono, monospace"
              fontWeight="700"
            >
              {db.label}
            </text>
          </svg>
        </div>
      ))}

      {/* Shimmering Golden SQL Stars */}
      {SQL_STARS.map((star) => (
        <span
          key={`sql-star-${star.id}`}
          className="sql-star-glyph"
          style={{
            left: star.left,
            top: star.top,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        >
          {star.glyph}
        </span>
      ))}

      {/* Falling Golden Drops in the Background */}
      {GOLDEN_DROPS.map((drop) => (
        <span
          key={`gold-drop-${drop.id}`}
          className="golden-bg-drop"
          style={{
            left: drop.left,
            animationDelay: drop.delay,
            animationDuration: drop.duration,
            transform: `scale(${drop.scale})`,
          }}
        />
      ))}

      {/* Rising Golden Embers */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="gold-particle"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            '--particle-opacity': p.opacity,
          }}
        />
      ))}
    </div>
  );
}
