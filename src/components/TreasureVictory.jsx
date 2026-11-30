import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, Trophy, CheckCircle2, Map, LogOut, Sparkles } from 'lucide-react';
import { CHALLENGES, MAX_TOTAL_POINTS } from '../data/challenges';
import AmbientParticles from './AmbientParticles';

export default function TreasureVictory({ team, progress, onReturnToMap, onLogout }) {
  const [chestOpen, setChestOpen] = useState(false);
  const unlockedHints = Array.isArray(progress.unlockedHints) ? progress.unlockedHints : [];
  const totalHintPenalty = unlockedHints.reduce((sum, id) => {
    const ch = CHALLENGES.find((c) => c.id === id);
    return sum + (ch ? ch.hintCost : 0);
  }, 0);

  useEffect(() => {
    const timer = setTimeout(() => setChestOpen(true), 850);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="screen victory-screen">
      <AmbientParticles count={54} burst={chestOpen} />
      <div className={`victory-light-beams ${chestOpen ? 'victory-light-beams--active' : ''}`} />
      <div className="temple-vignette" aria-hidden="true" />

      <div className="victory-container">
        {/* Animated Golden Treasure Chest */}
        <motion.div
          className={`treasure-chest-stage ${chestOpen ? 'treasure-chest-stage--open' : ''}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="chest-burst-halo" />
          <svg
            viewBox="0 0 260 210"
            className="treasure-chest-svg"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Legendary Golden Treasure Chest"
          >
            <defs>
              <linearGradient id="goldMetal" x1="20" y1="30" x2="240" y2="190" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff3b0" />
                <stop offset="45%" stopColor="#d4af37" />
                <stop offset="100%" stopColor="#7c5316" />
              </linearGradient>
              <linearGradient id="woodDark" x1="130" y1="70" x2="130" y2="185" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#593315" />
                <stop offset="100%" stopColor="#261306" />
              </linearGradient>
              <radialGradient id="chestRadiance" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="40%" stopColor="#fde047" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ground Shadow */}
            <ellipse cx="130" cy="192" rx="96" ry="12" fill="rgba(0,0,0,0.72)" />

            {/* Glowing Treasure Spill inside Chest */}
            {chestOpen && (
              <g className="chest-inner-treasure">
                <ellipse cx="130" cy="106" rx="84" ry="42" fill="url(#chestRadiance)" />
                <circle cx="96" cy="108" r="10" fill="#fde047" />
                <circle cx="118" cy="102" r="12" fill="#facc15" />
                <circle cx="142" cy="101" r="11" fill="#fef08a" />
                <circle cx="164" cy="109" r="9" fill="#f59e0b" />
                <polygon points="130,74 140,94 120,94" fill="#fff7cc" />
              </g>
            )}

            {/* Chest Lid (animates open) */}
            <g className={`chest-lid-group ${chestOpen ? 'chest-lid-group--open' : ''}`}>
              <path
                d="M42 104 C42 54, 218 54, 218 104 Z"
                fill="url(#woodDark)"
                stroke="url(#goldMetal)"
                strokeWidth="6"
              />
              <rect x="74" y="64" width="14" height="40" fill="url(#goldMetal)" />
              <rect x="172" y="64" width="14" height="40" fill="url(#goldMetal)" />
            </g>

            {/* Chest Base */}
            <rect
              x="42"
              y="104"
              width="176"
              height="80"
              rx="8"
              fill="url(#woodDark)"
              stroke="url(#goldMetal)"
              strokeWidth="6"
            />
            <rect x="74" y="104" width="14" height="80" fill="url(#goldMetal)" />
            <rect x="172" y="104" width="14" height="80" fill="url(#goldMetal)" />

            {/* Golden Lock Emblem */}
            <rect
              x="114"
              y="112"
              width="32"
              height="30"
              rx="5"
              fill="url(#goldMetal)"
              stroke="#3b2209"
              strokeWidth="2"
            />
            <circle cx="130" cy="124" r="4" fill="#1c1106" />
            <rect x="128" y="126" width="4" height="9" rx="1" fill="#1c1106" />
          </svg>
        </motion.div>

        {/* Victory Headlines */}
        <motion.div
          className="victory-headlines"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.75 }}
        >
          <div className="victory-badge">
            <Crown size={16} />
            <span>{team.teamName.toUpperCase()} · {team.guildTitle.toUpperCase()}</span>
            <Sparkles size={16} />
          </div>

          <h1 className="victory-title">THE TREASURE IS YOURS!</h1>
          <p className="victory-subtitle">YOU HAVE CONQUERED THE LOST TEMPLE.</p>

          <p className="victory-message">
            Congratulations, <strong>{team.members.join(' & ')}</strong>! Every ancient SQL seal
            yielded to your mastery, and the legendary vault of the Lost Temple now belongs to your
            expedition.
          </p>

          <div className="victory-score-banner">
            <Trophy size={28} />
            <div>
              <span className="victory-score-label">
                FINAL EXPEDITION SCORE (OUT OF {MAX_TOTAL_POINTS} PTS)
              </span>
              <span className="victory-score-num">{progress.score} POINTS</span>
              {totalHintPenalty > 0 && (
                <span className="victory-score-breakdown">
                  ({MAX_TOTAL_POINTS} Gate PTS − {totalHintPenalty} Hint Deduction)
                </span>
              )}
            </div>
          </div>
        </motion.div>

        {/* All Ten Completed Challenges Ledger */}
        <motion.div
          className="victory-ledger"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.7 }}
        >
          <h2 className="victory-ledger-heading">ALL TEN CONQUERED GATES</h2>
          <div className="victory-ledger-grid">
            {CHALLENGES.map((c) => {
              const usedHint = unlockedHints.includes(c.id);
              const netPts = usedHint ? c.points - c.hintCost : c.points;
              return (
                <div key={c.id} className="victory-gate-item">
                  <CheckCircle2 size={16} className="victory-gate-check" />
                  <div className="victory-gate-info">
                    <span className="victory-gate-name">
                      Gate {c.id}: {c.title}
                    </span>
                    <span className="victory-gate-concept">
                      {c.concept}
                      {usedHint ? ` · Hint used (-${c.hintCost})` : ''}
                    </span>
                  </div>
                  <span className="victory-gate-pts">+{netPts}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <div className="victory-actions">
          <button type="button" className="btn-gold" onClick={onReturnToMap}>
            <Map size={16} />
            <span>Revisit Temple Map</span>
          </button>
          <button type="button" className="btn-ghost" onClick={onLogout}>
            <LogOut size={16} />
            <span>Switch Team</span>
          </button>
        </div>
      </div>
    </div>
  );
}
