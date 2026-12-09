import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content } from '../content';
import { useReducedMotion } from '../lib/useReducedMotion';
import { Polaroid } from '../components/Polaroid';
import './Timeline.css';

gsap.registerPlugin(ScrollTrigger);

export function Timeline() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);
  const slotRefs = useRef([]);

  const items = content.timeline.items;

  useEffect(() => {
    const track = trackRef.current;
    const progress = progressRef.current;
    const slots = slotRefs.current.slice(0, items.length).filter(Boolean);

    if (!track || slots.length === 0) return undefined;

    if (reducedMotion) {
      gsap.set(slots, { clearProps: 'transform,opacity' });
      if (progress) {
        gsap.set(progress, { scaleY: 1 });
      }
      return undefined;
    }

    const ctx = gsap.context(() => {
      if (progress) {
        gsap.fromTo(
          progress,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: track,
              start: 'top 65%',
              end: 'bottom 75%',
              scrub: 0.35,
            },
          }
        );
      }

      slots.forEach((slot, index) => {
        const isLeft = index % 2 === 0;
        gsap.fromTo(
          slot,
          {
            opacity: 0,
            x: isLeft ? -48 : 48,
            rotation: isLeft ? -3.5 : 3.5,
          },
          {
            opacity: 1,
            x: 0,
            rotation: isLeft ? -1 : 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: slot,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, [items.length, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="timeline"
      className="story-section timeline-section"
      aria-labelledby="timeline-title"
    >
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">{content.timeline.eyebrow}</p>
          <h2 id="timeline-title" className="section-title">
            {content.timeline.title}
          </h2>
          <p className="section-subtitle">{content.timeline.subtitle}</p>
        </header>

        <div ref={trackRef} className="timeline-track-wrapper">
          <div className="timeline-rail" aria-hidden="true">
            <div ref={progressRef} className="timeline-progress-fill" />
          </div>

          <ol className="timeline-list">
            {items.map((item, index) => {
              const side = index % 2 === 0 ? 'left' : 'right';
              return (
                <li key={item.id} className={`timeline-item timeline-item--${side}`}>
                  <div className="timeline-dot" aria-hidden="true" />
                  <div
                    ref={(el) => {
                      slotRefs.current[index] = el;
                    }}
                    className="timeline-card-slot"
                  >
                    <Polaroid
                      item={item}
                      flipHint={content.timeline.flipHint}
                      backHint={content.timeline.backHint}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
