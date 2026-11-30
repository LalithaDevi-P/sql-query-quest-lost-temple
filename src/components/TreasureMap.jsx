import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Trophy, Shield, LogOut, Sparkles, Compass, Database } from 'lucide-react';
import { CHALLENGES, MAX_TOTAL_POINTS } from '../data/challenges';
import AmbientParticles from './AmbientParticles';
import TempleDoor from './TempleDoor';
import Explorer from './Explorer';
import EventTimer from './EventTimer';
import DatabasePreviewModal from './DatabasePreviewModal';

// Logical SVG coordinate space (responsive viewBox 0 0 1000 2280)
const MAP_WIDTH = 1000;
const MAP_HEIGHT = 2340;

// Zigzag waypoints: Entrance -> Doors 1..10 (alternating Left/Right) -> Final Treasure Chamber
const START_NODE = { x: 500, y: 120 };
const DOOR_COORDS = [
  { id: 1, x: 240, y: 290, side: 'left' },
  { id: 2, x: 760, y: 470, side: 'right' },
  { id: 3, x: 240, y: 650, side: 'left' },
  { id: 4, x: 760, y: 830, side: 'right' },
  { id: 5, x: 240, y: 1010, side: 'left' },
  { id: 6, x: 760, y: 1190, side: 'right' },
  { id: 7, x: 240, y: 1370, side: 'left' },
  { id: 8, x: 760, y: 1550, side: 'right' },
  { id: 9, x: 240, y: 1730, side: 'left' },
  { id: 10, x: 760, y: 1910, side: 'right' },
];
const TREASURE_NODE = { x: 500, y: 2145 };

const ALL_NODES = [START_NODE, ...DOOR_COORDS, TREASURE_NODE];

