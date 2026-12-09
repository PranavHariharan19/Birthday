import { content } from '../content';

export function Lanterns() {
  return (
    <section
      id="lanterns"
      className="story-section"
      aria-labelledby="lanterns-title"
      style={{
        background: 'linear-gradient(180deg, var(--night-top) 0%, var(--night-bottom) 100%)',
        color: 'var(--ink-light)',
      }}
    >
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow" style={{ color: 'var(--lantern-amber)' }}>
            {content.lanterns.eyebrow}
          </p>
          <h2 id="lanterns-title" className="section-title">
            {content.lanterns.title}
          </h2>
          <p className="section-subtitle" style={{ color: 'rgba(255, 248, 240, 0.78)' }}>
            {content.lanterns.prompt}
          </p>
        </header>
      </div>
    </section>
  );
}
