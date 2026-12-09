import { useEffect, useState, type CSSProperties } from 'react';
import { ImagePlus } from 'lucide-react';
import type { Photo } from '../../config/personalization';
import { asset } from '../../utils/asset';

type Props = {
  photo: Photo;
  onOpen?: () => void;
  onLoaded?: (src: string) => void;
  variant?: 'hang' | 'collage';
  style?: CSSProperties;
  className?: string;
};

/**
 * A polaroid. If the image file isn't there yet, it shows an honest empty frame
 * that says where the photo goes, never a stand-in face.
 */
export function Polaroid({ photo, onOpen, onLoaded, variant = 'hang', style, className = '' }: Props) {
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading');
  const [film, setFilm] = useState<HTMLElement | null>(null);
  const [developed, setDeveloped] = useState(false);

  // start developing only when she can actually see it
  useEffect(() => {
    if (!film || state !== 'ok' || developed) return;
    if (!('IntersectionObserver' in window)) {
      setDeveloped(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setDeveloped(true), { threshold: 0.35 });
    io.observe(film);
    return () => io.disconnect();
  }, [film, state, developed]);

  const tilt = photo.tilt ?? 0;
  const frameStyle = { ...style, '--tilt': `${tilt}deg` } as CSSProperties;

  const img =
    state !== 'missing' ? (
      <img
        src={asset(photo.src)}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        width={800}
        height={1000}
        style={photo.focus ? { objectPosition: photo.focus } : undefined}
        onLoad={() => {
          setState('ok');
          onLoaded?.(photo.src);
        }}
        onError={() => setState('missing')}
      />
    ) : (
      <span className="polaroid__empty">
        <ImagePlus aria-hidden="true" />
        <span>Photo goes here</span>
        <code>public/{photo.src}</code>
      </span>
    );

  const inner = (
    <>
      <span ref={setFilm} className="polaroid__image">{img}</span>
      <span className="polaroid__caption hand">{photo.caption}</span>
    </>
  );

  if (state === 'ok' && onOpen) {
    return (
      <button
        type="button"
        className={`polaroid polaroid--${variant} is-ready ${developed ? 'is-developed' : ''} ${className}`}
        style={frameStyle}
        onClick={onOpen}
        aria-label={`Open photo: ${photo.caption}`}
      >
        {inner}
      </button>
    );
  }
  return (
    <figure className={`polaroid polaroid--${variant} is-${state} ${className}`} style={frameStyle}>
      {inner}
    </figure>
  );
}
