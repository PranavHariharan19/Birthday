import { content } from '../content';

export function Cake() {
  return (
    <section id="cake" className="story-section" aria-labelledby="cake-title">
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">{content.cake.eyebrow}</p>
          <h2 id="cake-title" className="section-title">
            {content.cake.title}
          </h2>
          <p className="section-subtitle">{content.cake.hint}</p>
        </header>
      </div>
    </section>
  );
}