function buildSegmentPath(from, to) {
  const midY = (from.y + to.y) / 2;
  return `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;
}

function getNodeByIndex(idx) {
  // idx 1..10 -> DOOR_COORDS[idx-1], idx 11 -> TREASURE_NODE
  if (idx <= 0) return START_NODE;
  if (idx <= 10) return DOOR_COORDS[idx - 1];
  return TREASURE_NODE;
}

export default function TreasureMap({
  team,
  memberName,
  progress,
  pendingJourney, // null or { fromDoor, toDoor, pointsAwarded }
  onJourneyComplete,
  onSelectDoor,
  onOpenTreasureVault,
  onLogout,
}) {
  const currentTargetNodeIdx = progress.hasCompletedTemple
    ? 11
    : Math.min(progress.currentUnlockedDoor, 10);

  const [explorerPos, setExplorerPos] = useState(() => {
    const startIdx = pendingJourney ? pendingJourney.fromDoor : currentTargetNodeIdx;
    const pt = getNodeByIndex(startIdx);
    return { x: pt.x, y: pt.y };
  });
  const [facing, setFacing] = useState('right');
  const [isWalking, setIsWalking] = useState(false);
  const [openingDoorId, setOpeningDoorId] = useState(null);
  const [bannerMessage, setBannerMessage] = useState(null);
  const [showDbArchive, setShowDbArchive] = useState(false);

  const segmentPathRefs = useRef([]);
  const explorerMarkerRef = useRef(null);

  const segments = useMemo(() => {
    const list = [];
    for (let i = 0; i < ALL_NODES.length - 1; i++) {
      list.push({
        index: i,
        from: ALL_NODES[i],
        to: ALL_NODES[i + 1],
        d: buildSegmentPath(ALL_NODES[i], ALL_NODES[i + 1]),
      });
    }
    return list;
  }, []);

  // Scroll smoothly to the explorer when entering the map
  useEffect(() => {
    if (!pendingJourney && explorerMarkerRef.current) {
      const timer = setTimeout(() => {
        explorerMarkerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 180);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [pendingJourney]);

  // Execute the cinematic Door-Opening + Zigzag Road Journey animation after solving a challenge
  useEffect(() => {
    if (!pendingJourney) return undefined;

    const { fromDoor, toDoor, pointsAwarded } = pendingJourney;
    const startPt = getNodeByIndex(fromDoor);
    setExplorerPos({ x: startPt.x, y: startPt.y });
    setOpeningDoorId(fromDoor);
    setBannerMessage(
      pointsAwarded > 0
        ? `GATE ${fromDoor} UNLOCKED! +${pointsAwarded} PTS`
        : `GATE ${fromDoor} PASSED!`
    );

    // Center camera on the door that is opening
    setTimeout(() => {
      explorerMarkerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);

    let rafId = null;
    let cancelled = false;

    // Phase 1: Door opens & golden light spills out (900ms), then Phase 2: Explorer travels along zigzag road
    const startWalkTimer = setTimeout(() => {
      if (cancelled) return;
      const segEl = segmentPathRefs.current[fromDoor]; // segment index === fromDoor connects Door N -> Door N+1 (or Treasure)
      if (!segEl) {
        setOpeningDoorId(null);
        setIsWalking(false);
        onJourneyComplete();
        return;
      }

      const totalLen = segEl.getTotalLength();
      const durationMs = 1550; // Exciting, brisk, smooth traversal
      const startTime = performance.now();
      let prevX = startPt.x;
      let lastScrollTs = 0;

      setIsWalking(true);

      const step = (now) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const rawT = Math.min(elapsed / durationMs, 1);
        // Smooth easeInOutCubic
        const eased =
          rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        const pt = segEl.getPointAtLength(eased * totalLen);
        if (Math.abs(pt.x - prevX) > 0.5) {
          setFacing(pt.x >= prevX ? 'right' : 'left');
          prevX = pt.x;
        }
        setExplorerPos({ x: pt.x, y: pt.y });

        // Smooth camera tracking along the path
        if (now - lastScrollTs > 140 && explorerMarkerRef.current) {
          lastScrollTs = now;
          explorerMarkerRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }

        if (rawT < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setIsWalking(false);
          setOpeningDoorId(null);
          const finishMsg =
            toDoor <= 10
              ? `GATE ${toDoor} AWAKENED!`
              : 'THE TREASURE CHAMBER OPENS!';
          setBannerMessage(finishMsg);

          setTimeout(() => {
            if (!cancelled) {
              setBannerMessage(null);
              onJourneyComplete();
            }
          }, 750);
        }
      };

      rafId = requestAnimationFrame(step);
    }, 950);

    return () => {
      cancelled = true;
      clearTimeout(startWalkTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [pendingJourney, onJourneyComplete]);

  // Keep explorer synced when not animating
  useEffect(() => {
    if (!pendingJourney) {
      const pt = getNodeByIndex(currentTargetNodeIdx);
      setExplorerPos({ x: pt.x, y: pt.y });
    }
  }, [currentTargetNodeIdx, pendingJourney]);

  const completedSet = useMemo(() => new Set(progress.completedDoors), [progress.completedDoors]);

  const getDoorStatus = (doorId) => {
    if (openingDoorId === doorId) return 'opening';
    if (completedSet.has(doorId)) return 'completed';
    if (doorId === progress.currentUnlockedDoor && !pendingJourney) return 'active';
    return 'locked';
  };

  return (
    <div className="screen map-screen">
      <AmbientParticles count={28} />

      {/* Adventure HUD Bar */}
      <header className="game-hud">
        <div className="hud-left">
          <div className="hud-brand">
            <Compass size={18} className="hud-brand-icon" />
            <div>
              <span className="hud-title">THE LOST TEMPLE</span>
              <span className="hud-sub">
                {team.teamName} · {team.members.join(' & ')}
              </span>
            </div>
          </div>
        </div>

        <div className="hud-center">
          <div className="hud-pill">
            <Shield size={14} />
            <span>
              Gates: <strong>{progress.completedDoors.length}</strong> / 10
            </span>
          </div>
          <div className="hud-pill hud-pill--gold">
            <Trophy size={14} />
            <span>
              <strong>{progress.score}</strong> / {MAX_TOTAL_POINTS} PTS
            </span>
          </div>
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={() => setShowDbArchive(true)}
            title="Inspect explorers and treasures tables"
          >
            <Database size={14} />
            <span>See Explorers & Treasures</span>
          </button>
          <EventTimer />
        </div>

        <div className="hud-right">
          {progress.hasCompletedTemple && (
            <button type="button" className="btn-gold btn-gold--sm" onClick={onOpenTreasureVault}>
              <Crown size={14} />
              <span>Treasure Chamber</span>
            </button>
          )}
          <button type="button" className="btn-ghost-sm" onClick={onLogout}>
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Temple Database Archives Modal (SELECT * FROM explorers / treasures) */}
      {showDbArchive && (
        <DatabasePreviewModal mode="modal" onClose={() => setShowDbArchive(false)} />
      )}

      {/* Floating Journey Announcement Banner */}
      {bannerMessage && (
        <div className="journey-banner" role="status">
          <Sparkles size={18} />
          <span>{bannerMessage}</span>
          <Sparkles size={18} />
        </div>
      )}

      {/* Main Scrollable Ancient Temple Treasure Map */}
      <main className="map-viewport">
        <div className="map-header-banner">
          <span className="map-header-tag">EXPEDITION MAP</span>
          <h2 className="map-header-title">THE TEN GATES OF WISDOM</h2>
          <p className="map-header-hint">
            {progress.hasCompletedTemple
              ? 'All ten gates stand open! Enter the Golden Treasure Chamber below.'
              : `Enter glowing Gate ${progress.currentUnlockedDoor} to face your next SQL trial.`}
          </p>
        </div>

        <div className="map-canvas-shell">
          <div className="map-canvas" style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}>
            {/* SVG Winding Golden Road, Ruins, Stones & Torches */}
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              className="map-road-svg"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="7" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <linearGradient id="activeRoadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="50%" stopColor="#d4af37" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>

              {/* Ancient Temple Stone Ruins & Decorative Floor Carvings */}
              {[340, 720, 1100, 1480, 1860].map((ry, idx) => (
                <g key={ry} opacity="0.22">
                  <circle
                    cx={idx % 2 === 0 ? 790 : 210}
                    cy={ry}
                    r="56"
                    stroke="#b58932"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                    fill="none"
                  />
                  <polygon
                    points={
                      idx % 2 === 0
                        ? `790,${ry - 26} 814,${ry + 16} 766,${ry + 16}`
                        : `210,${ry - 26} 234,${ry + 16} 186,${ry + 16}`
                    }
                    stroke="#8a6221"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </g>
              ))}

              {/* Road Segments */}
              {segments.map((seg) => {
                // Segment 0 connects Entrance -> Door 1 (always lit)
                // Segment k (1..10) connects Door k -> Door k+1 (lit once Door k is completed)
                const isLit = seg.index === 0 || completedSet.has(seg.index);

                return (
                  <g key={seg.index}>
                    {/* Outer Stone Track */}
                    <path
                      d={seg.d}
                      fill="none"
                      stroke="#1b150e"
                      strokeWidth="36"
                      strokeLinecap="round"
                    />
                    {/* Base Mystic Path */}
                    <path
                      ref={(el) => {
                        segmentPathRefs.current[seg.index] = el;
                      }}
                      d={seg.d}
                      fill="none"
                      stroke={isLit ? 'url(#activeRoadGrad)' : '#3d2e1b'}
                      strokeWidth={isLit ? '10' : '7'}
                      strokeLinecap="round"
                      strokeDasharray={isLit ? 'none' : '12 12'}
                      filter={isLit ? 'url(#goldGlow)' : undefined}
                      className={isLit ? 'road-segment--lit' : 'road-segment--locked'}
                    />
                  </g>
                );
              })}

              {/* Glowing Waypoint Runes */}
              {DOOR_COORDS.map((d) => {
                const lit = completedSet.has(d.id) || d.id === progress.currentUnlockedDoor;
                return (
                  <circle
                    key={`marker-${d.id}`}
                    cx={d.x}
                    cy={d.y}
                    r={lit ? 11 : 7}
                    fill={lit ? '#fde68a' : '#4a3720'}
                    stroke="#d4af37"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>

            {/* Temple Entrance Marker at Top */}
            <div
              className="map-start-plaque"
              style={{
                left: `${(START_NODE.x / MAP_WIDTH) * 100}%`,
                top: `${(START_NODE.y / MAP_HEIGHT) * 100}%`,
              }}
            >
              <span>TEMPLE ENTRANCE</span>
            </div>

            {/* Ten Ancient Doors in Continuous Zigzag Route */}
            {CHALLENGES.map((challenge, i) => {
              const coord = DOOR_COORDS[i];
              return (
                <TempleDoor
                  key={challenge.id}
                  challenge={challenge}
                  side={coord.side}
                  status={getDoorStatus(challenge.id)}
                  onSelect={onSelectDoor}
                  style={{
                    left: `${(coord.x / MAP_WIDTH) * 100}%`,
                    top: `${(coord.y / MAP_HEIGHT) * 100}%`,
                  }}
                />
              );
            })}

            {/* Final Golden SQL Treasure Chamber at End of Path */}
            <div
              className={`map-treasure-chamber ${
                progress.hasCompletedTemple ? 'map-treasure-chamber--unlocked' : ''
              }`}
              style={{
                left: `${(TREASURE_NODE.x / MAP_WIDTH) * 100}%`,
                top: `${(TREASURE_NODE.y / MAP_HEIGHT) * 100}%`,
              }}
            >
              <button
                type="button"
                className="treasure-chamber-btn"
                disabled={!progress.hasCompletedTemple}
                onClick={onOpenTreasureVault}
                aria-label="The Golden SQL Treasure Chamber"
              >
                <div className="treasure-chamber-glow" aria-hidden="true" />
                <div className="treasure-chamber-shimmer" aria-hidden="true" />

                {/* Top SQL Relic Pill */}
                <div className="treasure-sql-tag">
                  <span>SELECT * FROM LEGENDARY_VAULT</span>
                </div>

                {/* Custom Gold Treasure Chest + SQL Database Core Emblem */}
                <div className="treasure-vault-emblem">
                  <svg
                    viewBox="0 0 220 124"
                    className="treasure-vault-svg"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="mapVaultGlow" cx="50%" cy="55%" r="52%">
                        <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.95" />
                        <stop offset="42%" stopColor="#f59e0b" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="mapGoldGrad" x1="30" y1="15" x2="190" y2="115" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="45%" stopColor="#d4af37" />
                        <stop offset="100%" stopColor="#855817" />
                      </linearGradient>
                      <linearGradient id="mapChestWood" x1="110" y1="36" x2="110" y2="108" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#5c3414" />
                        <stop offset="100%" stopColor="#241205" />
                      </linearGradient>
                    </defs>

                    {/* Radiant Golden Halo */}
                    <ellipse cx="110" cy="68" rx="92" ry="48" fill="url(#mapVaultGlow)" />

                    {/* Left Golden SQL Database Cylinder */}
                    <g opacity="0.92">
                      <path
                        d="M24 46 L24 88 C24 94, 54 94, 54 88 L54 46"
                        fill="#1f160d"
                        stroke="url(#mapGoldGrad)"
                        strokeWidth="2"
                      />
                      <ellipse cx="39" cy="46" rx="15" ry="5.5" fill="#362614" stroke="#fde047" strokeWidth="1.8" />
                      <path d="M24 60 C24 66, 54 66, 54 60" stroke="#d4af37" strokeWidth="1.4" />
                      <path d="M24 74 C24 80, 54 80, 54 74" stroke="#d4af37" strokeWidth="1.4" />
                      <text x="39" y="106" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700">
                        SQL.DB
                      </text>
                    </g>

                    {/* Right Golden SQL Key / Query Cylinder */}
                    <g opacity="0.92">
                      <path
                        d="M166 46 L166 88 C166 94, 196 94, 196 88 L196 46"
                        fill="#1f160d"
                        stroke="url(#mapGoldGrad)"
                        strokeWidth="2"
                      />
                      <ellipse cx="181" cy="46" rx="15" ry="5.5" fill="#362614" stroke="#fde047" strokeWidth="1.8" />
                      <path d="M166 60 C166 66, 196 66, 196 60" stroke="#d4af37" strokeWidth="1.4" />
                      <path d="M166 74 C166 80, 196 80, 196 74" stroke="#d4af37" strokeWidth="1.4" />
                      <text x="181" y="106" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700">
                        10 KEYS
                      </text>
                    </g>

                    {/* Golden Connecting Data Runes */}
                    <line x1="54" y1="68" x2="66" y2="68" stroke="#fde047" strokeWidth="1.8" strokeDasharray="3 2" />
                    <line x1="154" y1="68" x2="166" y2="68" stroke="#fde047" strokeWidth="1.8" strokeDasharray="3 2" />

                    {/* Center Golden Treasure Chest */}
                    <g className={progress.hasCompletedTemple ? 'map-chest-open' : ''}>
                      {/* Chest Glow Spill when unlocked */}
                      {progress.hasCompletedTemple && (
                        <ellipse cx="110" cy="54" rx="42" ry="18" fill="#fffbeb" opacity="0.95" />
                      )}
                      {/* Chest Lid */}
                      <path
                        d="M66 56 C66 28, 154 28, 154 56 Z"
                        fill="url(#mapChestWood)"
                        stroke="url(#mapGoldGrad)"
                        strokeWidth="3.5"
                      />
                      {/* Chest Base */}
                      <rect
                        x="66"
                        y="56"
                        width="88"
                        height="44"
                        rx="6"
                        fill="url(#mapChestWood)"
                        stroke="url(#mapGoldGrad)"
                        strokeWidth="3.5"
                      />
                      {/* Gold Straps */}
                      <rect x="82" y="34" width="8" height="66" fill="url(#mapGoldGrad)" />
                      <rect x="130" y="34" width="8" height="66" fill="url(#mapGoldGrad)" />
                      {/* Center SQL Lock Plate */}
                      <rect
                        x="98"
                        y="54"
                        width="24"
                        height="22"
                        rx="4"
                        fill="url(#mapGoldGrad)"
                        stroke="#2b1806"
                        strokeWidth="1.5"
                      />
                      <circle cx="110" cy="63" r="3" fill="#1c1106" />
                      <rect x="108.5" y="65" width="3" height="6" rx="1" fill="#1c1106" />
                    </g>
                  </svg>
                </div>

                <span className="treasure-chamber-title">THE GOLDEN TREASURE CHAMBER</span>
                <span className="treasure-chamber-sub">
                  {progress.hasCompletedTemple
                    ? 'ALL 10 KEYS VERIFIED · CLICK TO CLAIM TREASURE'
                    : `SEALED · ${progress.completedDoors.length} / 10 SQL GATES UNLOCKED`}
                </span>
              </button>
            </div>

            {/* Explorer Character Moving Along the Winding Golden Road */}
            <div
              ref={explorerMarkerRef}
              className="map-explorer-token"
              style={{
                left: `${(explorerPos.x / MAP_WIDTH) * 100}%`,
                top: `${(explorerPos.y / MAP_HEIGHT) * 100}%`,
              }}
            >
              <Explorer size={64} isWalking={isWalking} facing={facing} />
              <span className="explorer-name-tag">{team.teamName}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
