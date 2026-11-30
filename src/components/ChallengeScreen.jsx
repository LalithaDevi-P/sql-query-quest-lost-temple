import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Database,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ScrollText,
  Trophy,
} from 'lucide-react';
import { TABLE_REFERENCE } from '../data/seedData';
import { executeReadOnlyQuery } from '../database/sqlEngine';
import { validateReadOnlySQL, evaluateChallengeResult } from '../utils/queryValidator';
import SQLEditor from './SQLEditor';
import QueryResults from './QueryResults';
import HintPanel from './HintPanel';
import AmbientParticles from './AmbientParticles';

export default function ChallengeScreen({
  challenge,
  team,
  currentScore,
  alreadyCompleted,
  hintUnlocked,
  onUnlockHint,
  onBackToMap,
  onChallengeSolved,
}) {
  const [sqlText, setSqlText] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [queryResult, setQueryResult] = useState(null);
  const [queryError, setQueryError] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [solvedNow, setSolvedNow] = useState(false);

  const handleRunQuery = async () => {
    setQueryError('');
    setEvaluation(null);

    const validation = validateReadOnlySQL(sqlText);
    if (!validation.valid) {
      setQueryResult(null);
      setQueryError(validation.error);
      return;
    }

    setIsRunning(true);
    try {
      const output = await executeReadOnlyQuery(validation.sanitizedSql);
      setQueryResult(output);

      const check = evaluateChallengeResult(challenge, output.columns, output.rows);
      setEvaluation(check);

      if (check.passed) {
        setSolvedNow(true);
      }
    } catch (err) {
      setQueryResult(null);
      setQueryError(err?.message || 'SQL execution error. Check your syntax and column names.');
    } finally {
      setIsRunning(false);
    }
  };

  const netGatePoints = hintUnlocked ? challenge.points - challenge.hintCost : challenge.points;

  return (
    <div className="screen challenge-screen">
      <AmbientParticles count={18} />

      <div className="challenge-topbar">
        <button type="button" className="btn-ghost-sm" onClick={onBackToMap}>
          <ArrowLeft size={15} />
          <span>Return to Temple Map</span>
        </button>

        <div className="challenge-topbar-right">
          <span className="topbar-team-label">
            {team.teamName} · {team.members.join(' & ')}
          </span>
          <span className="hud-pill hud-pill--gold">
            <Trophy size={13} />
            <span>Team Score: <strong>{currentScore}</strong> PTS</span>
          </span>
          <span className={`diff-badge diff-badge--${challenge.difficulty.toLowerCase()}`}>
            {challenge.difficulty}
          </span>
          <span className="points-badge">
            <Award size={14} />
            <span>{challenge.points} PTS</span>
          </span>
        </div>
      </div>

      <motion.div
        className="challenge-chamber"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Left Column: Mission Briefing & Table Schema */}
        <section className="chamber-briefing">
          <div className="chamber-gate-eyebrow">
            <ScrollText size={15} />
            <span>GATE {challenge.id} OF 10 · TRIAL {challenge.roman}</span>
            {alreadyCompleted && (
              <span className="solved-pill">
                <CheckCircle2 size={13} /> Solved
              </span>
            )}
          </div>

          <h1 className="chamber-title">{challenge.title}</h1>
          <p className="chamber-story">{challenge.story}</p>

          <div className="mission-question-card">
            <span className="mission-question-label">SQL TRIAL OBJECTIVE</span>
            <p className="mission-question-text">{challenge.question}</p>
          </div>

          <HintPanel
            challengeId={challenge.id}
            hint={challenge.hint}
            concept={challenge.concept}
            hintCost={challenge.hintCost}
            gatePoints={challenge.points}
            currentScore={currentScore}
            isUnlocked={hintUnlocked}
            alreadyCompleted={alreadyCompleted}
            onUnlockHint={onUnlockHint}
          />

          {/* Table & Column Reference (NO records revealed) */}
          <div className="schema-panel">
            <div className="schema-header">
              <Database size={15} />
              <span>AVAILABLE TABLES & COLUMNS</span>
            </div>
            <div className="schema-grid">
              {TABLE_REFERENCE.map((tbl) => (
                <div key={tbl.name} className="schema-table-card">
                  <div className="schema-table-name">{tbl.name}</div>
                  <ul className="schema-col-list">
                    {tbl.columns.map((col) => (
                      <li key={col.name}>
                        <span className="col-name">{col.name}</span>
                        <span className="col-type">{col.type}</span>
                        {col.key && <span className="col-key">{col.key}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="schema-relation-note">
              Relationship: <code>treasures.explorer_id → explorers.id</code>
            </p>
          </div>
        </section>

        {/* Right Column: SQL Editor & Query Output */}
        <section className="chamber-workspace">
          <SQLEditor
            value={sqlText}
            onChange={setSqlText}
            onRun={handleRunQuery}
            isRunning={isRunning}
          />

          <QueryResults result={queryResult} error={queryError} evaluation={evaluation} />

          {/* Success Unlock CTA */}
          {solvedNow && (
            <motion.div
              className="chamber-unlock-cta"
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="unlock-cta-copy">
                <Sparkles size={20} className="unlock-cta-icon" />
                <div>
                  <strong>
                    {alreadyCompleted
                      ? `Gate ${challenge.id} Verified!`
                      : hintUnlocked
                      ? `Gate ${challenge.id} Unsealed! +${netGatePoints} Net PTS (${challenge.points} − ${challenge.hintCost} Hint)`
                      : `Gate ${challenge.id} Unsealed! +${challenge.points} Points Earned`}
                  </strong>
                  <span>
                    {challenge.id < 10
                      ? `Watch your explorer journey along the golden road to Gate ${challenge.id + 1}.`
                      : 'The final seal shatters! Step into the Legendary Treasure Chamber.'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn-gold btn-gold--lg"
                onClick={() => onChallengeSolved(challenge)}
              >
                <span>{challenge.id < 10 ? 'OPEN GATE & ADVANCE' : 'ENTER TREASURE CHAMBER'}</span>
                <ArrowRight size={17} />
              </button>
            </motion.div>
          )}
        </section>
      </motion.div>
    </div>
  );
}
