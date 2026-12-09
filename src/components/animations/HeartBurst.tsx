import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { seeded } from '../../utils/random';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import './burst.css';

type Props = {
  count?: number;
  /** Keep releasing a heart every so often after the first burst. */
  loop?: boolean;
  /** Spread in px. */
  spread?: number;
  seed?: number;
  sparkles?: boolean;
};

export const HEART_PATH =
  'M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.8 4.5 6.6 4.5c2.2 0 3.6 1.2 4.4 2.6.8-1.4 2.2-2.6 4.4-2.6 3.8 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z';

/** A small burst of hearts and sparkles that float up from a point (0,0 of its parent). */
export function HeartBurst({ count = 12, loop = false, spread = 120, seed = 7, sparkles = true }: Props) {
  const reduced = prefersReducedMotion();
  const [wave, setWave] = useState(0);

  useEffect(() => {
    if (!loop || reduced) return;
    const id = window.setInterval(() => setWave((w) => w + 1), 1700);
    return () => window.clearInterval(id);
  }, [loop, reduced]);

  const items = useMemo(() => {
    const rnd = seeded(seed + wave * 31);
    const n = wave === 0 ? count : Math.ceil(count / 2);
    return Array.from({ length: n }, (_, i) => ({
      id: `${wave}-${i}`,
      kind: sparkles && i % 3 === 2 ? 'spark' : 'heart',
      dx: (rnd() - 0.5) * spread,
      dy: -(60 + rnd() * 110),
      delay: rnd() * (wave === 0 ? 0.6 : 1.2),
      size: 10 + rnd() * 14,
      rot: (rnd() - 0.5) * 40,
      tone: rnd() > 0.5 ? 'rose' : 'blush',
    }));
  }, [count, spread, seed, wave, sparkles]);

  if (reduced) {
    return (
      <div className="burst burst--still" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="burst__heart burst__heart--rose" style={{ width: 22, height: 22 }}>
          <path d={HEART_PATH} />
        </svg>
      </div>
    );
  }

  return (
    <div className="burst" aria-hidden="true">
      {items.map((it) =>
        it.kind === 'heart' ? (
          <svg
            key={it.id}
            viewBox="0 0 24 24"
            className={`burst__heart burst__heart--${it.tone}`}
            style={
              {
                width: it.size,
                height: it.size,
                '--dx': `${it.dx}px`,
                '--dy': `${it.dy}px`,
                '--rot': `${it.rot}deg`,
                animationDelay: `${it.delay}s`,
              } as CSSProperties
            }
          >
            <path d={HEART_PATH} />
          </svg>
        ) : (
          <svg
            key={it.id}
            viewBox="0 0 24 24"
            className="burst__spark"
            style={
              {
                width: it.size * 0.8,
                height: it.size * 0.8,
                '--dx': `${it.dx * 1.2}px`,
                '--dy': `${it.dy * 0.8}px`,
                '--rot': `${it.rot * 3}deg`,
                animationDelay: `${it.delay}s`,
              } as CSSProperties
            }
          >
            <path d="M12 1c.6 5.3 2.7 7.4 8 8-5.3.6-7.4 2.7-8 8-.6-5.3-2.7-7.4-8-8 5.3-.6 7.4-2.7 8-8z" />
          </svg>
        ),
      )}
    </div>
  );
}
