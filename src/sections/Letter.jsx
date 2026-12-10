import { useEffect, useMemo, useRef, useState } from 'react';
import { content } from '../content';
import { useReducedMotion } from '../lib/useReducedMotion';
import './Letter.css';

const CHAR_INTERVAL_MS = 22;

export function Letter() {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState('sealed'); // 'sealed' | 'opening' | 'open'
  const [charCount, setCharCount] = useState(0);
  const openTimerRef = useRef(null);

  const salutation = content.letter.salutation;
  const body = content.letter.body;
  const signOff = content.letter.signOff;

  const fullLength = useMemo(
    () => salutation.length + body.length + signOff.length,
    [salutation, body, signOff]
  );

  const isTypingDone = charCount >= fullLength;

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  // Typewriter loop when letter is open (skips immediately when reducedMotion is true)
  useEffect(() => {
    if (stage !== 'open') return undefined;

    if (reducedMotion) {
      setCharCount(fullLength);
      return undefined;
    }

    if (isTypingDone) return undefined;

    let timerId = null;

    const startTyping = () => {
      if (timerId !== null || document.hidden) return;
      timerId = window.setInterval(() => {
        if (document.hidden) return;
        setCharCount((prev) => {
          if (prev + 1 >= fullLength) {
            if (timerId !== null) {
              window.clearInterval(timerId);
              timerId = null;
            }
            return fullLength;
          }
          return prev + 1;
        });
      }, CHAR_INTERVAL_MS);
    };

    const stopTyping = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopTyping();
      } else {
        startTyping();
      }
    };

    startTyping();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopTyping();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [stage, reducedMotion, fullLength, isTypingDone]);

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;

    if (reducedMotion) {
      setCharCount(fullLength);
      setStage('open');
      return;
    }

    setStage('opening');
    setCharCount(0);
    openTimerRef.current = window.setTimeout(() => {
      setStage('open');
    }, 740);
  };

  const handleSkip = () => {
    setCharCount(fullLength);
  };

  const handleReplay = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    setCharCount(0);
    setStage('sealed');
  };

  // Slice visible portions cleanly across salutation -> body -> signOff
  const salutationCount = Math.min(charCount, salutation.length);
  const bodyCount = Math.max(0, Math.min(charCount - salutation.length, body.length));
  const signOffCount = Math.max(
    0,
    Math.min(charCount - salutation.length - body.length, signOff.length)
  );

  const visibleSalutation = salutation.slice(0, salutationCount);
  const visibleBody = body.slice(0, bodyCount);
  const visibleSignOff = signOff.slice(0, signOffCount);

  const caretTarget =
    charCount < salutation.length
      ? 'salutation'
      : charCount < salutation.length + body.length
        ? 'body'
        : 'signOff';

  return (
    <section id="letter" className="story-section letter-section" aria-labelledby="letter-title">
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">{content.letter.eyebrow}</p>
          <h2 id="letter-title" className="section-title">
            {content.letter.title}
          </h2>
        </header>

        <div className="letter-stage">
          {stage !== 'open' ? (
            <div className="envelope-wrapper">
              <button
                type="button"
                className={`envelope-btn${stage === 'opening' ? ' is-opening' : ''}`}
                onClick={handleOpenEnvelope}
                aria-label={content.letter.openLabel}
              >
                <span className="envelope-flap" aria-hidden="true" />
                <span className="envelope-letter-peek" aria-hidden="true">
                  <span className="envelope-peek-line" />
                  <span className="envelope-peek-line envelope-peek-line--short" />
                </span>
                <span className="envelope-pocket" aria-hidden="true" />
                <span className="envelope-bottom-fold" aria-hidden="true" />
                <span className="envelope-stamp" aria-hidden="true">
                  {content.letter.envelopeStamp}
                </span>
                <span className="envelope-to-label" aria-hidden="true">
                  {content.letter.envelopeTo}
                </span>
                <span className="wax-seal" aria-hidden="true">
                  ♥
                </span>
              </button>
              <p className="envelope-caption">{content.letter.envelopePrompt}</p>
            </div>
          ) : (
            <article className="letter-paper-card" aria-label={content.letter.title}>
              <svg
                className="letter-corner-flourish"
                width="68"
                height="68"
                viewBox="0 0 68 68"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M52 10 C42 12 36 20 34 30 C44 28 52 22 52 10 Z"
                  fill="rgba(232, 93, 117, 0.14)"
                />
                <path
                  d="M58 26 C49 27 42 33 40 42 C49 40 57 35 58 26 Z"
                  fill="rgba(244, 162, 97, 0.18)"
                />
                <circle cx="30" cy="18" r="2.2" fill="rgba(232, 93, 117, 0.35)" />
                <circle cx="48" cy="48" r="2" fill="rgba(244, 162, 97, 0.45)" />
              </svg>
              <div className="letter-text-stack">
                {/* Invisible ghost text reserves exact final height so layout never shifts while typing */}
                <div className="letter-sheet-layer letter-sheet-ghost" aria-hidden="true">
                  <p className="letter-salutation">{salutation}</p>
                  <p className="letter-body">{body}</p>
                  <p className="letter-signoff">{signOff}</p>
                </div>

                {/* Visible typewriter text (hidden from live announcements to avoid char-by-char speech) */}
                <div className="letter-sheet-layer" aria-hidden="true">
                  <p className="letter-salutation">
                    {visibleSalutation}
                    {!isTypingDone && caretTarget === 'salutation' && (
                      <span className="letter-caret" />
                    )}
                  </p>
                  <p className="letter-body">
                    {visibleBody}
                    {!isTypingDone && caretTarget === 'body' && (
                      <span className="letter-caret" />
                    )}
                  </p>
                  <p className="letter-signoff">
                    {visibleSignOff}
                    {!isTypingDone && caretTarget === 'signOff' && (
                      <span className="letter-caret" />
                    )}
                  </p>
                </div>

                {/* Accessible full text for screen readers */}
                <div className="sr-only">
                  <p>{salutation}</p>
                  <p>{body}</p>
                  <p>{signOff}</p>
                </div>
              </div>

              <div className="letter-controls">
                {!isTypingDone ? (
                  <button type="button" className="btn-secondary" onClick={handleSkip}>
                    {content.letter.skipLabel}
                  </button>
                ) : (
                  <button type="button" className="btn-secondary" onClick={handleReplay}>
                    {content.letter.replayLabel}
                  </button>
                )}
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
