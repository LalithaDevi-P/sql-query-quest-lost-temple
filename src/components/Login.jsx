import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  ScrollText,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Database,
  Trophy,
  KeyRound,
} from 'lucide-react';
import { authenticateParticipant } from '../data/teams';
import AmbientParticles from './AmbientParticles';
import DatabasePreviewModal from './DatabasePreviewModal';

export default function Login({ onLoginSuccess }) {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [activeDrawer, setActiveDrawer] = useState(null); // null | 'rules' | 'database'

  const handleSubmit = (e) => {
    e.preventDefault();
    const match = authenticateParticipant(nameInput);
    if (!match) {
      setError(
        'The temple seal does not recognize this name. Enter your exact registered participant name.'
      );
      setShakeKey((k) => k + 1);
      return;
    }
    setError('');
    onLoginSuccess(match.team, match.memberName);
  };

  const toggleDrawer = (panel) => {
    setActiveDrawer((prev) => (prev === panel ? null : panel));
  };

  return (
    <div className="screen login-screen">
      <AmbientParticles count={34} />
      <div className="temple-bg-glow" aria-hidden="true" />
      <div className="temple-vignette" aria-hidden="true" />

      {/* Decorative Ancient Pillars */}
      <div className="login-pillar login-pillar--left" aria-hidden="true" />
      <div className="login-pillar login-pillar--right" aria-hidden="true" />

      <motion.div
        className="login-portal"
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="portal-crest">
          <div className="portal-crest-ring">
            <Compass size={32} className="portal-crest-icon" />
          </div>
          <span className="portal-edition">ANCIENT EXPEDITION ARCHIVE</span>
        </div>

        <h1 className="portal-title">SQL QUERY QUEST</h1>
        <p className="portal-subtitle">THE LOST TEMPLE – SQL EXPEDITION</p>

        <div className="portal-divider">
          <span className="divider-line" />
          <Sparkles size={16} className="divider-gem" />
          <span className="divider-line" />
        </div>

        <p className="portal-tagline">“Six teams. Ten gates. One legendary treasure.”</p>

        <motion.form
          key={shakeKey}
          className="login-form"
          onSubmit={handleSubmit}
          animate={error ? { x: [-8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <label htmlFor="explorer-name-input" className="login-label">
            Registered Explorer Name
          </label>
          <div className="login-input-wrap">
            <input
              id="explorer-name-input"
              type="text"
              className="login-input"
              placeholder="Enter your registered name"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (error) setError('');
              }}
              autoComplete="off"
              autoFocus
            />
          </div>

          {error && (
            <div className="login-error" role="alert">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-gold btn-gold--xl login-submit">
            <span>ENTER THE TEMPLE</span>
            <ArrowRight size={19} />
          </button>
        </motion.form>

        {/* Home Screen Interactive Drawers: Rules & Live Database Tables */}
        <div className="home-rules-drawer">
          <div className="home-drawer-btn-row">
            <button
              type="button"
              className={`home-rules-toggle ${activeDrawer === 'rules' ? 'home-rules-toggle--active' : ''}`}
              onClick={() => toggleDrawer('rules')}
              aria-expanded={activeDrawer === 'rules'}
            >
              <ScrollText size={14} />
              <span>Expedition Rules</span>
              {activeDrawer === 'rules' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            <button
              type="button"
              className={`home-rules-toggle ${activeDrawer === 'database' ? 'home-rules-toggle--active' : ''}`}
              onClick={() => toggleDrawer('database')}
              aria-expanded={activeDrawer === 'database'}
            >
              <Database size={14} />
              <span>See Explorers & Treasures</span>
              {activeDrawer === 'database' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeDrawer === 'rules' && (
              <motion.div
                key="rules-panel"
                className="home-rules-content"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28 }}
              >
                <div className="home-rules-inner">
                  <p className="home-rules-desc">
                    <strong>About the Quest:</strong> An interactive 10-gate SQL treasure hunt where
                    6 teams solve progressive database puzzles on the <code>explorers</code> and{' '}
                    <code>treasures</code> tables to reach the Legendary Treasure Chamber.
                  </p>
                  <ul className="home-rules-list">
                    <li>
                      <KeyRound size={14} />
                      <span>
                        <strong>Sequential Gates:</strong> Unlock Gates 1 to 10 in order. Only your
                        active glowing gate can be entered.
                      </span>
                    </li>
                    <li>
                      <Database size={14} />
                      <span>
                        <strong>SELECT Queries Ending with Semicolon (;):</strong> Every query must
                        be a read-only <code>SELECT</code> statement ending with <code>;</code>.
                        Modifying commands (<code>DELETE</code>, <code>UPDATE</code>,{' '}
                        <code>DROP</code>, <code>ALTER</code>, <code>INSERT</code>) are blocked.
                      </span>
                    </li>
                    <li>
                      <Trophy size={14} />
                      <span>
                        <strong>Scoring (2,500 Max PTS):</strong> Each gate awards 120–420 points
                        once upon solving. Optional hints can be unlocked by agreeing to a point deduction.
                      </span>
                    </li>
                    <li>
                      <ShieldCheck size={14} />
                      <span>
                        <strong>Auto-Saved Progress:</strong> Stay on your assigned system in normal
                        browser mode; progress saves automatically on refresh.
                      </span>
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}

            {activeDrawer === 'database' && (
              <motion.div
                key="db-panel"
                className="home-rules-content"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28 }}
              >
                <div className="home-rules-inner">
                  <DatabasePreviewModal mode="inline" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="login-footnote">
          Exclusive entry for the 6 registered expedition teams (12 explorers).
        </p>
      </motion.div>
    </div>
  );
}
