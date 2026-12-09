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
        <svg viewBox="0 0 24 24">
          <path d={HEART_PATH} />
        </svg>
      </div>
    </div>
  );
}
