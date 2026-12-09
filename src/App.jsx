import { useEffect, useState } from 'react';
import { content } from './content';
import { initApiRetryListeners } from './lib/api';
import { startMusic } from './lib/audio';
import { DesktopOnlyGate } from './components/DesktopOnlyGate';
import { CursorSparkle } from './components/CursorSparkle';
import { Entrance } from './sections/Entrance';
import { Cake } from './sections/Cake';
import { Timeline } from './sections/Timeline';
import { Scrapbook } from './sections/Scrapbook';
import { Letter } from './sections/Letter';
import { Lanterns } from './sections/Lanterns';

/**
 * Ordered list of story sections after the Entrance gate.
 * Add, remove, or reorder entries here (e.g. reserved Constellation or MiniGames sections).
 */
const STORY_SECTIONS = [
  { id: 'cake', Component: Cake },
  { id: 'timeline', Component: Timeline },
  // Reserved extension point: { id: 'constellation', Component: Constellation },
  { id: 'scrapbook', Component: Scrapbook },
  // Reserved extension point: { id: 'mini-games', Component: MiniGames },
  { id: 'letter', Component: Letter },
  { id: 'lanterns', Component: Lanterns },
];

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    document.title = content.siteMeta.pageTitle;
    initApiRetryListeners();
  }, []);

  const handleEnterSite = () => {
    startMusic();
    setHasEntered(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <DesktopOnlyGate>
      <CursorSparkle />
      {!hasEntered ? (
        <Entrance onEnter={handleEnterSite} />
      ) : (
        <main className="story-main">
          {STORY_SECTIONS.map(({ id, Component }) => (
            <Component key={id} />
          ))}
        </main>
      )}
    </DesktopOnlyGate>
  );
}
