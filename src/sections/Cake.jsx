import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { content } from '../content';
import { useReducedMotion } from '../lib/useReducedMotion';
import { Lightbox } from '../components/Lightbox';
import './Cake.css';

const CANDLE_POSITIONS = [
  { x: 108, stripe: '#e85d75' },
  { x: 144, stripe: '#6b9ac4' },
  { x: 180, stripe: '#f4a261' },
  { x: 216, stripe: '#588b76' },
  { x: 252, stripe: '#b56576' },
];

// Curated settled offsets around the cake (supports 5–8 photos).
const SCATTER_SLOTS = [
  { x: -375, y: -175, rot: -10 },
  { x: 375, y: -175, rot: 9 },
  { x: -170, y: -230, rot: -5 },
  { x: 170, y: -230, rot: 6 },
  { x: -355, y: 30, rot: 7 },
  { x: 355, y: 30, rot: -8 },
  { x: -245, y: -85, rot: -6 },
  { x: 245, y: -85, rot: 5 },
];

const CONFETTI_COLORS = ['#e85d75', '#f4a261', '#ffbe5c', '#588b76', '#6b9ac4'];

export function Cake() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiInstanceRef = useRef(null);
  const photoRefs = useRef([]);
  const pauseHintTimerRef = useRef(null);
  const sequenceTimersRef = useRef([]);
  const wobbleTimerRef = useRef(null);

  const [litCandles, setLitCandles] = useState([true, true, true, true, true]);
  const [smokingCandles, setSmokingCandles] = useState([false, false, false, false, false]);
  const [isWobbling, setIsWobbling] = useState(false);
  const [showKeepGoing, setShowKeepGoing] = useState(false);
  const [isDimmed, setIsDimmed] = useState(false);
  const [photosErupted, setPhotosErupted] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  const photos = content.cake.cakePhotos.slice(0, 8);
  const allOut = litCandles.every((isLit) => !isLit);

  // Pause candle animations when section is off-screen or tab is hidden.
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

  // Dedicated confetti instance for the cake burst.
  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return undefined;

    const fire = confetti.create(canvas, { resize: true, useWorker: false });
    confettiInstanceRef.current = fire;

    return () => {
      fire.reset();
      confettiInstanceRef.current = null;
    };
  }, []);

  // Clean up pending timers on unmount.
  useEffect(() => {
    return () => {
      if (pauseHintTimerRef.current) window.clearTimeout(pauseHintTimerRef.current);
      if (wobbleTimerRef.current) window.clearTimeout(wobbleTimerRef.current);
      for (const id of sequenceTimersRef.current) window.clearTimeout(id);
    };
  }, []);

  // GSAP arc eruption when all candles go out.
  useEffect(() => {
    if (!photosErupted) return undefined;

    const cards = photoRefs.current.slice(0, photos.length).filter(Boolean);
    if (cards.length === 0) return undefined;

    const stageWidth = stageRef.current?.clientWidth || 1000;
    const spreadScale = Math.min(1, Math.max(0.76, (stageWidth - 180) / 780));

    const ctx = gsap.context(() => {
      cards.forEach((card, index) => {
        const slot = SCATTER_SLOTS[index % SCATTER_SLOTS.length];
        const targetX = Math.round(slot.x * spreadScale);
        const targetY = slot.y;

        if (reducedMotion) {
          gsap.set(card, {
            x: targetX,
            y: targetY,
            rotation: slot.rot,
            scale: 1,
            opacity: 1,
          });
          return;
        }

        const tl = gsap.timeline({ delay: index * 0.08 });
        tl.fromTo(
          card,
          { x: 0, y: 20, scale: 0.2, rotation: 0, opacity: 0 },
          {
            x: targetX * 0.55,
            y: targetY - 115,
            scale: 0.94,
            rotation: slot.rot * 0.5,
            opacity: 1,
            duration: 0.38,
            ease: 'power2.out',
          }
        ).to(card, {
          x: targetX,
          y: targetY,
          scale: 1,
          rotation: slot.rot,
          duration: 0.48,
          ease: 'back.out(1.35)',
        });
      });
    }, stageRef);

    return () => ctx.revert();
  }, [photosErupted, photos.length, reducedMotion]);

  const scheduleKeepGoingHint = () => {
    if (pauseHintTimerRef.current) {
      window.clearTimeout(pauseHintTimerRef.current);
    }
    setShowKeepGoing(false);
    pauseHintTimerRef.current = window.setTimeout(() => {
      setShowKeepGoing(true);
    }, 2600);
  };

  const handleCakeTap = () => {
    if (allOut) return;

    const litIndices = litCandles
      .map((isLit, idx) => (isLit ? idx : -1))
      .filter((idx) => idx !== -1);

    if (litIndices.length === 0) return;

    // Extinguish 1 or 2 random remaining candles per tap.
    const countToBlow =
      litIndices.length === 1 ? 1 : Math.random() < 0.55 ? 2 : 1;
    const shuffled = [...litIndices].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, countToBlow);

    const nextLit = litCandles.map((isLit, idx) =>
      chosen.includes(idx) ? false : isLit
    );
    const nextSmoke = smokingCandles.map((s, idx) =>
      chosen.includes(idx) ? true : s
    );

    setLitCandles(nextLit);
    setSmokingCandles(nextSmoke);

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(35);
    }

    if (!reducedMotion) {
      setIsWobbling(false);
      window.requestAnimationFrame(() => setIsWobbling(true));
      if (wobbleTimerRef.current) window.clearTimeout(wobbleTimerRef.current);
      wobbleTimerRef.current = window.setTimeout(() => setIsWobbling(false), 380);
    }

    const willAllBeOut = nextLit.every((isLit) => !isLit);
    if (!willAllBeOut) {
      scheduleKeepGoingHint();
      return;
    }

    // All candles are now out: dim briefly, fire confetti, erupt photos.
    if (pauseHintTimerRef.current) window.clearTimeout(pauseHintTimerRef.current);
    setShowKeepGoing(false);
    setIsDimmed(true);

    const t1 = window.setTimeout(
      () => {
        setIsDimmed(false);
        if (!reducedMotion && confettiInstanceRef.current) {
          confettiInstanceRef.current({
            particleCount: 110,
            spread: 105,
            startVelocity: 44,
            origin: { x: 0.5, y: 0.56 },
            colors: CONFETTI_COLORS,
            disableForReducedMotion: true,
          });
        }
        setPhotosErupted(true);
      },
      reducedMotion ? 180 : 480
    );

    sequenceTimersRef.current.push(t1);
  };

  const handleReplay = () => {
    for (const id of sequenceTimersRef.current) window.clearTimeout(id);
    sequenceTimersRef.current = [];
    if (pauseHintTimerRef.current) window.clearTimeout(pauseHintTimerRef.current);
    setLightboxIndex(null);
    setPhotosErupted(false);
    setIsDimmed(false);
    setShowKeepGoing(false);
    setSmokingCandles([false, false, false, false, false]);
    setLitCandles([true, true, true, true, true]);
  };

  const remainingCount = litCandles.filter(Boolean).length;
  const litRatio = remainingCount / CANDLE_POSITIONS.length;

  return (
    <section
      ref={sectionRef}
      id="cake"
      className={`story-section cake-section${isPaused ? ' is-paused' : ''}`}
      style={{ '--candle-glow': litRatio }}
      aria-labelledby="cake-title"
    >
      <div className="cake-candlelight-aura" aria-hidden="true" />
      <div className={`cake-dim-overlay${isDimmed ? ' is-active' : ''}`} aria-hidden="true" />
      <canvas ref={confettiCanvasRef} className="cake-confetti-canvas" aria-hidden="true" />

      <div className="section-inner">
        <header className="section-header cake-header">
          <p className="section-eyebrow">{content.cake.eyebrow}</p>
          <h2 id="cake-title" className="section-title">
            {allOut && photosErupted ? content.cake.allOutTitle : content.cake.title}
          </h2>
          <div className="cake-hint-wrap" aria-live="polite">
            <p className="section-subtitle">
              {allOut && photosErupted ? content.cake.allOutSubtitle : content.cake.hint}
            </p>
            <p className={`cake-keep-going${showKeepGoing && !allOut ? ' is-visible' : ''}`}>
              {content.cake.keepGoingHint}
            </p>
          </div>
        </header>

        <div ref={stageRef} className="cake-stage">
          {photosErupted && (
            <div className="cake-photos-layer">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  ref={(el) => {
                    photoRefs.current[index] = el;
                  }}
                  type="button"
                  className="cake-photo-card"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={content.cake.openPhotoLabel(photo.caption)}
                >
                  <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
                  <span className="cake-photo-caption">{photo.caption}</span>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className={`cake-trigger${isWobbling ? ' is-wobbling' : ''}`}
            onClick={handleCakeTap}
            disabled={allOut}
            aria-label={content.cake.cakeAriaLabel(remainingCount)}
          >
            <svg
              className="cake-svg"
              viewBox="0 0 360 282"
              role="img"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="cakeFrostingGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffd166" stopOpacity="0.65" />
                  <stop offset="65%" stopColor="#ffbe5c" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#ffbe5c" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft stand shadow */}
              <ellipse cx="180" cy="273" rx="112" ry="8" fill="rgba(43, 33, 41, 0.1)" />

              {/* Plate / Cake Stand */}
              <ellipse cx="180" cy="242" rx="146" ry="20" fill="#f3e3d8" stroke="#dfcabd" strokeWidth="2" />
              <ellipse cx="180" cy="236" rx="128" ry="14" fill="#fffaf5" />
              <path d="M155 256 L205 256 L216 270 L144 270 Z" fill="#ead6ca" />
              <path d="M161 258 L175 258 L170 268 L151 268 Z" fill="rgba(255,255,255,0.45)" />

              {/* Bottom Cake Tier */}
              <rect x="64" y="158" width="232" height="78" rx="16" fill="#ffd6dc" stroke="#f0b6c0" strokeWidth="2" />
              <rect x="74" y="216" width="212" height="12" rx="6" fill="rgba(232, 93, 117, 0.08)" />
              <path
                d="M64 176 Q88 194 112 176 T160 176 T208 176 T256 176 T296 176 L296 158 Q296 146 280 146 L80 146 Q64 146 64 158 Z"
                fill="#fff5f7"
              />
              <path d="M84 154 Q180 149 276 154" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" fill="none" />

              {/* Top Cake Tier */}
              <rect x="92" y="102" width="176" height="58" rx="14" fill="#ffbe98" stroke="#f3a47b" strokeWidth="2" />
              <rect x="102" y="144" width="156" height="9" rx="4.5" fill="rgba(217, 108, 67, 0.1)" />
              <path
                d="M92 118 Q114 134 136 118 T180 118 T224 118 T268 118 L268 102 Q268 92 254 92 L106 92 Q92 92 92 102 Z"
                fill="#fffaf3"
              />
              <path d="M110 99 Q180 95 250 99" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" fill="none" />

              {/* Reactive candlelight glow pool on top frosting */}
              <ellipse
                cx="180"
                cy="98"
                rx="90"
                ry="22"
                fill="url(#cakeFrostingGlow)"
                style={{ opacity: litRatio, transition: 'opacity 360ms ease' }}
              />

              {/* Sprinkles */}
              <rect x="115" y="103" width="8" height="3" rx="1.5" transform="rotate(-18 115 103)" fill="#e85d75" />
              <rect x="158" y="106" width="8" height="3" rx="1.5" transform="rotate(24 158 106)" fill="#588b76" />
              <rect x="206" y="102" width="8" height="3" rx="1.5" transform="rotate(-12 206 102)" fill="#6b9ac4" />
              <rect x="242" y="107" width="8" height="3" rx="1.5" transform="rotate(20 242 107)" fill="#f4a261" />
              <circle cx="132" cy="202" r="4" fill="#e85d75" opacity="0.7" />
              <circle cx="180" cy="206" r="4" fill="#f4a261" opacity="0.75" />
              <circle cx="228" cy="202" r="4" fill="#588b76" opacity="0.7" />

              {/* 5 Candles */}
              {CANDLE_POSITIONS.map((candle, idx) => {
                const isLit = litCandles[idx];
                const isSmoking = smokingCandles[idx];
                return (
                  <g key={candle.x}>
                    {/* Candle Body */}
                    <rect
                      x={candle.x - 6}
                      y="52"
                      width="12"
                      height="44"
                      rx="4"
                      fill="#fffdf9"
                      stroke="#ead9ce"
                      strokeWidth="1.5"
                    />
                    <path
                      d={`M${candle.x - 5} 62 L${candle.x + 5} 68 M${candle.x - 5} 75 L${candle.x + 5} 81 M${candle.x - 5} 88 L${candle.x + 5} 94`}
                      stroke={candle.stripe}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {/* Wick */}
                    <line
                      x1={candle.x}
                      y1="44"
                      x2={candle.x}
                      y2="52"
                      stroke="#4a3b42"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* Animated Flame */}
                    {isLit && (
                      <g className={`cake-flame cake-flame--delay-${idx}`}>
                        <ellipse
                          cx={candle.x}
                          cy="32"
                          rx="11"
                          ry="14"
                          fill="rgba(255, 190, 92, 0.35)"
                        />
                        <path
                          d={`M${candle.x} 16 C${candle.x + 8} 25 ${candle.x + 8} 38 ${candle.x} 42 C${candle.x - 8} 38 ${candle.x - 8} 25 ${candle.x} 16 Z`}
                          fill="#ff9f1c"
                        />
                        <path
                          d={`M${candle.x} 24 C${candle.x + 4} 30 ${candle.x + 4} 38 ${candle.x} 41 C${candle.x - 4} 38 ${candle.x - 4} 30 ${candle.x} 24 Z`}
                          fill="#fff3b0"
                        />
                      </g>
                    )}

                    {/* Curling smoke wisps when extinguished */}
                    {!isLit && isSmoking && (
                      <g>
                        <path
                          className="cake-smoke-puff is-smoking"
                          d={`M${candle.x} 43 C${candle.x - 6} 34 ${candle.x + 6} 26 ${candle.x - 2} 16`}
                          fill="none"
                          stroke="#b8aeb4"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <path
                          className="cake-smoke-puff cake-smoke-puff--2 is-smoking"
                          d={`M${candle.x + 2} 41 C${candle.x + 8} 32 ${candle.x - 4} 24 ${candle.x + 4} 13`}
                          fill="none"
                          stroke="#cfc7cc"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </button>
        </div>

        <div className="cake-controls">
          {allOut && photosErupted && (
            <button type="button" className="btn-secondary" onClick={handleReplay}>
              {content.cake.replayLabel}
            </button>
          )}
        </div>
      </div>

      <Lightbox
        photos={photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </section>
  );
}
