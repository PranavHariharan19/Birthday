import { content } from '../content';

export function Letter() {
  return (
    <section id="letter" className="story-section" aria-labelledby="letter-title">
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">{content.letter.eyebrow}</p>
          <h2 id="letter-title" className="section-title">
            {content.letter.title}
          </h2>
          <p className="section-subtitle">{content.letter.envelopePrompt}</p>
        </header>
      </div>
    </section>
  );
}
