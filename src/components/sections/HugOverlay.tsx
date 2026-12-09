import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { characters } from '../../config/personalization';
import { Character } from '../characters/Character';
import { HeartBurst } from '../animations/HeartBurst';
import { useDialog } from '../../hooks/useDialog';
import { holdStage } from '../../utils/stage';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { sfx } from '../../utils/audio';

/** "One more hug?": a full-screen embrace between Coco and Daisy. */
export function HugOverlay({ onClose }: { onClose: () => void }) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  const [step, setStep] = useState(0); // 0 apart · 1 together · 2 hugging · 3 kissing

  useEffect(() => {
    holdStage('hug', 'hide');
    const r = prefersReducedMotion();
    const t = [
      window.setTimeout(() => setStep(1), r ? 0 : 80),
      window.setTimeout(() => setStep(2), r ? 0 : 950),
      window.setTimeout(() => {
        setStep(3);
        sfx('chime');
      }, r ? 0 : 1700),
    ];
    return () => {
      t.forEach((id) => window.clearTimeout(id));
      holdStage('hug', null);
    };
  }, []);

  const pose = step >= 3 ? 'is-hugging is-kissing' : step >= 2 ? 'is-hugging' : step >= 1 ? 'is-walking' : '';

  return (
    <div ref={ref} className={`hug on-night hug--step-${step}`} role="dialog" aria-modal="true" aria-labelledby="hug-title" tabIndex={-1}>
      <button type="button" className="hug__close" onClick={onClose} aria-label="Close the hug">
        <X aria-hidden="true" />
      </button>
      <div className="hug__pair">
        <div className={`hug__char hug__char--coco ${pose}`}>
          <Character who="coco" />
        </div>
        <div className={`hug__char hug__char--daisy ${pose}`}>
          <Character who="daisy" />
        </div>
        {step >= 3 && characters.hugLine && (
          <p className="hug__says hand" role="status">
            {characters.hugLine}
          </p>
        )}
        <div className="hug__hearts">{step >= 3 && <HeartBurst count={18} spread={260} loop seed={23} />}</div>
      </div>
      <p id="hug-title" className="hug__text">
        There. Consider yourself hugged.
      </p>
      <p className="hug__sub hand">I’d hold on for as long as you’d let me.</p>
    </div>
  );
}
