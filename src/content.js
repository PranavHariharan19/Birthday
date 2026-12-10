/**
 * All user-facing copy, photo references, and customizable story content live here.
 * Replace placeholder SVG data URIs with real image paths (e.g. "/photos/cake-1.jpg")
 * inside `public/photos/` when ready.
 */

function makePlaceholderPhoto(title, subtitle, bgStart, bgEnd, accent = '#e85d75') {
  const safeTitle = String(title).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeSub = String(subtitle).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgStart}"/>
          <stop offset="100%" stop-color="${bgEnd}"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#g)"/>
      <circle cx="520" cy="96" r="68" fill="${accent}" fill-opacity="0.16"/>
      <circle cx="110" cy="390" r="95" fill="${accent}" fill-opacity="0.12"/>
      <rect x="44" y="44" width="552" height="392" rx="22" fill="none" stroke="#ffffff" stroke-opacity="0.6" stroke-width="3" stroke-dasharray="10 8"/>
      <text x="320" y="220" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="bold" fill="#2b2129">${safeTitle}</text>
      <text x="320" y="266" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#5c4b56">${safeSub}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const content = {
  siteMeta: {
    pageTitle: 'Happy Birthday, Sister!',
    sisterName: 'Sister',
    brotherName: 'Your Brother',
  },

  viewportNotice: {
    icon: '💻',
    message: "This one's best on a laptop or desktop, open it there!",
    hint: 'Resize your window to at least 900px wide or open this link on your laptop.',
  },

  entrance: {
    eyebrow: 'A quick security check',
    question:
      'Hello my dear Sister, Happiest Birthday! But before you enter, answer this quick question: Am I the best brother in the world?',
    yesLabel: 'Yes',
    noLabels: [
      'No',
      'Are you sure?',
      'Think again...',
      'Really??',
      'Come on, be honest...',
      'Last chance!',
    ],
    resultBadge: 'Verdict locked in',
    resultZero: 'Yep, got it right straight away.',
    resultOne: 'Damn, you took 1 try to get that right?',
    resultMany: (count) => `Damn, you took ${count} tries to get that right?`,
    continueLabel: 'Open your birthday surprise',
  },

  cake: {
    eyebrow: 'Make a wish',
    title: 'First, the birthday cake',
    hint: 'Blow out the candles... by tapping the cake!',
    keepGoingHint: 'Keep going! A few flames are still glowing.',
    allOutTitle: 'Wish made!',
    allOutSubtitle: 'Tap any photo to take a closer look.',
    replayLabel: 'Light them again',
    cakeAriaLabel: (remaining) =>
      `Birthday cake with ${remaining} ${remaining === 1 ? 'candle' : 'candles'} lit. Tap to blow them out.`,
    openPhotoLabel: (caption) => `Open photo: ${caption}`,
    lightboxCloseLabel: 'Close photo',
    lightboxPrevLabel: 'Previous photo',
    lightboxNextLabel: 'Next photo',
    cakePhotos: [
      {
        id: 'cake-1',
        src: makePlaceholderPhoto('Photo 1', 'Replace with /photos/cake-1.jpg', '#ffe3dc', '#ffd1ba'),
        alt: 'Placeholder birthday memory 1',
        caption: 'Always smiling',
      },
      {
        id: 'cake-2',
        src: makePlaceholderPhoto('Photo 2', 'Replace with /photos/cake-2.jpg', '#fff0c9', '#ffe1a8', '#f4a261'),
        alt: 'Placeholder birthday memory 2',
        caption: 'Best day out',
      },
      {
        id: 'cake-3',
        src: makePlaceholderPhoto('Photo 3', 'Replace with /photos/cake-3.jpg', '#dff3e4', '#c5e8cf', '#588b76'),
        alt: 'Placeholder birthday memory 3',
        caption: 'Unstoppable duo',
      },
      {
        id: 'cake-4',
        src: makePlaceholderPhoto('Photo 4', 'Replace with /photos/cake-4.jpg', '#e3ecff', '#cddcff', '#6b9ac4'),
        alt: 'Placeholder birthday memory 4',
        caption: 'Pure chaos & laughter',
      },
      {
        id: 'cake-5',
        src: makePlaceholderPhoto('Photo 5', 'Replace with /photos/cake-5.jpg', '#f5e1ff', '#e7c9ff', '#b56576'),
        alt: 'Placeholder birthday memory 5',
        caption: 'Core memory unlocked',
      },
      {
        id: 'cake-6',
        src: makePlaceholderPhoto('Photo 6', 'Replace with /photos/cake-6.jpg', '#ffe8f0', '#ffd2e1'),
        alt: 'Placeholder birthday memory 6',
        caption: 'Cheers to another year!',
      },
    ],
  },

  timeline: {
    eyebrow: 'Looking back',
    title: 'Our little timeline',
    subtitle: 'Tap or click any Polaroid to flip it over for the story behind it.',
    flipHint: 'Tap to flip',
    backHint: 'Tap to flip back',
    items: [
      {
        id: 'mem-1',
        era: 'Chapter One',
        photo: makePlaceholderPhoto('Early Days', 'Replace with /photos/timeline-1.jpg', '#ffe6dd', '#ffd3c4'),
        alt: 'Early childhood memory placeholder',
        caption: 'Where the chaos started',
        story: '[Placeholder story: Add a favorite childhood memory here.]',
      },
      {
        id: 'mem-2',
        era: 'Summer Trips',
        photo: makePlaceholderPhoto('Road Trips', 'Replace with /photos/timeline-2.jpg', '#fff1cc', '#ffe49e', '#f4a261'),
        alt: 'Summer trip memory placeholder',
        caption: 'Ice cream and questionable directions',
        story: '[Placeholder story: Remember that trip where nothing went to plan and it was still great?]',
      },
      {
        id: 'mem-3',
        era: 'Growing Up',
        photo: makePlaceholderPhoto('School Years', 'Replace with /photos/timeline-3.jpg', '#e2f2e7', '#c7e8d2', '#588b76'),
        alt: 'Growing up memory placeholder',
        caption: 'Late-night talks & snacks',
        story: '[Placeholder story: Always having each other’s backs when it mattered most.]',
      },
      {
        id: 'mem-4',
        era: 'Big Milestones',
        photo: makePlaceholderPhoto('Proud Moments', 'Replace with /photos/timeline-4.jpg', '#e4eeff', '#c9ddff', '#6b9ac4'),
        alt: 'Milestone memory placeholder',
        caption: 'So proud of who you are',
        story: '[Placeholder story: Watching you hit your goals has been the best thing to cheer for.]',
      },
      {
        id: 'mem-5',
        era: 'Right Now',
        photo: makePlaceholderPhoto('This Year', 'Replace with /photos/timeline-5.jpg', '#fae3f4', '#f2c8e7', '#b56576'),
        alt: 'Recent memory placeholder',
        caption: 'Still my favorite person to annoy',
        story: '[Placeholder story: Here is to everything waiting for you this year.]',
      },
    ],
  },

  scrapbook: {
    eyebrow: 'Pages & keepsakes',
    title: 'The birthday scrapbook',
    subtitle: 'Click a page corner or use the Left / Right arrow keys to turn pages.',
    prevPageLabel: 'Previous page',
    nextPageLabel: 'Next page',
    cornerHint: 'Click or drag corner to flip',
    pageIndicator: (current, total) => `Page ${current} of ${total}`,
    pages: [
      {
        id: 'cover',
        type: 'cover',
        title: "Sister's Scrapbook",
        subtitle: 'Collected chaos, ticket stubs, and good days',
        badge: 'Birthday Edition',
      },
      {
        id: 'page-1',
        type: 'spread-item',
        photo: makePlaceholderPhoto('Scrapbook 1', 'Replace with /photos/scrap-1.jpg', '#ffe8df', '#ffd5c4'),
        alt: 'Scrapbook memory 1',
        note: 'First snapshot of the collection.',
        ticket: {
          label: 'ADMIT ONE',
          detail: 'Best Sister Award • Row A',
        },
        doodle: 'star',
        rotation: -2.5,
      },
      {
        id: 'page-2',
        type: 'spread-item',
        photo: makePlaceholderPhoto('Scrapbook 2', 'Replace with /photos/scrap-2.jpg', '#fff3cf', '#ffe6a3', '#f4a261'),
        alt: 'Scrapbook memory 2',
        note: 'Evidence of uncontrollable laughing.',
        ticket: {
          label: 'COFFEE RUN',
          detail: 'Iced latte • Extra shot',
        },
        doodle: 'heart',
        rotation: 2,
      },
      {
        id: 'page-3',
        type: 'spread-item',
        photo: makePlaceholderPhoto('Scrapbook 3', 'Replace with /photos/scrap-3.jpg', '#e3f4e8', '#c8ebd2', '#588b76'),
        alt: 'Scrapbook memory 3',
        note: 'One of my favorite days with you.',
        ticket: {
          label: 'BOARDING PASS',
          detail: 'Seat 12A -> Anywhere Sunny',
        },
        doodle: 'sparkle',
        rotation: -1.8,
      },
      {
        id: 'page-4',
        type: 'spread-item',
        photo: makePlaceholderPhoto('Scrapbook 4', 'Replace with /photos/scrap-4.jpg', '#e6efff', '#cddfff', '#6b9ac4'),
        alt: 'Scrapbook memory 4',
        note: 'Save room for next year’s photos!',
        ticket: {
          label: 'VIP PASS',
          detail: 'Valid all year long',
        },
        doodle: 'crown',
        rotation: 1.6,
      },
      {
        id: 'back-cover',
        type: 'back-cover',
        title: 'More pages to come',
        subtitle: 'Happy Birthday!',
      },
    ],
  },

  letter: {
    eyebrow: 'A note from me',
    title: 'Read this slowly',
    envelopeTo: 'For Sister',
    envelopeStamp: 'SPECIAL DELIVERY',
    envelopePrompt: 'Tap the wax seal to open your letter',
    openLabel: 'Open envelope',
    skipLabel: 'Show full letter',
    replayLabel: 'Fold & read again',
    salutation: 'Dear Sister,',
    body: `[MY LETTER TEXT]

Replace this placeholder in src/content.js with the real letter you want her to read.

You can write multiple paragraphs separated by blank lines, and they will type out cleanly line by line (or appear all at once if she prefers reduced motion, or taps Skip).`,
    signOff: 'With all my love,\nYour Brother',
  },

  lanterns: {
    eyebrow: 'For the year ahead',
    title: 'Send a wish to the sky',
    prompt: 'What do you want to do before your next birthday?',
    sendHint: 'send your wishes to the sky (and your brother)',
    inputPlaceholder: 'Type a wish for the coming year...',
    sendLabel: 'Release lantern',
    maxLength: 140,
    countLabel: (count) => (count === 1 ? '1 wish sent' : `${count} wishes sent`),
  },

  // Reserved extension points (do not build yet):
  // - constellation: Constellation of memories section
  // - miniGames: Mini games section
};
