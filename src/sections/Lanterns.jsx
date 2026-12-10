import { useEffect, useId, useRef, useState } from 'react';
import { content } from '../content';
import { saveWish } from '../lib/api';
import { useReducedMotion } from '../lib/useReducedMotion';
import { Lantern } from '../components/Lantern';
import './Lanterns.css';

const MAX_ONSCREEN_LANTERNS = 15;

// Lightweight deterministic starfield (no canvas loop overhead)
const STARS = Array.from({ length: 38 }, (_, i) => ({
  id: i,
  left: ((i * 37 + 11) % 96) + 2,
  top: ((i * 53 + 7) % 86) + 3,
  size: (i % 3) + 1.5,
  delay: ((i * 0.43) % 3.5).toFixed(2),
  duration: (2.6 + (i % 4) * 0.85).toFixed(2),
}));

// Distant ambient sky lanterns for foreground/background depth
const AMBIENT_LANTERNS = [
  { id: 'amb-1', left: 10, scale: 0.78, delay: '-2s', duration: '18s', staticTop: '24%' },
  { id: 'amb-2', left: 26, scale: 0.62, delay: '-11s', duration: '22s', staticTop: '14%' },
  { id: 'amb-3', left: 74, scale: 0.68, delay: '-6s', duration: '20s', staticTop: '19%' },
  { id: 'amb-4', left: 90, scale: 0.82, delay: '-14s', duration: '17s', staticTop: '30%' },
];

