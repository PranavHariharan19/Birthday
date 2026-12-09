import { content } from '../content';

export function Entrance({ onEnter }) {
  return (
    <section className="story-section" aria-label="Entrance gate">
      <div className="section-inner" style={{ textAlign: 'center' }}>
        <p className="section-eyebrow">{content.entrance.eyebrow}</p>
        <h1 className="section-title">{content.entrance.question}</h1>
        <p className="section-subtitle">
          [Step 2 placeholder: Entrance gate interactions will be built next.]
        </p>
        <div style={{ marginTop: '2rem' }}>
          <button type="button" className="btn-primary" onClick={onEnter}>
            {content.entrance.continueLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
