import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { FIRST_MET_DATE, LOVE_START_DATE, story } from '../../config/personalization';
import { elapsedSince, formatLongDate, nf, parseLocalDate, totals } from '../../utils/time';
import { useNow } from '../../hooks/useNow';
import { useInView } from '../../hooks/useInView';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { clamp } from '../../utils/random';
import './story.css';

const UNITS = [
  ['years', 'Years', 'Year'],
  ['months', 'Months', 'Month'],
  ['days', 'Days', 'Day'],
  ['hours', 'Hours', 'Hour'],
  ['minutes', 'Minutes', 'Minute'],
  ['seconds', 'Seconds', 'Second'],
] as const;

const ORDINAL = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen'];

type Marker = { date: Date; title: string; note?: string; kind: 'start' | 'year' | 'custom' | 'today' };

function CalendarPage({ date }: { date: Date }) {
  const month = date.toLocaleDateString('en-GB', { month: 'long' });
  return (
    <div className="calendar" aria-hidden="true">
      <div className="calendar__rings">
        <span />
        <span />
      </div>
      <div className="calendar__top">{month}</div>
      <div className="calendar__day">{date.getDate()}</div>
      <div className="calendar__year">{date.getFullYear()}</div>
    </div>
  );
}

export function Story() {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0 }, false);
  const now = useNow(inView);
  const met = useMemo(() => parseLocalDate(FIRST_MET_DATE), []);
  const love = useMemo(() => parseLocalDate(LOVE_START_DATE), []);
  const e = elapsedSince(met, now);
  const days = totals(love, now).days;

  // the line draws itself with her scroll, and never un-draws
  const timeline = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = timeline.current;
    if (!ol) return;
    const items = Array.from(ol.children);
    let drawn = 0;
    const stop = () => {
      window.removeEventListener('scroll', draw);
      window.removeEventListener('resize', draw);
    };
    const draw = () => {
      const r = ol.getBoundingClientRect();
      const vh = window.innerHeight;
      const wide = window.matchMedia('(min-width: 861px)').matches;
      const next = wide ? (vh * 0.88 - r.top) / (vh * 0.42) : (vh * 0.72 - r.top) / r.height;
      const p = prefersReducedMotion() ? 1 : clamp(next);
      if (p <= drawn) return;
      drawn = p;
      ol.style.setProperty('--draw', p.toFixed(3));
      items.forEach((li, i) => li.classList.toggle('is-past', p >= i / (items.length - 1) - 0.01));
      if (p === 1) stop();
    };
    window.addEventListener('scroll', draw, { passive: true });
    window.addEventListener('resize', draw);
    draw();
    return stop;
  }, []);

  const markers = useMemo<Marker[]>(() => {
    const list: Marker[] = [{ date: met, title: story.beginningLabel, kind: 'start' }];
    const today = new Date();
    for (let y = 1; y < 60; y++) {
      const d = new Date(met.getFullYear() + y, met.getMonth(), met.getDate());
      if (d > today) break;
      list.push({ date: d, title: `${ORDINAL[y] ?? y} ${y === 1 ? 'year' : 'years'}`, kind: 'year' });
    }
    story.milestones.forEach((m) => list.push({ date: parseLocalDate(m.date), title: m.title, note: m.note, kind: 'custom' }));
    list.sort((a, b) => a.date.getTime() - b.date.getTime());
    list.push({ date: today, title: 'Today, Still yours', kind: 'today' });
    return list;
  }, [met]);

  return (
    <section id="story" ref={ref} className="section story" aria-labelledby="story-title">
      <div className="container">
        <div className="section-head reveal">
          <h2 id="story-title">{story.heading}</h2>
        </div>

        <div className="story__beginning reveal">
          <CalendarPage date={met} />
          <div className="story__date">
            <p className="story__date-big">{formatLongDate(met)}</p>
            <p className="story__date-label hand">{story.beginningLabel}</p>
          </div>
        </div>

        <div className="counter reveal" role="timer" aria-live="off" aria-label="Time since we first met">
          {UNITS.map(([key, plural, single]) => {
            const v = e[key];
            return (
              <div key={key} className="counter__unit">
                <span className="counter__num" key={key === 'seconds' ? v : undefined}>
                  {String(v).padStart(2, '0')}
                </span>
                <span className="counter__label">{v === 1 ? single : plural}</span>
              </div>
            );
          })}
        </div>
        <p className="story__note reveal">{story.counterNote}</p>

        <ol ref={timeline} className="timeline" style={{ '--n': markers.length } as CSSProperties} aria-label="Our timeline">
          {markers.map((m, i) => (
            <li key={i} className={`timeline__item timeline__item--${m.kind}`} style={{ '--i': i } as CSSProperties}>
              <span className="timeline__dot" aria-hidden="true" />
              <span className="timeline__year">{m.kind === 'today' ? 'Now' : m.date.getFullYear()}</span>
              <span className="timeline__title">{m.title}</span>
              {m.note && <span className="timeline__note">{m.note}</span>}
            </li>
          ))}
        </ol>

        <p className="story__line reveal">{story.loveLine.replace('{days}', nf.format(days))}</p>
      </div>
    </section>
  );
}
