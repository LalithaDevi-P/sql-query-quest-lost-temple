import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, AlertTriangle, Check, X, Sparkles } from 'lucide-react';

export default function HintPanel({
  challengeId,
  hint,
  concept,
  hintCost,
  gatePoints,
  currentScore,
  isUnlocked,
  alreadyCompleted,
  onUnlockHint,
}) {
  const [open, setOpen] = useState(isUnlocked);
  const [confirming, setConfirming] = useState(false);

  const isFreeToView = isUnlocked || alreadyCompleted;

  const handleToggleClick = () => {
    if (isFreeToView) {
      setOpen((prev) => !prev);
      setConfirming(false);
      return;
    }
    setConfirming((prev) => !prev);
  };

  const handleAgreeDeduction = () => {
    onUnlockHint(challengeId);
    setConfirming(false);
    setOpen(true);
  };

  const projectedScoreAfterDeduction = Math.max(0, currentScore - hintCost);
  const netGateReward = gatePoints - hintCost;

  return (
    <div className="hint-panel-wrap">
      <button
        type="button"
        className={`hint-toggle-btn ${open ? 'hint-toggle-btn--open' : ''}`}
        onClick={handleToggleClick}
      >
        {isUnlocked ? (
          <span>📜 {open ? 'HIDE' : 'SHOW'} ANCIENT SCROLL HINT (UNLOCKED · -{hintCost} PTS)</span>
        ) : alreadyCompleted ? (
          <span>📜 {open ? 'HIDE' : 'SHOW'} ANCIENT SCROLL HINT (FREE · GATE CONQUERED)</span>
        ) : (
          <span>❓ HOW CAN I SOLVE THIS? (-{hintCost} PTS)</span>
        )}
      </button>

      {/* Consent Confirmation Box before deducting points */}
      <AnimatePresence>
        {confirming && !isFreeToView && (
          <motion.div
            className="hint-confirm-box"
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <div className="hint-confirm-inner" role="alertdialog" aria-label="Confirm Hint Point Deduction">
              <div className="hint-confirm-header">
                <AlertTriangle size={16} />
                <span>ANCIENT SCROLL TRIBUTE · -{hintCost} POINTS</span>
              </div>
              <p className="hint-confirm-text">
                Revealing the hint for <strong>Gate {challengeId}</strong> will deduct{' '}
                <strong>{hintCost} PTS</strong> from your team score (
                <code>{currentScore} PTS</code> → <code>{projectedScoreAfterDeduction} PTS</code>
                {currentScore < hintCost
                  ? `, making Gate ${challengeId}'s net reward ${netGateReward} PTS instead of ${gatePoints} PTS`
                  : ''}
                ). Do you agree?
              </p>
              <div className="hint-confirm-actions">
                <button
                  type="button"
                  className="btn-gold btn-gold--sm"
                  onClick={handleAgreeDeduction}
                >
                  <Check size={14} />
                  <span>Yes, Deduct {hintCost} PTS & View Hint</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost-xs"
                  onClick={() => setConfirming(false)}
                >
                  <X size={14} />
                  <span>No, Keep My Points</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actual Hint Scroll Content (shown only after consent or if already unlocked/solved) */}
      <AnimatePresence>
        {open && isFreeToView && (
          <motion.div
            className="hint-scroll-box"
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <div className="hint-scroll-inner">
              <div className="hint-header">
                <Lightbulb size={16} />
                <span>ANCIENT SCROLL HINT · Concept: {concept}</span>
                {isUnlocked && (
                  <span className="hint-paid-tag">
                    <Sparkles size={11} /> -{hintCost} PTS Applied
                  </span>
                )}
              </div>
              <p className="hint-text">{hint}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
