import React, { useState } from 'react';
import { Lock, CheckCircle2, Sparkles } from 'lucide-react';

export default function TempleDoor({
  challenge,
  side, // 'left' | 'right'
  status, // 'locked' | 'active' | 'opening' | 'completed'
  onSelect,
  style,
}) {
  const [lockedShake, setLockedShake] = useState(false);

  const handleClick = () => {
    if (status === 'locked') {
      setLockedShake(true);
      setTimeout(() => setLockedShake(false), 550);
      return;
    }
    onSelect(challenge.id);
  };

  const isOpen = status === 'opening' || status === 'completed';

  return (
    <div
      className={`map-door-node map-door-node--${side} map-door-node--${status} ${
        lockedShake ? 'map-door-node--shake' : ''
      }`}
      style={style}
    >
      <button
        type="button"
        className="temple-door-btn"
        onClick={handleClick}
        aria-label={`Gate ${challenge.id} (${status})`}
        aria-disabled={status === 'locked'}
      >
        {/* Active Pulsing Halo */}
        {status === 'active' && <span className="door-active-halo" aria-hidden="true" />}

        {/* Opening Golden Light Burst */}
        {status === 'opening' && <span className="door-light-burst" aria-hidden="true" />}

        {/* Ornate Stone Door Archway */}
        <div className="door-arch">
          {/* Interior Golden Light when open */}
          <div className={`door-inner-glow ${isOpen ? 'door-inner-glow--lit' : ''}`} />

          {/* Left & Right Carved Stone Door Leaves */}
          <div className={`door-leaf door-leaf--left ${isOpen ? 'door-leaf--open' : ''}`}>
            <span className="door-carving" />
          </div>
          <div className={`door-leaf door-leaf--right ${isOpen ? 'door-leaf--open' : ''}`}>
            <span className="door-carving" />
          </div>

          {/* Center Seal Emblem */}
          <div className="door-center-seal">
            {status === 'locked' && <Lock size={17} />}
            {status === 'active' && <Sparkles size={18} className="seal-pulse" />}
            {(status === 'completed' || status === 'opening') && <CheckCircle2 size={18} />}
          </div>

          {/* Door Number Crest */}
          <div className="door-number-crest">
            <span>{challenge.roman}</span>
          </div>
        </div>

        {/* Minimal Door Label (NO SQL question or description shown on map) */}
        <div className="door-caption">
          <span className="door-gate-num">GATE {challenge.id}</span>
          <span className="door-state-tag">
            {status === 'locked' && 'SEALED'}
            {status === 'active' && 'ENTER CHAMBER'}
            {status === 'opening' && 'UNLOCKING...'}
            {status === 'completed' && `CONQUERED · +${challenge.points}`}
          </span>
        </div>

        {lockedShake && (
          <span className="door-locked-whisper" role="status">
            Conquer Gate {challenge.id - 1} first
          </span>
        )}
      </button>
    </div>
  );
}
