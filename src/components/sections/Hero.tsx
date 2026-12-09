import type { CSSProperties } from 'react';
import { hero, characters, people } from '../../config/personalization';
import { HEART_PATH } from '../animations/HeartBurst';
import './hero.css';

/** Two little houses on two far-apart hills, a dotted path between them, a heart travelling it. */
function DistanceIllustration() {
  return (
    <svg className="hero__art" viewBox="0 0 560 420" role="img" aria-label="Two little houses on two faraway hills, joined by a dotted path with a heart travelling along it">
      <defs>
        <radialGradient id="hero-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--paper)" />
          <stop offset="0.55" stopColor="var(--gold-soft)" stopOpacity="0.7" />
          <stop offset="1" stopColor="var(--gold-soft)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="150" r="150" fill="url(#hero-sun)" />
      <circle cx="300" cy="150" r="44" fill="var(--gold-soft)" />
      {/* clouds */}
      <g className="hero__cloud" fill="var(--paper)">
        <ellipse cx="120" cy="96" rx="44" ry="14" />
        <ellipse cx="146" cy="86" rx="26" ry="16" />
      </g>
      <g className="hero__cloud hero__cloud--b" fill="var(--paper)">
        <ellipse cx="452" cy="70" rx="38" ry="12" />
        <ellipse cx="434" cy="62" rx="22" ry="13" />
      </g>
      {/* hills */}
      <path d="M-10 330C40 270 140 250 210 300S260 360 260 420H-10Z" fill="var(--sage)" />
      <path d="M570 320C520 262 420 250 350 296S300 360 300 420H570Z" fill="var(--sage)" opacity="0.85" />
      <path d="M-10 400C120 360 220 372 300 392S480 380 570 366V420H-10Z" fill="var(--sage-deep)" opacity="0.5" />
      {/* his house */}
      <g transform="translate(78 228)">
        <rect x="0" y="22" width="48" height="38" rx="2" fill="var(--paper)" />
        <path d="M-6 26L24 0L54 26Z" fill="var(--coco-fur)" />
        <rect x="18" y="38" width="12" height="22" rx="1" fill="var(--coco-fur-dark)" />
        <rect x="6" y="30" width="9" height="9" rx="1" fill="var(--gold-soft)" />
      </g>
      {/* her house */}
      <g transform="translate(436 222)">
        <rect x="0" y="22" width="48" height="38" rx="2" fill="var(--paper)" />
        <path d="M-6 26L24 0L54 26Z" fill="var(--rose)" />
        <rect x="18" y="38" width="12" height="22" rx="1" fill="var(--rose-ink)" />
        <rect x="34" y="30" width="9" height="9" rx="1" fill="var(--gold-soft)" />
      </g>
      {/* the long way between */}
      <path id="hero-path" className="hero__path" d="M104 222C170 90 390 80 460 214" />
      <g className="hero__traveller">
        <path d={HEART_PATH} transform="translate(-12 -12)" fill="var(--rose-ink)" />
      </g>
    </svg>
  );
}

const FLAG_TONES = ['rose', 'gold', 'sage', 'blush'];

/** Paper bunting strung across the top of the page, one letter per flag. */
function Bunting() {
  const text = people.herName ? `Happy Birthday ${people.herName}` : 'Happy Birthday';
  let n = 0;
  return (
    <div className="bunting" role="img" aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} className="bunting__word">
          {[...word].map((ch, i, all) => {
            const k = n++;
            const mid = (all.length - 1) / 2;
            const sag = all.length > 1 ? 1 - ((i - mid) / mid) ** 2 : 0;
            return (
              <span
                key={i}
                className={`bunting__flag bunting__flag--${FLAG_TONES[k % FLAG_TONES.length]}`}
                style={{ '--sag': sag.toFixed(2), '--i': k } as CSSProperties}
              >
                <span className="bunting__letter">{ch}</span>
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <Bunting />
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title" tabIndex={-1}>
            {hero.title}
          </h1>
          <p className="hero__tagline">{hero.tagline}</p>
          <p className="hero__intro">{hero.intro}</p>
          <a className="btn hero__cta" href="#story">
            Start the story
          </a>
        </div>
        <DistanceIllustration />
      </div>
      <p className="hero__label hero__label--him hand" aria-hidden="true">
        {characters.him.name}
        <svg viewBox="0 0 40 40">
          <path d="M8 4C4 16 8 26 18 34M18 34L10 31M18 34L19 26" />
        </svg>
      </p>
      <p className="hero__label hero__label--her hand" aria-hidden="true">
        {characters.her.name}
        <svg viewBox="0 0 40 40">
          <path d="M32 4C36 16 32 26 22 34M22 34L30 31M22 34L21 26" />
        </svg>
      </p>
    </section>
  );
}
