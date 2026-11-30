import { CHALLENGES } from '../data/challenges';

const SESSION_KEY = 'sql_quest_active_session_v1';
const TEAM_PREFIX = 'sql_quest_team_progress_v1_';

/**
 * Computes exact team score:
 * Sum of points for all completed doors minus hint penalties for all unlocked hints (floored at 0).
 */
export function calculateTeamScore(completedDoors = [], unlockedHints = []) {
  const earned = completedDoors.reduce((sum, id) => {
    const ch = CHALLENGES.find((c) => c.id === id);
    return sum + (ch ? ch.points : 0);
  }, 0);

  const penalty = unlockedHints.reduce((sum, id) => {
    const ch = CHALLENGES.find((c) => c.id === id);
    return sum + (ch ? ch.hintCost : 0);
  }, 0);

  return Math.max(0, earned - penalty);
}

export function createInitialProgress(teamId) {
  return {
    teamId,
    completedDoors: [],
    unlockedHints: [],
    score: 0,
    currentUnlockedDoor: 1,
    hasCompletedTemple: false,
    lastUpdated: new Date().toISOString(),
  };
}

export function loadTeamProgress(teamId) {
  try {
    const raw = localStorage.getItem(`${TEAM_PREFIX}${teamId}`);
    if (!raw) return createInitialProgress(teamId);
    const parsed = JSON.parse(raw);
    const completedDoors = Array.isArray(parsed.completedDoors) ? parsed.completedDoors : [];
    const unlockedHints = Array.isArray(parsed.unlockedHints) ? parsed.unlockedHints : [];
    return {
      teamId,
      completedDoors,
      unlockedHints,
      score: calculateTeamScore(completedDoors, unlockedHints),
      currentUnlockedDoor:
        typeof parsed.currentUnlockedDoor === 'number' ? parsed.currentUnlockedDoor : 1,
      hasCompletedTemple: Boolean(parsed.hasCompletedTemple),
      lastUpdated: parsed.lastUpdated || new Date().toISOString(),
    };
  } catch {
    return createInitialProgress(teamId);
  }
}

export function saveTeamProgress(teamId, progress) {
  try {
    const completedDoors = Array.isArray(progress.completedDoors) ? progress.completedDoors : [];
    const unlockedHints = Array.isArray(progress.unlockedHints) ? progress.unlockedHints : [];
    const payload = {
      ...progress,
      teamId,
      completedDoors,
      unlockedHints,
      score: calculateTeamScore(completedDoors, unlockedHints),
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(`${TEAM_PREFIX}${teamId}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveActiveSession(teamId, memberName) {
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ teamId, memberName, loggedInAt: new Date().toISOString() })
    );
  } catch {
    // Ignore
  }
}

export function loadActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.teamId && parsed.memberName) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function clearActiveSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}
