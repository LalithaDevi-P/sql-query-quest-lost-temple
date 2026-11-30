import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { EVENT_TIMER_CONFIG, getTimerState, formatDuration } from '../utils/timerConfig';

export default function EventTimer({ config = EVENT_TIMER_CONFIG }) {
  const [timer, setTimer] = useState(() => getTimerState(config));

  useEffect(() => {
    if (!config.enabled) return undefined;
    const id = setInterval(() => {
      setTimer(getTimerState(config));
    }, 1000);
    return () => clearInterval(id);
  }, [config]);

  if (!timer.active) return null;

  const label =
    timer.phase === 'countdown'
      ? 'Starts In'
      : timer.phase === 'running'
      ? 'Time Left'
      : 'Time Up';

  return (
    <div className={`hud-pill hud-timer hud-timer--${timer.phase}`}>
      <Clock size={14} />
      <span className="hud-timer-label">{label}:</span>
      <span className="hud-timer-value">{formatDuration(timer.remainingMs)}</span>
    </div>
  );
}
