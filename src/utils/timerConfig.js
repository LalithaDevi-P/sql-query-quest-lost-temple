/**
 * Event Timer Architecture (INACTIVE BY DEFAULT)
 *
 * The event organizer can activate the competition countdown later by setting:
 * - enabled: true
 * - eventStartISO: ISO 8601 timestamp for event start (e.g. '2026-12-05T10:00:00+05:30')
 * - durationMinutes: total competition duration in minutes (e.g. 60)
 */
export const EVENT_TIMER_CONFIG = {
  enabled: false,
  eventStartISO: null,
  durationMinutes: null,
};

export function getTimerState(config = EVENT_TIMER_CONFIG, nowMs = Date.now()) {
  if (!config.enabled || !config.eventStartISO || !config.durationMinutes) {
    return { active: false, phase: 'disabled', remainingMs: 0 };
  }

  const startMs = new Date(config.eventStartISO).getTime();
  if (Number.isNaN(startMs)) {
    return { active: false, phase: 'disabled', remainingMs: 0 };
  }

  const endMs = startMs + config.durationMinutes * 60 * 1000;

  if (nowMs < startMs) {
    return { active: true, phase: 'countdown', remainingMs: startMs - nowMs };
  }
  if (nowMs <= endMs) {
    return { active: true, phase: 'running', remainingMs: endMs - nowMs };
  }
  return { active: true, phase: 'ended', remainingMs: 0 };
}

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}
