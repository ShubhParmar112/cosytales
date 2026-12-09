import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { openWhen } from '../../config/personalization';
import { Envelope } from '../interactive/Envelope';
import { useDialog } from '../../hooks/useDialog';
import { holdStage } from '../../utils/stage';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { sfx } from '../../utils/audio';

const TONES = ['blush', 'sage', 'gold', 'cream', 'rose'] as const;
const TILTS = [-2.5, 1.5, -1, 2.5, -1.5];

function Note({ index, onClose }: { index: number; onClose: () => void }) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  const [open, setOpen] = useState(false);
  const env = openWhen.envelopes[index];

  useEffect(() => {
    holdStage('openwhen', 'hide');
    sfx('open');
    const id = window.setTimeout(() => setOpen(true), prefersReducedMotion() ? 0 : 120);
    return () => {
      window.clearTimeout(id);
      holdStage('openwhen', null);
    };
  }, []);

  return (
    <div className="note-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={`note ${open ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="note-title" tabIndex={-1}>
        <div className="note__env">
          <Envelope open={open} tone={TONES[index % TONES.length]} />
        </div>
        <div className="note__card">
          <button type="button" className="note__close" onClick={onClose} aria-label="Close this letter">
            <X aria-hidden="true" />
          </button>
          <h3 id="note-title" className="hand">
            {env.label}
          </h3>
          <p>{env.message}</p>
        </div>
      </div>
    </div>
  );
}

export function OpenWhen() {
  const [active, setActive] = useState<number | null>(null);
  const [opened, setOpened] = useState<Set<number>>(() => new Set());

  return (
    <div className="openwhen">
      <ul className="openwhen__grid">
        {openWhen.envelopes.map((e, i) => (
          <li key={e.label} style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}>
            <button
              type="button"
              className={`openwhen__btn ${opened.has(i) ? 'is-read' : ''}`}
              onClick={() => {
                setActive(i);
                setOpened((s) => new Set(s).add(i));
              }}
            >
              <Envelope open={false} tone={TONES[i % TONES.length]} label={e.label} />
              <span className="sr-only">{opened.has(i) ? ' (opened before)' : ''}</span>
            </button>
          </li>
        ))}
      </ul>
      {active !== null && <Note index={active} onClose={() => setActive(null)} />}
    </div>
  );
}
