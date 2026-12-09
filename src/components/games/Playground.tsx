import { useRef, useState, type KeyboardEvent } from 'react';
import { catchTheHearts, openWhen, quiz } from '../../config/personalization';
import { CatchHearts } from './CatchHearts';
import { Quiz } from './Quiz';
import { OpenWhen } from './OpenWhen';
import './games.css';

const TABS = [
  { id: 'catch', label: catchTheHearts.title, intro: '' },
  { id: 'quiz', label: quiz.title, intro: quiz.intro },
  { id: 'openwhen', label: openWhen.title, intro: openWhen.intro },
] as const;

export function Playground() {
  const [tab, setTab] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    let next = tab;
    if (e.key === 'ArrowRight') next = (tab + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (tab - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(next);
    refs.current[next]?.focus();
  };

  return (
    <section id="play" className="section playground" aria-labelledby="play-title">
      <div className="container">
        <div className="section-head reveal">
          <h2 id="play-title">Our little playground</h2>
          <p>Three small games, made for exactly one player.</p>
        </div>
        <div className="tabs reveal" role="tablist" aria-label="Games" onKeyDown={onKey}>
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === i}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === i ? 0 : -1}
              className="tabs__tab"
              onClick={() => setTab(i)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {TABS.map((t, i) => (
          <div
            key={t.id}
            id={`panel-${t.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${t.id}`}
            hidden={tab !== i}
            className="tabs__panel"
          >
            {t.intro && <p className="tabs__intro">{t.intro}</p>}
            {tab === i && (t.id === 'catch' ? <CatchHearts /> : t.id === 'quiz' ? <Quiz /> : <OpenWhen />)}
          </div>
        ))}
      </div>
    </section>
  );
}
