import { content } from '../content';

export function Timeline() {
  return (
    <section id="timeline" className="story-section" aria-labelledby="timeline-title">
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">{content.timeline.eyebrow}</p>
          <h2 id="timeline-title" className="section-title">
            {content.timeline.title}
          </h2>
          <p className="section-subtitle">{content.timeline.subtitle}</p>
        </header>
      </div>
    </section>
  );
}
