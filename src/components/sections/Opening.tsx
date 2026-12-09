import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Volume2 } from 'lucide-react';
import { Envelope } from '../interactive/Envelope';
import { setMusic } from '../../utils/audio';
import { opening } from '../../config/personalization';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { seeded } from '../../utils/random';
import { HEART_PATH } from '../animations/HeartBurst';
import './opening.css';

const rnd = seeded(2017);
const PETALS = Array.from({ length: 14 }, (_, i) => ({
  left: rnd() * 100,
  delay: -rnd() * 14,
  dur: 11 + rnd() * 9,
  size: 8 + rnd() * 10,
  drift: (rnd() - 0.5) * 140,
  kind: i % 4 === 0 ? 'heart' : 'petal',
}));
const SPECKS = Array.from({ length: 22 }, () => ({
  left: rnd() * 100,
  top: rnd() * 70,
  delay: -rnd() * 5,
  size: 2 + rnd() * 3,
}));

/** The first screen: a morning sky, one envelope, one button. Opening it unwraps the site. */
export function Opening({ onOpened }: { onOpened: () => void }) {
  const [phase, setPhase] = useState<'idle' | 'opening' | 'leaving'>('idle');
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    btnRef.current?.focus({ preventScroll: true });
  }, []);

  const open = () => {
    if (phase !== 'idle') return;
    // her tap is what lets the browser play sound; the music then loops from here on
    void setMusic(true);
    const reduced = prefersReducedMotion();
    setPhase('opening');
    window.setTimeout(() => setPhase('leaving'), reduced ? 50 : 1250);
    window.setTimeout(onOpened, reduced ? 120 : 2150);
  };

  return (
    <div className={`opening is-${phase}`} role="dialog" aria-modal="true" aria-labelledby="opening-title">
      <div className="opening__sky" aria-hidden="true">
        <div className="opening__sun" />
        {SPECKS.map((s, i) => (
          <span
            key={i}
            className="opening__speck"
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
          />
        ))}
        <svg className="opening__hills" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path className="opening__hill opening__hill--far" d="M0 210C180 150 330 170 520 196S860 120 1060 150S1320 200 1440 170V320H0Z" />
          <path className="opening__hill opening__hill--near" d="M0 260C220 220 420 250 640 262S1040 214 1240 236S1400 262 1440 252V320H0Z" />
        </svg>
        {PETALS.map((p, i) => (
          <span
            key={i}
            className={`opening__petal opening__petal--${p.kind}`}
            style={
              {
                left: `${p.left}%`,
                width: p.size,
                height: p.size,
                animationDuration: `${p.dur}s`,
                animationDelay: `${p.delay}s`,
                '--drift': `${p.drift}px`,
              } as CSSProperties
            }
          >
            {p.kind === 'heart' && (
              <svg viewBox="0 0 24 24">
                <path d={HEART_PATH} />
              </svg>
            )}
          </span>
        ))}
      </div>

      <div className="opening__inner">
        <div className="opening__envelope">
          <div className="opening__glow" aria-hidden="true" />
          <Envelope open={phase !== 'idle'} tone="blush">
            <div className="opening__note hand">for you</div>
          </Envelope>
        </div>
        <h1 id="opening-title" className="opening__title">
          {opening.headline}
        </h1>
        <p className="opening__msg">{opening.message}</p>
        <p className="opening__sound">
          <Volume2 aria-hidden="true" />
          {opening.soundHint}
        </p>
        <button ref={btnRef} type="button" className="btn opening__btn" onClick={open} disabled={phase !== 'idle'}>
          {opening.button}
        </button>
      </div>
    </div>
  );
}
