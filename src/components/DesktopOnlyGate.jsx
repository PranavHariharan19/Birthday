import { useEffect, useState } from 'react';
import { content } from '../content';

const MIN_DESKTOP_WIDTH = 900;

/**
 * Blocks viewports narrower than 900px with a friendly desktop-only message.
 * TODO: Remove or replace this gate when mobile layout support is added later.
 */
export function DesktopOnlyGate({ children }) {
  const [isTooNarrow, setIsTooNarrow] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < MIN_DESKTOP_WIDTH;
  });

  useEffect(() => {
    const checkWidth = () => {
      setIsTooNarrow(window.innerWidth < MIN_DESKTOP_WIDTH);
    };

    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  if (isTooNarrow) {
    return (
      <div className="desktop-only-gate" role="alert">
        <div className="desktop-only-card">
          <div className="desktop-only-icon" aria-hidden="true">
            {content.viewportNotice.icon}
          </div>
          <p className="desktop-only-message">{content.viewportNotice.message}</p>
          <p className="desktop-only-hint">{content.viewportNotice.hint}</p>
        </div>
      </div>
    );
  }

  return children;
}
