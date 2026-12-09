import { content } from '../content';

export function Scrapbook() {
  return (
    <section id="scrapbook" className="story-section" aria-labelledby="scrapbook-title">
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">{content.scrapbook.eyebrow}</p>
          <h2 id="scrapbook-title" className="section-title">
            {content.scrapbook.title}
          </h2>
          <p className="section-subtitle">{content.scrapbook.subtitle}</p>
        </header>
      </div>
    </section>
  );
}
