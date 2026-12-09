import { useState } from 'react';
import './Polaroid.css';

/**
 * Polaroid memory card with CSS 3D flip to reveal an optional story on the back.
 */
export function Polaroid({ item, flipHint, backHint }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const hasStory = Boolean(item.story && item.story.trim());

  const frontContent = (
    <div className="polaroid-face polaroid-front">
      <div className="polaroid-photo-frame">
        <img src={item.photo} alt={item.alt} loading="lazy" decoding="async" />
      </div>
      <div className="polaroid-meta-row">
        <span className="polaroid-era">{item.era}</span>
        {hasStory && <span className="polaroid-hint">{flipHint}</span>}
      </div>
      <p className="polaroid-caption">{item.caption}</p>
    </div>
  );

  if (!hasStory) {
    return (
      <div className="polaroid-scene">
        <div className="polaroid-card-static">{frontContent}</div>
      </div>
    );
  }

  return (
    <div className="polaroid-scene">
      <button
        type="button"
        className={`polaroid-card-btn${isFlipped ? ' is-flipped' : ''}`}
        aria-pressed={isFlipped}
        aria-label={`${item.era}: ${item.caption}. ${isFlipped ? backHint : flipHint}`}
        onClick={() => setIsFlipped((prev) => !prev)}
      >
        {frontContent}

        <div className="polaroid-face polaroid-back" aria-hidden={!isFlipped}>
          <div>
            <p className="polaroid-back-era">{item.era}</p>
            <p className="polaroid-back-caption">{item.caption}</p>
            <p className="polaroid-story">{item.story}</p>
          </div>
          <p className="polaroid-back-footer">{backHint}</p>
        </div>
      </button>
    </div>
  );
}
