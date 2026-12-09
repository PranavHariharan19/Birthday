import { useEffect, useRef } from 'react';
import { content } from '../content';
import './Lightbox.css';

/**
 * Accessible native modal <dialog> lightbox.
 * Browser handles focus containment, Esc dismissal, inert background, and focus return.
 */
export function Lightbox({ photos, activeIndex, onClose, onSelectIndex }) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length;
  const currentPhoto = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Arrow key navigation while lightbox is open
  useEffect(() => {
    if (!isOpen || photos.length <= 1) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSelectIndex((activeIndex + 1) % photos.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, photos.length, onSelectIndex]);

  const isOutsideDialog = (e, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const handlePointerDown = (e) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    pressedOutsideRef.current = isOutsideDialog(e, dialog);
  };

  const handlePointerUp = (e) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pressedOutsideRef.current && isOutsideDialog(e, dialog)) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox-dialog"
      closedby="any"
      aria-labelledby={currentPhoto ? 'lightbox-caption' : undefined}
      aria-label={!currentPhoto ? content.cake.lightboxCloseLabel : undefined}
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {currentPhoto && (
        <div className="lightbox-body">
          <div className="lightbox-top-bar">
            <span className="lightbox-counter">
              {activeIndex + 1} / {photos.length}
            </span>
            <button
              type="button"
              className="lightbox-close-btn"
              aria-label={content.cake.lightboxCloseLabel}
              onClick={() => dialogRef.current?.close()}
              autoFocus
            >
              ×
            </button>
          </div>

          <div className="lightbox-stage">
            {photos.length > 1 && (
              <button
                type="button"
                className="lightbox-nav-btn"
                aria-label={content.cake.lightboxPrevLabel}
                onClick={() => onSelectIndex((activeIndex - 1 + photos.length) % photos.length)}
              >
                ‹
              </button>
            )}

            <img
              className="lightbox-img"
              src={currentPhoto.src}
              alt={currentPhoto.alt}
              decoding="async"
            />

            {photos.length > 1 && (
              <button
                type="button"
                className="lightbox-nav-btn"
                aria-label={content.cake.lightboxNextLabel}
                onClick={() => onSelectIndex((activeIndex + 1) % photos.length)}
              >
                ›
              </button>
            )}
          </div>

          <p id="lightbox-caption" className="lightbox-caption">
            {currentPhoto.caption}
          </p>
        </div>
      )}
    </dialog>
  );
}
