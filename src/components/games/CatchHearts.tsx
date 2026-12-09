import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Heart, Play, RotateCcw } from 'lucide-react';
import { catchTheHearts } from '../../config/personalization';
import { HEART_PATH } from '../animations/HeartBurst';
import { holdStage } from '../../utils/stage';
import { sfx } from '../../utils/audio';

type FallingHeart = { id: number; x: number; size: number; dur: number; gold: boolean; caught?: boolean };
type Floater = { id: number; x: number; y: number; text: string };

export function CatchHearts() {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [hearts, setHearts] = useState<FallingHeart[]>([]);
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(catchTheHearts.seconds);
  const areaRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const [fall, setFall] = useState(480);

  const end = useCallback(() => {
    setPhase('done');
    setHearts([]);
    sfx('chime');
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    holdStage('game', 'dim');
    const startedAt = performance.now();
    const total = catchTheHearts.seconds * 1000;
    setFall((areaRef.current?.clientHeight ?? 480) + 80);

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, total - (performance.now() - startedAt));
      setLeft(Math.ceil(remaining / 1000));
      if (remaining <= 0) end();
    }, 100);

    let spawnTimer = 0;
    const spawn = () => {
      const elapsed = (performance.now() - startedAt) / total; // 0..1
      const narrow = (areaRef.current?.clientWidth ?? 600) < 520;
      setHearts((hs) => [
        ...hs,
        {
          id: ++idRef.current,
          x: 6 + Math.random() * 84,
          size: (narrow ? 44 : 52) + Math.random() * 16,
          dur: 5.2 - elapsed * 2.2 + Math.random() * 0.8,
          gold: Math.random() < 0.12,
        },
      ]);
      spawnTimer = window.setTimeout(spawn, 520 - elapsed * 220);
    };
    spawn();

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(spawnTimer);
      holdStage('game', null);
    };
  }, [phase, end]);

  const start = () => {
    setScore(0);
    setLeft(catchTheHearts.seconds);
    setHearts([]);
    setFloaters([]);
    setPhase('playing');
  };

  const catchHeart = (h: FallingHeart, e: MouseEvent<HTMLButtonElement>) => {
    if (h.caught) return;
    const pts = h.gold ? 3 : 1;
    setScore((s) => s + pts);
    sfx('pop');
    setHearts((hs) => hs.map((x) => (x.id === h.id ? { ...x, caught: true } : x)));
    const area = areaRef.current!.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    const f = { id: h.id, x: r.left - area.left + r.width / 2, y: r.top - area.top, text: `+${pts}` };
    setFloaters((fs) => [...fs, f]);
    window.setTimeout(() => setFloaters((fs) => fs.filter((x) => x.id !== f.id)), 900);
    window.setTimeout(() => setHearts((hs) => hs.filter((x) => x.id !== h.id)), 320);
  };

  const result = catchTheHearts.result.replace('{n}', String(score));

  return (
    <div className="catch">
      <div className="catch__hud" aria-live="polite">
        <span>
          <Heart aria-hidden="true" /> {score} {score === 1 ? 'heart' : 'hearts'}
        </span>
        <span className="catch__time">{left}s left</span>
      </div>
      <div ref={areaRef} className={`catch__area is-${phase}`} style={{ '--fall': `${fall}px` } as CSSProperties}>
        {phase === 'playing' &&
          hearts.map((h) => (
            <button
              key={h.id}
              type="button"
              className={`catch__heart ${h.gold ? 'is-gold' : ''} ${h.caught ? 'is-caught' : ''}`}
              style={{ left: `${h.x}%`, width: h.size, height: h.size, '--dur': `${h.dur}s` } as CSSProperties}
              onClick={(e) => catchHeart(h, e)}
              onAnimationEnd={(e) => {
                if (e.animationName === 'heart-fall') setHearts((hs) => hs.filter((x) => x.id !== h.id));
              }}
              aria-label={h.gold ? 'Gold heart, worth three' : 'Heart'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={HEART_PATH} />
              </svg>
            </button>
          ))}
        {floaters.map((f) => (
          <span key={f.id} className="catch__floater hand" style={{ left: f.x, top: f.y }} aria-hidden="true">
            {f.text}
          </span>
        ))}

        {phase === 'ready' && (
          <div className="catch__card">
            <p>{catchTheHearts.intro}</p>
            <button type="button" className="btn" onClick={start}>
              <Play aria-hidden="true" /> Start
            </button>
          </div>
        )}
        {phase === 'done' && (
          <div className="catch__card" role="status">
            <p className="catch__result">{result}</p>
            <button type="button" className="btn" onClick={start}>
              <RotateCcw aria-hidden="true" /> Play again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
