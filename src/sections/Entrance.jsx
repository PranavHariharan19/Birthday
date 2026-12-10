import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { content } from '../content';
import { saveEntrance } from '../lib/api';
import { startMusic } from '../lib/audio';
import { useReducedMotion } from '../lib/useReducedMotion';
import './Entrance.css';

const SESSION_KEY = 'birthday_entrance_no_count_v1';
const MAX_GROW_TAPS = 5;
const CONFETTI_COLORS = ['#e85d75', '#f4a261', '#ffbe5c', '#588b76', '#6b9ac4'];

function readSessionNoCount() {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    const parsed = Number.parseInt(raw ?? '0', 10);
    if (Number.isNaN(parsed) || parsed < 0) return 0;
    return Math.min(1000, parsed);
  } catch {
    return 0;
  }
}

export function Entrance({ onAccepted, onEnter, onExited }) {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const confettiInstanceRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const burstTimersRef = useRef([]);

  const [noCount, setNoCount] = useState(readSessionNoCount);
  const [accepted, setAccepted] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Mirror noCount to sessionStorage so a page refresh preserves the count.
  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, String(noCount));
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, [noCount]);

  // Background gentle fireworks/confetti loop on a dedicated canvas.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const fire = confetti.create(canvas, {
      resize: true,
      useWorker: false,
    });
    confettiInstanceRef.current = fire;

    if (reducedMotion) {
      return () => {
        fire.reset();
        confettiInstanceRef.current = null;
      };
    }

    let loopTimer = null;

    const launchAmbientFirework = () => {
      if (document.hidden) return;
      const fromLeft = Math.random() < 0.5;
      fire({
        particleCount: 22,
        spread: 62,
        startVelocity: 26,
        gravity: 0.75,
        scalar: 0.85,
        ticks: 160,
        origin: {
          x: fromLeft ? 0.14 + Math.random() * 0.18 : 0.68 + Math.random() * 0.18,
          y: 0.25 + Math.random() * 0.3,
        },
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
      });
    };

    const startLoop = () => {
      if (loopTimer !== null || document.hidden) return;
      launchAmbientFirework();
      loopTimer = window.setInterval(launchAmbientFirework, 1500);
    };

    const stopLoop = () => {
      if (loopTimer !== null) {
        window.clearInterval(loopTimer);
        loopTimer = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    startLoop();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      for (const timerId of burstTimersRef.current) {
        window.clearTimeout(timerId);
      }
      burstTimersRef.current = [];
      fire.reset();
      confettiInstanceRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const handleNoClick = () => {
    setNoCount((prev) => Math.min(1000, prev + 1));

    if (!reducedMotion) {
      setIsShaking(false);
      window.requestAnimationFrame(() => {
        setIsShaking(true);
      });
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setIsShaking(false);
      }, 400);
    }
  };

  const triggerCelebrationBurst = () => {
    const fire = confettiInstanceRef.current;
    if (!fire || reducedMotion) return;

    fire({
      particleCount: 95,
      spread: 95,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.55 },
      colors: CONFETTI_COLORS,
      disableForReducedMotion: true,
    });

    const t1 = window.setTimeout(() => {
      fire({
        particleCount: 60,
        angle: 60,
        spread: 65,
        startVelocity: 45,
        origin: { x: 0.12, y: 0.65 },
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
      });
    }, 220);

    const t2 = window.setTimeout(() => {
      fire({
        particleCount: 60,
        angle: 120,
        spread: 65,
        startVelocity: 45,
        origin: { x: 0.88, y: 0.65 },
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
      });
    }, 420);

    burstTimersRef.current.push(t1, t2);
  };

  const handleYesClick = () => {
    if (accepted) return;
    setAccepted(true);
    onAccepted?.();
    startMusic();
    triggerCelebrationBurst();
    // Never block entry if Supabase fails; saveEntrance queues retries silently.
    void saveEntrance(noCount);
  };

  const handleContinueClick = () => {
    if (isExiting) return;
    onEnter?.();

    if (reducedMotion) {
      onExited?.();
      return;
    }

    setIsExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onExited?.();
    }, 440);
  };

  const noLabels = content.entrance.noLabels;
  const noLabel = noLabels[Math.min(noCount, noLabels.length - 1)];

  const growStep = Math.min(noCount, MAX_GROW_TAPS);
  const isAtYesCap = noCount >= MAX_GROW_TAPS;

  const yesButtonStyle = {
    fontSize: `${1.05 + growStep * 0.08}rem`,
    paddingBlock: `${0.85 + growStep * 0.06}rem`,
    paddingInline: `${2.1 + growStep * 0.2}rem`,
  };

  // Shrink No progressively while preserving >= 36px height and >= 13px (0.8125rem) label.
  const noButtonStyle = {
    fontSize: `${1.0 - growStep * 0.0375}rem`,
    paddingBlock: `${0.78 - growStep * 0.075}rem`,
    paddingInline: `${1.7 - growStep * 0.15}rem`,
  };

  let resultMessage = content.entrance.resultZero;
  if (noCount === 1) {
    resultMessage = content.entrance.resultOne;
  } else if (noCount > 1) {
    resultMessage = content.entrance.resultMany(noCount);
  }

  return (
    <section
      className={`entrance-screen${isExiting ? ' is-exiting' : ''}`}
      aria-labelledby="entrance-title"
    >
      <canvas ref={canvasRef} className="entrance-canvas" aria-hidden="true" />

      <div className="entrance-card-shell">
        <div className="entrance-card-halo" aria-hidden="true" />
        <div
          className={`entrance-card is-entering${isShaking ? ' is-shaking' : ''}`}
          aria-live="polite"
        >
          <span className="entrance-corner-sparkle entrance-corner-sparkle--tl" aria-hidden="true">
            ✦
          </span>
          <span className="entrance-corner-sparkle entrance-corner-sparkle--br" aria-hidden="true">
            ✦
          </span>
          <p className="entrance-eyebrow">{content.entrance.eyebrow}</p>

          {!accepted ? (
            <>
              <h1 id="entrance-title" className="entrance-question">
                {content.entrance.question}
              </h1>

              <div className="entrance-actions">
                <button
                  type="button"
                  className={`entrance-yes-btn${isAtYesCap ? ' is-pulsing' : ''}`}
                  style={yesButtonStyle}
                  onClick={handleYesClick}
                >
                  {content.entrance.yesLabel}
                </button>

                <button
                  type="button"
                  className="entrance-no-btn"
                  style={noButtonStyle}
                  onClick={handleNoClick}
                >
                  {noLabel}
                </button>
              </div>
            </>
          ) : (
            <div className="entrance-result">
              <span className="entrance-result-badge">{content.entrance.resultBadge}</span>
              <h1 id="entrance-title" className="entrance-result-text">
                {resultMessage}
              </h1>
              <div className="entrance-continue-wrap">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleContinueClick}
                  autoFocus
                >
                  {content.entrance.continueLabel}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