export function Lanterns() {
  const reducedMotion = useReducedMotion();
  const inputId = useId();
  const hintId = useId();
  const sectionRef = useRef(null);
  const inputRef = useRef(null);
  const nextIdRef = useRef(1);
  const cleanupTimersRef = useRef(new Map());

  const [wishText, setWishText] = useState('');
  const [lanterns, setLanterns] = useState([]);
  const [sentCount, setSentCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const maxLength = content.lanterns.maxLength;

  // Pause twinkling stars & lantern animations when off-screen or tab is hidden.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let isVisible = true;

    const syncPaused = () => {
      setIsPaused(document.hidden || !isVisible);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
        }
        syncPaused();
      },
      { rootMargin: '120px' }
    );

    observer.observe(section);
    document.addEventListener('visibilitychange', syncPaused);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPaused);
    };
  }, []);

  // Clear lantern removal timers on unmount.
  useEffect(() => {
    const timers = cleanupTimersRef.current;
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId);
      }
      timers.clear();
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = wishText.trim().slice(0, maxLength);
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }

    const id = nextIdRef.current++;
    const isMidDepth = id % 2 === 0;
    const durationSec = reducedMotion
      ? 4.3
      : Number(((isMidDepth ? 10.6 : 9.4) + Math.random() * 1.8).toFixed(2));
    const newLantern = {
      id,
      text: trimmed,
      depth: isMidDepth ? 'mid' : 'near',
      xPercent: Math.round(14 + Math.random() * 72),
      swayPx: Math.round((Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 20)),
      durationSec,
      scale: Number(((isMidDepth ? 0.86 : 0.98) + Math.random() * 0.1).toFixed(2)),
      staticTopPercent: Math.round(12 + ((id * 17) % 44)),
    };

    setLanterns((prev) => {
      const updated = [...prev, newLantern];
      if (updated.length <= MAX_ONSCREEN_LANTERNS) return updated;
      const dropped = updated.slice(0, updated.length - MAX_ONSCREEN_LANTERNS);
      for (const item of dropped) {
        const t = cleanupTimersRef.current.get(item.id);
        if (t) {
          window.clearTimeout(t);
          cleanupTimersRef.current.delete(item.id);
        }
      }
      return updated.slice(-MAX_ONSCREEN_LANTERNS);
    });

    const removeTimer = window.setTimeout(() => {
      setLanterns((prev) => prev.filter((item) => item.id !== id));
      cleanupTimersRef.current.delete(id);
    }, durationSec * 1000 + 250);
    cleanupTimersRef.current.set(id, removeTimer);

    setSentCount((prev) => prev + 1);
    setWishText('');
    inputRef.current?.focus();

    // Non-blocking save with persistent retry queue if offline/failed.
    void saveWish(trimmed);
  };

  const handleInputChange = (e) => {
    setWishText(e.target.value.slice(0, maxLength));
  };

  const trimmedLength = wishText.trim().length;

  return (
    <section
      ref={sectionRef}
      id="lanterns"
      className={`story-section lanterns-section${isPaused ? ' is-paused' : ''}`}
      aria-labelledby="lanterns-title"
    >
      <div className="sky-stars" aria-hidden="true">
        {STARS.map((star) => (
          <span
            key={star.id}
            className="sky-star"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--twinkle-delay': `${star.delay}s`,
              '--twinkle-duration': `${star.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Crescent Moon */}
      <svg
        className="sky-crescent-moon"
        width="76"
        height="76"
        viewBox="0 0 80 80"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4cf" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#fff4cf" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="36" fill="url(#moonHalo)" />
        <path
          d="M46 18 C32 20 22 32 24 46 C26 59 38 67 51 64 C40 62 34 52 35 41 C36 30 41 23 46 18 Z"
          fill="#fff3c4"
        />
      </svg>

      {/* Distant Ambient Sky Lanterns */}
      <div className="sky-ambient-lanterns" aria-hidden="true">
        {AMBIENT_LANTERNS.map((amb) => (
          <span
            key={amb.id}
            className="ambient-lantern"
            style={{
              left: `${amb.left}%`,
              '--amb-scale': amb.scale,
              '--amb-delay': amb.delay,
              '--amb-duration': amb.duration,
              '--amb-static-top': amb.staticTop,
            }}
          />
        ))}
      </div>

      {/* Horizon Silhouette */}
      <svg
        className="sky-horizon"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 112 Q190 58 380 96 T760 88 T1140 94 T1440 76 L1440 160 L0 160 Z"
          fill="#101634"
          opacity="0.85"
        />
        <path
          d="M0 128 Q140 100 300 122 T640 114 T980 126 T1280 104 L1440 120 L1440 160 L0 160 Z"
          fill="#070a18"
        />
      </svg>

      <div className="section-inner">
        <header className="section-header lanterns-header">
          <p className="section-eyebrow lanterns-eyebrow">{content.lanterns.eyebrow}</p>
          <h2 id="lanterns-title" className="section-title">
            {content.lanterns.title}
          </h2>
          <p className="lanterns-prompt">{content.lanterns.prompt}</p>
        </header>

        <div className="lanterns-sky-stage">
          {lanterns.map((lantern) => (
            <Lantern key={lantern.id} lantern={lantern} />
          ))}
        </div>

        <div className="lanterns-composer-wrap">
          <form className="lanterns-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor={inputId} className="sr-only">
              {content.lanterns.prompt}
            </label>

            <div className="lanterns-input-row">
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                className="lanterns-input"
                value={wishText}
                onChange={handleInputChange}
                maxLength={maxLength}
                placeholder={content.lanterns.inputPlaceholder}
                aria-describedby={hintId}
                autoComplete="off"
              />
              <button
                type="submit"
                className="lanterns-send-btn"
                disabled={trimmedLength === 0}
              >
                {content.lanterns.sendLabel}
              </button>
            </div>

            <div className="lanterns-meta-row">
              <span id={hintId}>{content.lanterns.sendHint}</span>
              <span
                className={`lanterns-counter${
                  wishText.length >= maxLength - 15 ? ' is-near-limit' : ''
                }`}
                aria-live="polite"
              >
                {wishText.length}/{maxLength}
              </span>
            </div>
          </form>

          <p className="lanterns-session-count" aria-live="polite">
            {sentCount > 0 ? content.lanterns.countLabel(sentCount) : ''}
          </p>
        </div>
      </div>
    </section>
  );
}
