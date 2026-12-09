import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import type { Photo } from '../../config/personalization';
import { asset } from '../../utils/asset';
import { useDialog } from '../../hooks/useDialog';
import { HeartBurst } from '../animations/HeartBurst';
import { holdStage } from '../../utils/stage';
import { sfx } from '../../utils/audio';

type Props = {
  photos: Photo[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
};

const SLIDE_MS = 4200;

export function Lightbox({ photos, index, onIndex, onClose }: Props) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  const [playing, setPlaying] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = photos.length;
  const photo = photos[index];

  const go = useCallback(
    (delta: 1 | -1) => {
      setDir(delta);
      onIndex((index + delta + n) % n);
      sfx('tick');
    },
    [index, n, onIndex],
  );

  useEffect(() => {
    holdStage('lightbox', 'hide');
    sfx('open');
    return () => holdStage('lightbox', null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [go]);

  useEffect(() => {
    if (!playing || n < 2) return;
    const id = window.setTimeout(() => go(1), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [playing, index, go, n]);

  const onPointerDown = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
  };

  return (
    <div
      ref={ref}
      className="lightbox on-night"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      tabIndex={-1}
    >
      <div className="lightbox__top">
        <span className="lightbox__count" aria-live="polite">
          {index + 1} of {n}
        </span>
        <div className="lightbox__tools">
          {n > 1 && (
            <button
              type="button"
              className="btn btn--ghost lightbox__play"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={playing}
            >
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {playing ? 'Pause' : 'Slideshow'}
            </button>
          )}
          <button type="button" className="lightbox__icon" onClick={onClose} aria-label="Close photo viewer">
            <X aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="lightbox__stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <figure key={photo.src} className={`lightbox__figure lightbox__figure--${dir === 1 ? 'next' : 'prev'}`}>
          <img src={asset(photo.src)} alt={photo.alt} draggable={false} />
          <figcaption className="hand">{photo.caption}</figcaption>
        </figure>
        <div className="lightbox__heart" key={`h-${index}`}>
          <HeartBurst count={7} spread={90} seed={index + 3} sparkles={false} />
        </div>
      </div>

      {n > 1 && (
        <>
          <button type="button" className="lightbox__icon lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous photo">
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="lightbox__icon lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next photo">
            <ChevronRight aria-hidden="true" />
          </button>
        </>
      )}
      {playing && <div className="lightbox__progress" key={`p-${index}`} style={{ animationDuration: `${SLIDE_MS}ms` }} />}
    </div>
  );
}
