import { Suspense, lazy, useEffect, useState } from 'react';
import { content } from './content';
import { initApiRetryListeners } from './lib/api';
import { startMusic } from './lib/audio';
import { DesktopOnlyGate } from './components/DesktopOnlyGate';
import { CursorSparkle } from './components/CursorSparkle';
import { Entrance } from './sections/Entrance';

const loadCake = () => import('./sections/Cake').then((m) => ({ default: m.Cake }));
const loadTimeline = () => import('./sections/Timeline').then((m) => ({ default: m.Timeline }));
const loadScrapbook = () => import('./sections/Scrapbook').then((m) => ({ default: m.Scrapbook }));
const loadLetter = () => import('./sections/Letter').then((m) => ({ default: m.Letter }));
const loadLanterns = () => import('./sections/Lanterns').then((m) => ({ default: m.Lanterns }));

const Cake = lazy(loadCake);
const Timeline = lazy(loadTimeline);
const Scrapbook = lazy(loadScrapbook);
const Letter = lazy(loadLetter);
const Lanterns = lazy(loadLanterns);

function preloadStorySections() {
  void loadCake();
  void loadTimeline();
  void loadScrapbook();
  void loadLetter();
  void loadLanterns();
}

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
  const [showEntrance, setShowEntrance] = useState(true);

  useEffect(() => {
    document.title = content.siteMeta.pageTitle;
    initApiRetryListeners();
  }, []);

  const handleStartEnter = () => {
    startMusic();
    setHasEntered(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleEntranceExited = () => {
    setShowEntrance(false);
  };

  return (
    <DesktopOnlyGate>
      <CursorSparkle />
      {hasEntered && (
        <main className="story-main">
          <Suspense fallback={null}>
            {STORY_SECTIONS.map(({ id, Component }) => (
              <Component key={id} />
            ))}
          </Suspense>
        </main>
      )}
      {showEntrance && (
        <Entrance
          onAccepted={preloadStorySections}
          onEnter={handleStartEnter}
          onExited={handleEntranceExited}
        />
      )}
    </DesktopOnlyGate>
  );
}
