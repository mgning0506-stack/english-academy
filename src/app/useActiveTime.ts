import { useEffect, useRef } from 'react';
import { addActiveSeconds } from '../services/learning';

const IDLE_AFTER_MS = 60_000;
const FLUSH_EVERY_MS = 15_000;

/**
 * Mesure le temps réellement actif d’une séance : l’onglet est visible et l’apprenant
 * a interagi depuis moins d’une minute. Le temps est enregistré toutes les 15 s et à la sortie.
 */
export function useActiveTime(sessionId: string | null, enabled: boolean): void {
  const lastInput = useRef(0);
  const pending = useRef(0);

  useEffect(() => {
    if (!sessionId || !enabled) return;
    const onInput = () => {
      lastInput.current = Date.now();
    };
    const events = ['pointerdown', 'keydown', 'input', 'scroll', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, onInput, { passive: true }));
    lastInput.current = Date.now();

    let previousTick = Date.now();
    const tick = window.setInterval(() => {
      const now = Date.now();
      const active = document.visibilityState === 'visible' && now - lastInput.current < IDLE_AFTER_MS;
      if (active) pending.current += (now - previousTick) / 1000;
      previousTick = now;
    }, 1000);

    const flush = () => {
      const seconds = Math.floor(pending.current);
      if (seconds > 0) {
        pending.current -= seconds;
        void addActiveSeconds(sessionId, seconds);
      }
    };
    const flusher = window.setInterval(flush, FLUSH_EVERY_MS);
    const onHide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', onHide);

    return () => {
      events.forEach((e) => window.removeEventListener(e, onInput));
      window.clearInterval(tick);
      window.clearInterval(flusher);
      document.removeEventListener('visibilitychange', onHide);
      flush();
    };
  }, [sessionId, enabled]);
}
