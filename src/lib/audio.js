let musicStarted = false;

/**
 * Reserved extension point for background music.
 * Triggered on the Entrance "Yes" user gesture when implemented.
 */
export function startMusic() {
  if (musicStarted) return;
  musicStarted = true;
  // TODO: Wire up Web Audio or <audio> playback after adding an audio file.
}
