import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHALLENGES } from './data/challenges';
import { getTeamById } from './data/teams';
import { initDatabase } from './database/sqlEngine';
import {
  loadActiveSession,
  saveActiveSession,
  clearActiveSession,
  loadTeamProgress,
  saveTeamProgress,
  calculateTeamScore,
} from './utils/progressStorage';
import Login from './components/Login';
import TempleIntro from './components/TempleIntro';
import TreasureMap from './components/TreasureMap';
import ChallengeScreen from './components/ChallengeScreen';
import TreasureVictory from './components/TreasureVictory';

const screenTransition = {
  initial: { opacity: 0, scale: 0.985, filter: 'blur(4px)' },
  animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, scale: 1.015, filter: 'blur(4px)' },
  transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
};

export default function App() {
  const [session, setSession] = useState(() => {
    const saved = loadActiveSession();
    if (!saved) return null;
    const team = getTeamById(saved.teamId);
    if (!team) return null;
    return { team, memberName: saved.memberName };
  });

  const [progress, setProgress] = useState(() => {
    const saved = loadActiveSession();
    if (!saved) return null;
    return loadTeamProgress(saved.teamId);
  });

  const [screen, setScreen] = useState(() => {
    const saved = loadActiveSession();
    if (!saved) return 'login';
    const prog = loadTeamProgress(saved.teamId);
    return prog.completedDoors.length > 0 ? 'map' : 'intro';
  });

  const [activeChallengeId, setActiveChallengeId] = useState(null);
  const [pendingJourney, setPendingJourney] = useState(null);

  useEffect(() => {
    initDatabase().catch((err) => {
      console.error('SQL.js initialization error:', err);
    });
  }, []);

  const handleLoginSuccess = (team, memberName) => {
    const loadedProgress = loadTeamProgress(team.id);
    saveActiveSession(team.id, memberName);
    setSession({ team, memberName });
    setProgress(loadedProgress);
    setPendingJourney(null);
    setActiveChallengeId(null);
    setScreen('intro');
  };

  const handleLogout = () => {
    clearActiveSession();
    setSession(null);
    setProgress(null);
    setActiveChallengeId(null);
    setPendingJourney(null);
    setScreen('login');
  };

  const handleStartGame = () => {
    setScreen('map');
  };

  const handleSelectDoor = (doorId) => {
    if (!progress) return;
    const isAccessible =
      doorId === progress.currentUnlockedDoor || progress.completedDoors.includes(doorId);
    if (!isAccessible) return;

    setActiveChallengeId(doorId);
    setScreen('challenge');
  };

  const handleUnlockHint = (challengeId) => {
    if (!session || !progress) return;
    if (progress.unlockedHints.includes(challengeId)) return;

    const updatedHints = [...progress.unlockedHints, challengeId].sort((a, b) => a - b);
    const updatedScore = calculateTeamScore(progress.completedDoors, updatedHints);

    const updatedProgress = {
      ...progress,
      unlockedHints: updatedHints,
      score: updatedScore,
    };

    setProgress(updatedProgress);
    saveTeamProgress(session.team.id, updatedProgress);
  };

  const handleChallengeSolved = (challenge) => {
    if (!session || !progress) return;

    const alreadySolved = progress.completedDoors.includes(challenge.id);
    const updatedCompleted = alreadySolved
      ? progress.completedDoors
      : [...progress.completedDoors, challenge.id].sort((a, b) => a - b);

    const updatedScore = calculateTeamScore(updatedCompleted, progress.unlockedHints);
    const netDeltaAwarded = Math.max(0, updatedScore - progress.score);

    const nextUnlocked = Math.min(10, Math.max(progress.currentUnlockedDoor, challenge.id + 1));
    const completedAllTen = updatedCompleted.length === CHALLENGES.length;

    const updatedProgress = {
      ...progress,
      completedDoors: updatedCompleted,
      score: updatedScore,
      currentUnlockedDoor: nextUnlocked,
      hasCompletedTemple: completedAllTen,
    };

    setProgress(updatedProgress);
    saveTeamProgress(session.team.id, updatedProgress);

    setActiveChallengeId(null);
    setScreen('map');

    if (!alreadySolved || challenge.id === 10) {
      setPendingJourney({
        fromDoor: challenge.id,
        toDoor: challenge.id < 10 ? challenge.id + 1 : 11,
        pointsAwarded: alreadySolved ? 0 : netDeltaAwarded,
        triggerVictory: challenge.id === 10 && completedAllTen,
      });
    }
  };

  const handleJourneyComplete = useCallback(() => {
    setPendingJourney((current) => {
      if (current && current.triggerVictory) {
        setScreen('victory');
      }
      return null;
    });
  }, []);

  const renderActiveScreen = () => {
    if (screen === 'login' || !session || !progress) {
      return (
        <motion.div key="login" {...screenTransition}>
          <Login onLoginSuccess={handleLoginSuccess} />
        </motion.div>
      );
    }

    if (screen === 'intro') {
      return (
        <motion.div key="intro" {...screenTransition}>
          <TempleIntro
            team={session.team}
            memberName={session.memberName}
            progress={progress}
            onStartGame={handleStartGame}
            onLogout={handleLogout}
          />
        </motion.div>
      );
    }

    if (screen === 'challenge' && activeChallengeId) {
      const challenge = CHALLENGES.find((c) => c.id === activeChallengeId);
      if (challenge) {
        return (
          <motion.div key={`challenge-${challenge.id}`} {...screenTransition}>
            <ChallengeScreen
              challenge={challenge}
              team={session.team}
              currentScore={progress.score}
              alreadyCompleted={progress.completedDoors.includes(challenge.id)}
              hintUnlocked={progress.unlockedHints.includes(challenge.id)}
              onUnlockHint={handleUnlockHint}
              onBackToMap={() => {
                setActiveChallengeId(null);
                setScreen('map');
              }}
              onChallengeSolved={handleChallengeSolved}
            />
          </motion.div>
        );
      }
    }

    if (screen === 'victory') {
      return (
        <motion.div key="victory" {...screenTransition}>
          <TreasureVictory
            team={session.team}
            progress={progress}
            onReturnToMap={() => setScreen('map')}
            onLogout={handleLogout}
          />
        </motion.div>
      );
    }

    return (
      <motion.div key="map" {...screenTransition}>
        <TreasureMap
          team={session.team}
          memberName={session.memberName}
          progress={progress}
          pendingJourney={pendingJourney}
          onJourneyComplete={handleJourneyComplete}
          onSelectDoor={handleSelectDoor}
          onOpenTreasureVault={() => setScreen('victory')}
          onLogout={handleLogout}
        />
      </motion.div>
    );
  };

  return <AnimatePresence mode="wait">{renderActiveScreen()}</AnimatePresence>;
}
