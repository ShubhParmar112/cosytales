import { useEffect, useRef } from 'react';
import { HEART_PATH } from './HeartBurst';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import './tap-hearts.css';

const TONES = ['rose', 'blush', 'gold'];
const SVG_NS = 'http://www.w3.org/2000/svg';

/** Wherever she taps or clicks, a few tiny hearts pop out and float away. */
export function TapHearts({ active }: { active: boolean }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    let n = 0;
    const onDown = (e: PointerEvent) => {
      const root = layer.current;
      if (!root || !e.isPrimary || root.childElementCount > 36) return;
      const count = 3;
      for (let i = 0; i < count; i++) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', `tap-heart tap-heart--${TONES[(n + i) % TONES.length]}`);
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', HEART_PATH);
        svg.appendChild(path);
        const angle = -Math.PI / 2 + (i - 1) * 0.7 + (Math.random() - 0.5) * 0.4;
        const dist = 34 + Math.random() * 26;
        const size = 12 + Math.random() * 8;
        svg.style.left = `${e.clientX}px`;
        svg.style.top = `${e.clientY}px`;
        svg.style.width = `${size}px`;
        svg.style.height = `${size}px`;
        svg.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        svg.style.setProperty('--ty', `${(Math.sin(angle) * dist - 18).toFixed(1)}px`);
        svg.style.setProperty('--r', `${((Math.random() - 0.5) * 50).toFixed(0)}deg`);
        svg.addEventListener('animationend', () => svg.remove(), { once: true });
        root.appendChild(svg);
      }
      n += 1;
    };
    document.addEventListener('pointerdown', onDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onDown);
  }, [active]);

  return <div ref={layer} className="tap-hearts" aria-hidden="true" />;
}
