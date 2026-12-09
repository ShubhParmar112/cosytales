import type { ReactNode } from 'react';
import { HEART_PATH } from '../animations/HeartBurst';
import './envelope.css';

type Props = {
  open: boolean;
  /** What peeks out when the flap opens. */
  children?: ReactNode;
  className?: string;
  tone?: 'cream' | 'blush' | 'sage' | 'gold' | 'rose';
  label?: string;
};

/** Poured wax never sets as a perfect circle. */
const WAX = (() => {
  const pts = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const r = 21 + Math.sin(a * 3 + 0.6) * 0.9 + Math.sin(a * 5 + 2) * 0.6 + Math.sin(a * 8) * 0.25;
    return `${(24 + Math.cos(a) * r).toFixed(2)} ${(24 + Math.sin(a) * r).toFixed(2)}`;
  });
  return `M${pts.join('L')}Z`;
})();

/**
 * A paper envelope built from layers so the flap can open in 3D:
 * back → card (slides up) → front pocket → flap (rotates) → wax seal.
 */
export function Envelope({ open, children, className = '', tone = 'cream', label }: Props) {
  return (
    <div className={`env env--${tone} ${open ? 'is-open' : ''} ${className}`}>
      <div className="env__back" />
      <div className="env__card">{children}</div>
      <svg className="env__front" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
        <path className="env__side" d="M0 0L150 112L0 200Z" />
        <path className="env__side" d="M300 0L150 112L300 200Z" />
        <path className="env__bottom" d="M0 200L150 96L300 200Z" />
      </svg>
      {label && <span className="env__label hand">{label}</span>}
      <div className="env__flap" aria-hidden="true">
        <svg viewBox="0 0 300 120" preserveAspectRatio="none">
          <path d="M0 0H300L150 118Z" />
        </svg>
      </div>
      <div className="env__seal" aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <path className="env__wax" d={WAX} />
          <circle className="env__wax-rim" cx="24" cy="24" r="15.5" />
          <circle className="env__wax-well" cx="24" cy="24" r="15" />
          <g transform="translate(14.4 14.2) scale(0.8)">
            <path className="env__wax-heart-shade" transform="translate(0.7 0.9)" d={HEART_PATH} />
            <path className="env__wax-heart" d={HEART_PATH} />
          </g>
        </svg>
      </div>
    </div>
  );
}
