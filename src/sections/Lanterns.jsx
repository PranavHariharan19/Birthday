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
    const durationSec = reducedMotion ? 4.3 : Number((9.5 + Math.random() * 2.5).toFixed(2));
    const newLantern = {
      id,
      text: trimmed,
      xPercent: Math.round(14 + Math.random() * 72),
      swayPx: Math.round((Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 20)),
      durationSec,
      scale: Number((0.92 + Math.random() * 0.14).toFixed(2)),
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
