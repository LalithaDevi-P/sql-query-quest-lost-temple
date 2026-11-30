import React from 'react';

export default function Explorer({
  isWalking = false,
  facing = 'right',
  size = 64,
  className = '',
}) {
  return (
    <div
      className={`explorer-avatar ${isWalking ? 'explorer-avatar--walking' : 'explorer-avatar--idle'} ${
        facing === 'left' ? 'explorer-avatar--left' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      aria-label="Temple Explorer"
    >
      <div className="explorer-aura" />
      <svg viewBox="0 0 80 88" className="explorer-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff3b0" stopOpacity="1" />
            <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cloakGrad" x1="20" y1="36" x2="54" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#925e28" />
            <stop offset="100%" stopColor="#4a2b12" />
          </linearGradient>
          <linearGradient id="hatGrad" x1="16" y1="10" x2="58" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#b8843b" />
            <stop offset="100%" stopColor="#5e3b17" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="38" cy="82" rx="18" ry="4.5" fill="rgba(0,0,0,0.65)" />

        {/* Lantern Radiant Halo */}
        <circle cx="64" cy="48" r="17" fill="url(#lanternGlow)" className="explorer-lantern-halo" />

        {/* Legs */}
        <g className="explorer-legs">
          <rect x="29" y="64" width="7" height="16" rx="3" fill="#2c1d12" stroke="#8c5a2b" strokeWidth="1" />
          <rect x="40" y="64" width="7" height="16" rx="3" fill="#23160d" stroke="#8c5a2b" strokeWidth="1" />
        </g>

        {/* Explorer Cloak & Tunic */}
        <path
          d="M24 38 C24 34, 52 34, 52 38 L56 66 C56 68, 20 68, 20 66 Z"
          fill="url(#cloakGrad)"
          stroke="#d4af37"
          strokeWidth="1.4"
        />

        {/* Golden Satchel Strap */}
        <path d="M27 37 L49 62" stroke="#f3d27a" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="43" y="55" width="9" height="10" rx="2" fill="#6b421f" stroke="#d4af37" strokeWidth="1.2" />

        {/* Head */}
        <circle cx="38" cy="27" r="10.5" fill="#e6be98" stroke="#5c3a1e" strokeWidth="1.2" />
        {/* Eyes */}
        <circle cx="41.5" cy="26.5" r="1.4" fill="#1c1209" />
        <circle cx="35.5" cy="26.5" r="1.3" fill="#1c1209" />

        {/* Explorer Wide-Brim Hat */}
        <ellipse cx="38" cy="19.5" rx="18" ry="4.2" fill="url(#hatGrad)" stroke="#d4af37" strokeWidth="1.2" />
        <path
          d="M26 19 C27 10, 49 10, 50 19 Z"
          fill="url(#hatGrad)"
          stroke="#d4af37"
          strokeWidth="1.2"
        />
        <path d="M27.5 16.5 L48.5 16.5" stroke="#f3d27a" strokeWidth="2" />

        {/* Arm holding Torch / Golden Lantern */}
        <path d="M48 42 L61 46" stroke="#7a4c21" strokeWidth="4.5" strokeLinecap="round" />
        {/* Lantern Handle & Frame */}
        <rect x="59.5" y="42" width="9" height="12" rx="3" fill="#1a1208" stroke="#f3d27a" strokeWidth="1.5" />
        <circle cx="64" cy="48" r="3.2" fill="#fff7cc" />
      </svg>
    </div>
  );
}
