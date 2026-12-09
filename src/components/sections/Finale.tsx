import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { finale } from '../../config/personalization';
import { HEART_PATH } from '../animations/HeartBurst';
import { HugOverlay } from './HugOverlay';
import { subscribeStage } from '../../utils/stage';
import { seeded } from '../../utils/random';
import './finale.css';

const rnd = seeded(1111);
const STARS = Array.from({ length: 46 }, () => ({
  x: rnd() * 100,
  y: rnd() * 62,
  s: 1 + rnd() * 2.2,
  d: -rnd() * 6,
}));

// the full link, not wa.me: that one turns the heart into a "?" on the way
const number = finale.hugBackNumber.replace(/\D/g, '');
const HUG_BACK = `https://api.whatsapp.com/send?${number ? `phone=${number}&` : ''}text=${encodeURIComponent(finale.hugBackMessage)}`;

export function Finale() {
  const [met, setMet] = useState(false);
  const [hug, setHug] = useState(false);

  useEffect(() => subscribeStage((s) => setMet(s.met)), []);

  return (
    <section id="finale" className={`finale on-night ${met ? 'is-met' : ''}`} aria-labelledby="finale-title">
      <div className="finale__sky" aria-hidden="true">
        {STARS.map((s, i) => (
          <span key={i} className="finale__star" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />
        ))}
        <svg className="finale__moon" viewBox="0 0 100 100">
          <defs>
            <mask id="moon-cut">
              <rect width="100" height="100" fill="white" />
              <circle cx="64" cy="40" r="34" fill="black" />
            </mask>
          </defs>
          <circle cx="50" cy="50" r="34" mask="url(#moon-cut)" />
        </svg>
        <svg className="finale__hills" viewBox="0 0 1440 260" preserveAspectRatio="none">
          <path className="finale__hill finale__hill--far" d="M0 150C200 90 420 120 640 140S1060 80 1260 110S1400 140 1440 130V260H0Z" />
          <path className="finale__hill finale__hill--near" d="M0 200C240 170 480 190 720 196S1200 168 1440 188V260H0Z" />
        </svg>
      </div>

      <div className="container finale__content">
        <p className="finale__until">{finale.untilMessage}</p>
        <h2 id="finale-title" className="finale__title">
          {finale.birthday}
          <svg className="finale__heart" viewBox="0 0 24 24" aria-hidden="true">
            <path d={HEART_PATH} />
          </svg>
        </h2>
        <div className="finale__hugs">
          <button type="button" className="btn finale__btn" onClick={() => setHug(true)}>
            {finale.hugButton}
          </button>
          {finale.hugBackButton && (
            <a
              className="btn btn--ghost finale__back"
              href={HUG_BACK}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Send aria-hidden="true" />
              {finale.hugBackButton}
            </a>
          )}
        </div>
        <p className="finale__meet hand" aria-live="polite">
          {met ? finale.meetMessage : ''}
        </p>
        <p className="finale__made">{finale.signature}</p>
      </div>

      {hug && <HugOverlay onClose={() => setHug(false)} />}
    </section>
  );
}
