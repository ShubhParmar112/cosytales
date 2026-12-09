import { useEffect, useRef, useState } from 'react';
import { MailOpen, RotateCcw } from 'lucide-react';
import { characters, letter, people } from '../../config/personalization';
import { Envelope } from '../interactive/Envelope';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { sfx } from '../../utils/audio';
import './letter.css';

type Phase = 'sealed' | 'opening' | 'open';

export function Letter() {
  const [phase, setPhase] = useState<Phase>('sealed');
  const timers = useRef<number[]>([]);
  const paperRef = useRef<HTMLElement>(null);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);

  const open = () => {
    clear();
    const reduced = prefersReducedMotion();
    setPhase('opening');
    sfx('open');
    timers.current.push(
      window.setTimeout(() => {
        setPhase('open');
        window.setTimeout(() => paperRef.current?.focus({ preventScroll: true }), 50);
      }, reduced ? 0 : 1300),
    );
  };

  const replay = () => {
    clear();
    setPhase('sealed');
    const section = document.getElementById('letter');
    section?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    timers.current.push(window.setTimeout(open, 700));
  };

  const greeting = people.herName ? `Hey ${people.herName},` : letter.greetingFallback;

  return (
    <section id="letter" className={`section letter is-${phase}`} aria-labelledby="letter-title">
      <div className="container">
        <div className="section-head letter__head reveal">
          <h2 id="letter-title">{letter.heading}</h2>
        </div>

        {phase !== 'open' && (
          <div className="letter__sealed reveal">
            <div className="letter__envelope">
              <Envelope open={phase === 'opening'} tone="cream" label={phase === 'sealed' ? 'For you, to read slowly' : undefined}>
                <div className="letter__peek" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </Envelope>
            </div>
            <button type="button" className="btn" onClick={open} disabled={phase !== 'sealed'}>
              <MailOpen aria-hidden="true" />
              Open the letter
            </button>
          </div>
        )}

        {phase === 'open' && (
          <article ref={paperRef} className="letter__paper" tabIndex={-1} aria-label="The letter">
            {/* three panels of one sheet, unfolded around their creases */}
            <div className="letter__sheet" aria-hidden="true">
              <span className="letter__fold letter__fold--mid" />
              <span className="letter__fold letter__fold--top" />
              <span className="letter__fold letter__fold--low" />
            </div>
            <p className="letter__greeting hand">{greeting}</p>
            {letter.paragraphs.map((p, i) => (
              <p key={i} className="letter__para" style={{ animationDelay: `${1150 + i * 140}ms` }}>
                {p}
              </p>
            ))}
            <div className="letter__sign" style={{ animationDelay: `${1250 + letter.paragraphs.length * 140}ms` }}>
              <p className="letter__signoff">{letter.signOff},</p>
              <p className="letter__signature hand">
                <span>{people.myName || `your ${characters.him.name}`}</span>
              </p>
            </div>
            <button type="button" className="btn btn--ghost letter__replay" onClick={replay}>
              <RotateCcw aria-hidden="true" />
              Read it again
            </button>
          </article>
        )}
      </div>
    </section>
  );
}
