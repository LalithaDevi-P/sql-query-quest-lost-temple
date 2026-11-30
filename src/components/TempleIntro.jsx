import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  Shield,
  Play,
  LogOut,
  ScrollText,
  KeyRound,
  Database,
  Trophy,
  Lightbulb,
  ShieldCheck,
  Users,
  Sparkles,
} from 'lucide-react';
import AmbientParticles from './AmbientParticles';
import Explorer from './Explorer';

const TEMPLE_RULES = [
  {
    icon: KeyRound,
    title: 'Conquer Gates 1 to 10 in Order',
    detail:
      'Only your glowing active gate can be opened. Solving a trial unseals the stone doors and guides your explorer along the golden path to the next gate.',
  },
  {
    icon: Database,
    title: 'Read-Only SELECT Queries',
    detail:
      'Query the explorers and treasures tables using SELECT, WHERE, ORDER BY, DISTINCT, COUNT, GROUP BY, HAVING, INNER JOIN, MAX, AVG, and subqueries. Always end your SQL query with a semicolon (;). Database-altering commands are blocked.',
  },
  {
    icon: Trophy,
    title: '2,500 Total Expedition Points',
    detail:
      'Each gate awards 120 to 420 points once upon solving. Incorrect queries never deduct points—refine and re-run freely.',
  },
  {
    icon: Lightbulb,
    title: 'Ancient Scroll Hints (Point Tribute)',
    detail:
      'Need guidance inside a chamber? Open “How Can I Solve This?” and confirm the point deduction (20–70 PTS) to reveal a conceptual SQL clue.',
  },
  {
    icon: ShieldCheck,
    title: 'Auto-Saved Progress & Fair Play',
    detail:
      'Your progress is saved automatically on this browser even if you refresh. Stay on your assigned system with developer tools closed.',
  },
];

