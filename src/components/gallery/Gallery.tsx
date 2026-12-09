import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import { gallery } from '../../config/personalization';
import { Polaroid } from './Polaroid';
import { Lightbox } from './Lightbox';
import { Character } from '../characters/Character';
import './gallery.css';

function PressedDaisy() {
  return (
    <svg className="pressed-daisy" viewBox="0 0 80 120" aria-hidden="true">
      <path d="M40 46C42 70 36 92 44 118" className="pressed-daisy__stem" />
      <path d="M41 84C52 76 62 78 66 70C56 70 46 74 41 84Z" className="pressed-daisy__leaf" />
      <g transform="translate(40 34)">
        {Array.from({ length: 12 }).map((_, i) => (
          <ellipse key={i} cx="0" cy="-14" rx="4.6" ry="12" transform={`rotate(${i * 30})`} className="pressed-daisy__petal" />
        ))}
        <circle r="7" className="pressed-daisy__heart" />
      </g>
    </svg>
  );
}

export function Gallery() {
  const me = gallery.me.photos;
  const her = gallery.her.photos;
  const all = useMemo(() => [...me, ...her], [me, her]);
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set());
  const [open, setOpen] = useState<number | null>(null);

  const onLoaded = useCallback((src: string) => {
    setLoaded((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
  }, []);

  // only photos that actually exist can be viewed full-screen
  const viewable = useMemo(() => all.filter((p) => loaded.has(p.src)), [all, loaded]);
  const openPhoto = (src: string) => {
    const i = viewable.findIndex((p) => p.src === src);
    if (i >= 0) setOpen(i);
  };

  return (
    <section id="photos" className="section gallery" aria-labelledby="gallery-title">
      <div className="container">
        <div className="section-head reveal">
          <h2 id="gallery-title">{gallery.heading}</h2>
          <p>{gallery.intro}</p>
        </div>

        {/* Collection 1: casual, pegged to a line */}
        <div className="collection collection--me reveal" aria-labelledby="me-title">
          <div className="collection__head">
            <h3 id="me-title">{gallery.me.title}</h3>
            <p className="hand">{gallery.me.caption}</p>
          </div>
          <div className="clothesline">
            <svg className="clothesline__string" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 8C250 52 750 52 1000 8" />
            </svg>
            <div className="clothesline__row">
              {me.map((p, i) => (
                <div key={p.src} className="clothesline__item" style={{ '--i': i } as CSSProperties}>
                  <span className="peg" aria-hidden="true" />
                  <Polaroid photo={p} variant="hang" onLoaded={onLoaded} onOpen={() => openPhoto(p.src)} />
                </div>
              ))}
            </div>
            <Character who="coco" className="collection__peek collection__peek--coco" />
          </div>
        </div>

        {/* Collection 2: her, given the most care */}
        <div className="collection collection--her reveal" aria-labelledby="her-title">
          <div className="collection__head collection__head--her">
            <h3 id="her-title">{gallery.her.title}</h3>
            <p className="hand">{gallery.her.caption}</p>
          </div>
          <div className="collage">
            {her.map((p, i) => (
              <Polaroid
                key={p.src}
                photo={p}
                variant="collage"
                className={`collage__item collage__item--${i + 1}`}
                onLoaded={onLoaded}
                onOpen={() => openPhoto(p.src)}
              />
            ))}
            <PressedDaisy />
            <Character who="daisy" className="collection__peek collection__peek--daisy" />
          </div>
        </div>
      </div>

      {open !== null && viewable.length > 0 && (
        <Lightbox photos={viewable} index={Math.min(open, viewable.length - 1)} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}
