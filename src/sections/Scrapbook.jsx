import { useCallback, useEffect, useRef, useState } from 'react';
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';
import { content } from '../content';
import { useReducedMotion } from '../lib/useReducedMotion';
import './Scrapbook.css';

function DoodleIcon({ kind }) {
  switch (kind) {
    case 'heart':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#e85d75" aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#588b76" aria-hidden="true">
          <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
        </svg>
      );
    case 'crown':
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#6b9ac4" aria-hidden="true">
          <path d="M3 18h18v2H3v-2zm0-2l2-9 4.5 4L12 5l2.5 6L19 7l2 9H3z" />
        </svg>
      );
    case 'star':
    default:
      return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#f4a261" aria-hidden="true">
          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
        </svg>
      );
  }
}

export function Scrapbook() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const hostRef = useRef(null);
  const templatesRef = useRef(null);
  const pageFlipRef = useRef(null);

  const pages = content.scrapbook.pages;
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(pages.length);

  useEffect(() => {
    const host = hostRef.current;
    const templates = templatesRef.current;
    if (!host || !templates) return undefined;

    const bookEl = document.createElement('div');
    host.replaceChildren(bookEl);

    const clonedPages = Array.from(templates.children).map((node) => node.cloneNode(true));
    for (const pageEl of clonedPages) {
      bookEl.appendChild(pageEl);
    }

    const pageFlip = new PageFlip(bookEl, {
      width: 440,
      height: 540,
      size: 'stretch',
      minWidth: 300,
      maxWidth: 460,
      minHeight: 390,
      maxHeight: 560,
      drawShadow: true,
      maxShadowOpacity: 0.42,
      showCover: true,
      usePortrait: true,
      mobileScrollSupport: true,
      swipeDistance: 30,
      useMouseEvents: true,
      flippingTime: reducedMotion ? 1 : 680,
    });

    pageFlip.on('init', (e) => {
      setCurrentPage(e.data.page ?? 0);
      setTotalPages(pageFlip.getPageCount());
    });

    pageFlip.on('flip', (e) => {
      setCurrentPage(e.data);
    });

    pageFlip.loadFromHTML(bookEl.querySelectorAll('.scrapbook-page'));
    pageFlipRef.current = pageFlip;

    return () => {
      pageFlipRef.current = null;
      pageFlip.destroy();
    };
  }, [pages, reducedMotion]);

  const goPrev = useCallback(() => {
    const pf = pageFlipRef.current;
    if (!pf) return;
    if (reducedMotion) {
      pf.turnToPrevPage();
    } else {
      pf.flipPrev();
    }
  }, [reducedMotion]);

  const goNext = useCallback(() => {
    const pf = pageFlipRef.current;
    if (!pf) return;
    if (reducedMotion) {
      pf.turnToNextPage();
    } else {
      pf.flipNext();
    }
  }, [reducedMotion]);

  // Arrow keys turn pages when Scrapbook is in view and no form control or modal dialog is open.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let inView = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(section);

    const handleKeyDown = (e) => {
      if (!inView) return;
      if (document.querySelector('dialog[open]')) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [goPrev, goNext]);

  return (
    <section
      ref={sectionRef}
      id="scrapbook"
      className="story-section scrapbook-section"
      aria-labelledby="scrapbook-title"
    >
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">{content.scrapbook.eyebrow}</p>
          <h2 id="scrapbook-title" className="section-title">
            {content.scrapbook.title}
          </h2>
          <p className="section-subtitle">{content.scrapbook.subtitle}</p>
        </header>

        <div className="scrapbook-stage">
          {/* Hidden React JSX source nodes cloned cleanly into StPageFlip */}
          <div ref={templatesRef} style={{ display: 'none' }} aria-hidden="true">
            {pages.map((page) => {
              if (page.type === 'cover' || page.type === 'back-cover') {
                return (
                  <div
                    key={page.id}
                    className="scrapbook-page scrapbook-page--cover"
                    data-density="hard"
                  >
                    <div className="scrapbook-cover-inner">
                      {page.badge && <span className="scrapbook-cover-badge">{page.badge}</span>}
                      <h3 className="scrapbook-cover-title">{page.title}</h3>
                      {page.subtitle && (
                        <p className="scrapbook-cover-subtitle">{page.subtitle}</p>
                      )}
                      {page.type === 'cover' && (
                        <>
                          <span className="scrapbook-cover-corner-hint">
                            {content.scrapbook.cornerHint}
                          </span>
                          <span className="scrapbook-corner-peel" aria-hidden="true" />
                        </>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={page.id}
                  className="scrapbook-page"
                  style={{ '--item-rot': `${page.rotation ?? 0}deg` }}
                >
                  <div className="scrapbook-spread-inner">
                    <div className="scrapbook-photo-wrap">
                      <span className="scrapbook-tape scrapbook-tape--left" />
                      <span className="scrapbook-tape scrapbook-tape--right" />
                      <img src={page.photo} alt={page.alt} loading="lazy" decoding="async" />
                    </div>

                    {page.note && <p className="scrapbook-note">{page.note}</p>}

                    <div className="scrapbook-bottom-row">
                      {page.ticket && (
                        <div className="scrapbook-ticket">
                          <span className="scrapbook-ticket-label">{page.ticket.label}</span>
                          <span className="scrapbook-ticket-detail">{page.ticket.detail}</span>
                        </div>
                      )}
                      {page.doodle && (
                        <div className="scrapbook-doodle-sticker">
                          <DoodleIcon kind={page.doodle} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="scrapbook-book-frame">
            <div ref={hostRef} className="scrapbook-host" />
          </div>

          <div className="scrapbook-controls">
            <button
              type="button"
              className="btn-secondary"
              onClick={goPrev}
              disabled={currentPage <= 0}
            >
              {content.scrapbook.prevPageLabel}
            </button>
            <span className="scrapbook-page-status" aria-live="polite">
              {content.scrapbook.pageIndicator(currentPage + 1, totalPages)}
            </span>
            <button
              type="button"
              className="btn-secondary"
              onClick={goNext}
              disabled={currentPage >= totalPages - 1}
            >
              {content.scrapbook.nextPageLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