export default function TempleIntro({ team, memberName, progress, onStartGame, onLogout }) {
  const [portalHovered, setPortalHovered] = useState(false);
  const hasStarted = progress.completedDoors.length > 0;

  return (
    <div className="screen intro-screen intro-screen--cinematic">
      <AmbientParticles count={42} burst={portalHovered} />
      <div className="intro-horizon-glow" aria-hidden="true" />
      <div className="intro-godrays-bg" aria-hidden="true" />
      <div className="temple-vignette" aria-hidden="true" />

      {/* Top Navigation HUD */}
      <header className="intro-topbar">
        <div className="intro-team-pill">
          <Shield size={15} />
          <span>
            {team.teamName} · {team.guildTitle}
          </span>
        </div>

        <div className="intro-topbar-actions">
          <div className="intro-stat-chip">
            <Users size={13} />
            <span>{team.members.join(' & ')}</span>
          </div>
          <div className="intro-stat-chip intro-stat-chip--gold">
            <Trophy size={13} />
            <span>
              {progress.completedDoors.length}/10 Gates · {progress.score} PTS
            </span>
          </div>
          <button type="button" className="btn-ghost-sm" onClick={onLogout}>
            <LogOut size={14} />
            <span>Switch Explorer</span>
          </button>
        </div>
      </header>

      <div className="intro-stage intro-stage--cinematic">
        {/* Monumental Multi-Layered Ancient Temple Diorama */}
        <motion.div
          className={`temple-diorama ${portalHovered ? 'temple-diorama--awakened' : ''}`}
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => setPortalHovered(true)}
          onMouseLeave={() => setPortalHovered(false)}
        >
          <svg
            viewBox="0 0 960 410"
            className="temple-diorama-svg"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Grand Entrance of The Lost Temple"
          >
            <defs>
              {/* Portal Volumetric Light */}
              <radialGradient id="sanctumCoreGlow" cx="50%" cy="58%" r="54%">
                <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
                <stop offset="26%" stopColor="#fde047" stopOpacity="0.85" />
                <stop offset="58%" stopColor="#d97706" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#07060a" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="godRayBeam" x1="480" y1="190" x2="480" y2="395" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.48" />
                <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </linearGradient>

              {/* Sandstone Masonry Gradients */}
              <linearGradient id="sandstoneFace" x1="480" y1="30" x2="480" y2="375" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#35281c" />
                <stop offset="45%" stopColor="#211810" />
                <stop offset="100%" stopColor="#110c08" />
              </linearGradient>

              <linearGradient id="sandstoneDark" x1="480" y1="40" x2="480" y2="380" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#241b12" />
                <stop offset="100%" stopColor="#0d0906" />
              </linearGradient>

              <linearGradient id="duneGrad" x1="480" y1="270" x2="480" y2="405" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2a1d11" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#080607" stopOpacity="1" />
              </linearGradient>

              <linearGradient id="antiqueGold" x1="160" y1="30" x2="800" y2="370" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="35%" stopColor="#d4af37" />
                <stop offset="70%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#855817" />
              </linearGradient>

              <linearGradient id="pillarShade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#140e09" />
                <stop offset="35%" stopColor="#38291b" />
                <stop offset="65%" stopColor="#261b11" />
                <stop offset="100%" stopColor="#0f0a06" />
              </linearGradient>
            </defs>

            {/* Distant Desert Dunes & Horizon */}
            <path
              d="M0 325 Q 190 278, 390 322 T 760 315 T 960 328 L 960 410 L 0 410 Z"
              fill="url(#duneGrad)"
            />
            <path
              d="M0 348 Q 260 312, 520 345 T 960 338 L 960 410 L 0 410 Z"
              fill="#0c0907"
            />

            {/* Twin Ancient Obelisks with Glowing SQL Runes */}
            {[
              { x: 92, glyphs: ['SELECT', 'FROM', 'WHERE'] },
              { x: 836, glyphs: ['JOIN', 'GROUP', 'SUM'] },
            ].map((ob, idx) => (
              <g key={idx} className="temple-obelisk">
                <polygon
                  points={`${ob.x + 16},68 ${ob.x + 30},92 ${ob.x + 2},92`}
                  fill="#d4af37"
                  stroke="#fef08a"
                  strokeWidth="1"
                />
                <polygon
                  points={`${ob.x + 2},92 ${ob.x + 30},92 ${ob.x + 35},355 ${ob.x - 3},355`}
                  fill="url(#sandstoneDark)"
                  stroke="#8c6423"
                  strokeWidth="1.4"
                />
                <rect
                  x={ob.x - 10}
                  y="355"
                  width="52"
                  height="16"
                  fill="#1f1710"
                  stroke="#a67c2e"
                  strokeWidth="1.2"
                />
                {ob.glyphs.map((word, gIdx) => (
                  <text
                    key={word}
                    x={ob.x + 16}
                    y={145 + gIdx * 62}
                    textAnchor="middle"
                    fill="#f59e0b"
                    opacity="0.52"
                    fontSize="8"
                    fontFamily="Space Mono, monospace"
                    letterSpacing="1.5"
                  >
                    {word}
                  </text>
                ))}
              </g>
            ))}

            {/* Ambient Halo Behind Temple */}
            <ellipse
              cx="480"
              cy="225"
              rx="340"
              ry="165"
              fill="url(#sanctumCoreGlow)"
              className="diorama-back-aura"
            />

            {/* Outer Winged Sanctuary Walls */}
            <rect
              x="175"
              y="158"
              width="610"
              height="202"
              fill="url(#sandstoneDark)"
              stroke="#6b4d20"
              strokeWidth="1.6"
            />
            {/* Decorative Stone Masonry Courses */}
            {[190, 224, 258, 292, 326].map((ly) => (
              <line
                key={ly}
                x1="178"
                y1={ly}
                x2="782"
                y2={ly}
                stroke="rgba(212, 175, 55, 0.1)"
                strokeWidth="1"
              />
            ))}

            {/* Stepped Pyramid / Ziggurat Crown */}
            <polygon
              points="210,126 480,24 750,126"
              fill="url(#sandstoneFace)"
              stroke="url(#antiqueGold)"
              strokeWidth="2.8"
            />
            <polygon
              points="256,120 480,42 704,120"
              fill="#150f0a"
              stroke="#9c7424"
              strokeWidth="1.4"
            />

            {/* Winged Solar Crest & Rotating Celestial Astrolabe */}
            <g className="solar-crest-group">
              {/* Golden Falcon Wings */}
              <path
                d="M446 88 Q 395 72, 348 86 Q 392 96, 446 95 Z"
                fill="url(#antiqueGold)"
                opacity="0.9"
              />
              <path
                d="M514 88 Q 565 72, 612 86 Q 568 96, 514 95 Z"
                fill="url(#antiqueGold)"
                opacity="0.9"
              />
              {/* Outer Astrolabe Ring */}
              <circle
                cx="480"
                cy="88"
                r="26"
                stroke="#fde047"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="crest-spin-ring"
              />
              <circle
                cx="480"
                cy="88"
                r="17"
                fill="#d4af37"
                stroke="#fffbeb"
                strokeWidth="1.5"
              />
              <circle cx="480" cy="88" r="7" fill="#fffbeb" />
            </g>

            {/* Ornate Entablature Frieze */}
            <rect
              x="160"
              y="126"
              width="640"
              height="32"
              rx="3"
              fill="#241b12"
              stroke="url(#antiqueGold)"
              strokeWidth="2.2"
            />
            {/* Frieze Medallions */}
            {[205, 275, 345, 480, 615, 685, 755].map((mx) => (
              <g key={mx}>
                <polygon
                  points={`${mx},134 ${mx + 7},142 ${mx},150 ${mx - 7},142`}
                  fill="#d4af37"
                  opacity="0.82"
                />
              </g>
            ))}

            {/* Six Fluted Monumental Columns */}
            {[192, 264, 336, 592, 664, 736].map((cx) => (
              <g key={cx}>
                {/* Capital */}
                <polygon
                  points={`${cx - 7},158 ${cx + 39},158 ${cx + 33},172 ${cx - 1},172`}
                  fill="#3a2a1a"
                  stroke="url(#antiqueGold)"
                  strokeWidth="1.4"
                />
                {/* Shaft */}
                <rect
                  x={cx}
                  y="172"
                  width="32"
                  height="176"
                  fill="url(#pillarShade)"
                  stroke="#9c7424"
                  strokeWidth="1.3"
                />
                {/* Fluting Lines */}
                <line x1={cx + 8} y1="176" x2={cx + 8} y2="344" stroke="rgba(253,230,138,0.16)" strokeWidth="1.3" />
                <line x1={cx + 16} y1="176" x2={cx + 16} y2="344" stroke="rgba(0,0,0,0.55)" strokeWidth="1.8" />
                <line x1={cx + 24} y1="176" x2={cx + 24} y2="344" stroke="rgba(253,230,138,0.16)" strokeWidth="1.3" />
                {/* Base Plinth */}
                <rect
                  x={cx - 6}
                  y="348"
                  width="44"
                  height="12"
                  fill="#2d2014"
                  stroke="#c99732"
                  strokeWidth="1.3"
                />
              </g>
            ))}

            {/* Colossal Sanctum Portal Archway */}
            <path
              d="M394 360 L394 224 C394 172, 566 172, 566 224 L566 360 Z"
              fill="#090705"
              stroke="url(#antiqueGold)"
              strokeWidth="4.5"
            />
            <path
              d="M406 360 L406 228 C406 186, 554 186, 554 228 L554 360 Z"
              fill="url(#sanctumCoreGlow)"
            />

            {/* Swirling Portal Energy Rings Inside Archway */}
            <circle
              cx="480"
              cy="262"
              r="54"
              stroke="#fde047"
              strokeWidth="1.4"
              strokeDasharray="8 6"
              opacity="0.7"
              className="portal-vortex-outer"
            />
            <circle
              cx="480"
              cy="262"
              r="36"
              stroke="#fffbeb"
              strokeWidth="1.2"
              strokeDasharray="4 6"
              opacity="0.85"
              className="portal-vortex-inner"
            />

            {/* Volumetric God-Rays Streaming Forward onto Steps */}
            <polygon
              points="415,235 545,235 645,392 315,392"
              fill="url(#godRayBeam)"
              className="portal-godrays"
            />

            {/* Twin Guardian Statues Flanking the Portal */}
            {[
              { x: 374, flip: 1 },
              { x: 586, flip: -1 },
            ].map((st, idx) => (
              <g key={idx} transform={`translate(${st.x}, 274) scale(${st.flip}, 1)`}>
                {/* Pedestal */}
                <rect x="-14" y="64" width="28" height="22" fill="#231910" stroke="#a67c2e" strokeWidth="1.2" />
                {/* Seated Guardian Silhouette */}
                <path
                  d="M-8 64 L-8 34 C-8 24, 6 24, 6 34 L10 64 Z"
                  fill="#2f2216"
                  stroke="#d4af37"
                  strokeWidth="1.2"
                />
                {/* Jackal / Falcon Crown */}
                <polygon points="-6,26 -4,12 1,22 6,12 5,26" fill="#d4af37" />
                {/* Glowing Staff */}
                <line x1="12" y1="16" x2="12" y2="64" stroke="#fde047" strokeWidth="2" />
                <circle cx="12" cy="14" r="3.5" fill="#fffbeb" />
              </g>
            ))}

            {/* Roaring Twin Bronze Fire Braziers */}
            {[344, 616].map((bx) => (
              <g key={bx}>
                {/* Warm Firelight Halo */}
                <circle cx={bx} cy="296" r="34" fill="url(#sanctumCoreGlow)" opacity="0.75" />
                {/* Tripod Stand */}
                <path
                  d={`M${bx - 10} 360 L${bx - 4} 324 L${bx + 4} 324 L${bx + 10} 360`}
                  stroke="#b58932"
                  strokeWidth="2.2"
                />
                {/* Bowl */}
                <path
                  d={`M${bx - 15} 314 Q${bx} 330 ${bx + 15} 314 Z`}
                  fill="#4a3219"
                  stroke="#fde047"
                  strokeWidth="1.4"
                />
                {/* Multi-Layer Animated Flame */}
                <path
                  d={`M${bx} 280 C${bx + 13} 296, ${bx + 11} 313, ${bx} 315 C${bx - 11} 313, ${bx - 13} 296, ${bx} 280 Z`}
                  fill="#f59e0b"
                  className="torch-flame-svg"
                />
                <path
                  d={`M${bx} 290 C${bx + 7} 300, ${bx + 6} 312, ${bx} 314 C${bx - 6} 312, ${bx - 7} 300, ${bx} 290 Z`}
                  fill="#fef08a"
                  className="torch-flame-inner"
                />
              </g>
            ))}

            {/* Grand Stepped Sanctuary Staircase */}
            <rect x="148" y="360" width="664" height="12" rx="2" fill="#291e14" stroke="#9c7424" strokeWidth="1.4" />
            <rect x="116" y="372" width="728" height="13" rx="2" fill="#1e150e" stroke="#7c581c" strokeWidth="1.4" />
            <rect x="84" y="385" width="792" height="15" rx="2" fill="#140e09" stroke="#5c4014" strokeWidth="1.4" />
          </svg>

          {/* Explorer Character Standing on the Grand Steps Facing the Portal */}
          <motion.div
            className="diorama-explorer-hero"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
          >
            <Explorer size={82} isWalking={false} />
            <span className="diorama-explorer-badge">
              <Sparkles size={11} />
              <span>{team.members.join(' & ')}</span>
            </span>
          </motion.div>
        </motion.div>

        {/* Above-the-Fold Command Briefing & Immediate START GAME Launch */}
        <motion.div
          className="intro-command-deck"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7 }}
        >
          <div className="intro-eyebrow">
            <Flame size={15} />
            <span>
              EXPEDITION READY · {team.teamName.toUpperCase()} · {team.members.join(' & ').toUpperCase()}
            </span>
          </div>

          <h1 className="intro-heading">THE GATES OF THE LOST TEMPLE AWAIT</h1>

          <p className="intro-story">
            Ten ancient stone gates guard the inner sanctum of the Lost Temple. Traverse the
            zigzag golden path, solve live SQL trials inside each chamber, and unlock the
            Legendary Treasure Vault.
          </p>

          <div className="intro-cta-cluster">
            <button
              type="button"
              className="btn-gold btn-gold--xl intro-start-btn"
              onClick={onStartGame}
              onMouseEnter={() => setPortalHovered(true)}
              onMouseLeave={() => setPortalHovered(false)}
            >
              <Play size={19} fill="currentColor" />
              <span>{hasStarted ? 'START GAME (CONTINUE EXPEDITION)' : 'START GAME'}</span>
            </button>
          </div>
        </motion.div>

        {/* Expedition Rules & How to Play Scroll */}
        <motion.div
          className="intro-rules-panel"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.75 }}
        >
          <div className="intro-rules-header">
            <ScrollText size={16} />
            <span>EXPEDITION RULES & HOW TO PLAY</span>
          </div>

          <div className="intro-rules-grid">
            {TEMPLE_RULES.map((rule, idx) => {
              const IconComponent = rule.icon;
              return (
                <div key={rule.title} className="intro-rule-card">
                  <div className="intro-rule-icon">
                    <IconComponent size={16} />
                  </div>
                  <div className="intro-rule-body">
                    <h3>
                      <span className="rule-num">0{idx + 1}.</span> {rule.title}
                    </h3>
                    <p>{rule.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
