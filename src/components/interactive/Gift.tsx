import { useEffect, useRef, useState } from 'react';
import { Gift as GiftIcon, RotateCcw } from 'lucide-react';
import { gift, people } from '../../config/personalization';
import { Confetti } from '../animations/Confetti';
import { HeartBurst } from '../animations/HeartBurst';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { sfx } from '../../utils/audio';
import './gift.css';

function Bouquet() {
  const flowers = [
    [70, 58, 1],
    [104, 44, 1.15],
    [138, 60, 1],
    [86, 86, 0.9],
    [122, 88, 0.95],
    [154, 92, 0.8],
    [56, 92, 0.8],
  ];
  return (
    <svg className="bouquet" viewBox="0 0 210 260" aria-hidden="true">
      {flowers.map(([x, y], i) => (
        <path key={`s${i}`} d={`M${x} ${y}C${x + (105 - x) * 0.3} ${y + 60} 105 150 105 190`} className="bouquet__stem" />
      ))}
      <path d="M70 130C54 120 46 104 50 92C64 100 70 114 70 130Z" className="bouquet__leaf" />
      <path d="M140 132C156 122 164 106 160 94C146 102 140 116 140 132Z" className="bouquet__leaf" />
      {flowers.map(([x, y, s], i) => (
        <g key={`f${i}`} transform={`translate(${x} ${y}) scale(${s})`}>
          {Array.from({ length: 12 }).map((_, k) => (
            <ellipse key={k} cx="0" cy="-12" rx="4.2" ry="10" transform={`rotate(${k * 30})`} className="bouquet__petal" />
          ))}
          <circle r="6.5" className="bouquet__heart" />
        </g>
      ))}
      {/* wrapping cone */}
      <path d="M48 140L105 250L162 140C140 150 70 150 48 140Z" className="bouquet__wrap" />
      <path d="M48 140L105 250L80 146C68 145 56 143 48 140Z" className="bouquet__wrap-shade" />
      <path d="M86 178C96 186 114 186 124 178L120 192C112 196 98 196 90 192Z" className="bouquet__bow" />
    </svg>
  );
}

export function Gift() {
  const [phase, setPhase] = useState<'closed' | 'untie' | 'open'>('closed');
  const [fire, setFire] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const open = () => {
    if (phase !== 'closed') return;
    const reduced = prefersReducedMotion();
    setPhase('untie');
    sfx('open');
    timers.current.push(
      window.setTimeout(() => {
        setPhase('open');
        setFire((f) => f + 1);
        sfx('chime');
      }, reduced ? 0 : 650),
    );
  };

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    setPhase('closed');
  };

  return (
    <section id="gift" className={`section gift is-${phase}`} aria-labelledby="gift-title">
      <div className="container gift__grid">
        <div className="gift__head reveal">
          <h2 id="gift-title">{gift.heading}</h2>
          <p className="gift__intro">{gift.intro}</p>
        </div>
        <div className="gift__copy">
          {phase === 'open' && (
            <div className="gift__reveal" role="status">
              <h3>{gift.revealTitle}</h3>
              <p>{gift.revealMessage}</p>
              <button type="button" className="btn btn--ghost" onClick={reset}>
                <RotateCcw aria-hidden="true" /> Wrap it up again
              </button>
            </div>
          )}
          {phase !== 'open' && (
            <button type="button" className="btn gift__cta" onClick={open} disabled={phase !== 'closed'}>
              <GiftIcon aria-hidden="true" /> Pull the ribbon
            </button>
          )}
        </div>

        <div className="gift__scene">
          <Confetti fire={fire} />
          <button
            type="button"
            className="gift__box"
            onClick={open}
            disabled={phase !== 'closed'}
            aria-label="Open the gift"
            tabIndex={phase === 'closed' ? 0 : -1}
          >
            <span className="gift__bouquet">
              <Bouquet />
            </span>
            <span className="gift__tag hand">IOU: one very long hug</span>
            <span className="gift__body">
              <span className="gift__ribbon-v" />
              <span className="gift__label hand">{people.giftTagFrom}</span>
            </span>
            <span className="gift__lid">
              <span className="gift__ribbon-v" />
            </span>
            <svg className="gift__bow" viewBox="0 0 120 60" aria-hidden="true">
              <path d="M60 40C40 10 10 8 12 28C14 44 40 44 60 40Z" />
              <path d="M60 40C80 10 110 8 108 28C106 44 80 44 60 40Z" />
              <path d="M56 40L44 60M64 40L76 60" className="gift__bow-tail" />
              <circle cx="60" cy="40" r="8" />
            </svg>
          </button>
          {phase === 'open' && (
            <div className="gift__hearts">
              <HeartBurst count={12} spread={200} seed={11} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
