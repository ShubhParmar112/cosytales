import { useMemo, type CSSProperties } from 'react';
import { FIRST_MET_DATE, LOVE_START_DATE, story } from '../../config/personalization';
import { elapsedSince, formatLongDate, nf, parseLocalDate, totals } from '../../utils/time';
import { useNow } from '../../hooks/useNow';
import { useInView } from '../../hooks/useInView';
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

function Clock({ now }: { now: Date }) {
  const s = now.getSeconds();
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;
  return (
    <svg className="clock" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" className="clock__face" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1="60" y1="10" x2="60" y2={i % 3 === 0 ? 18 : 14} className="clock__tick" transform={`rotate(${i * 30} 60 60)`} />
      ))}
      <line x1="60" y1="60" x2="60" y2="34" className="clock__hour" transform={`rotate(${h * 30} 60 60)`} />
      <line x1="60" y1="60" x2="60" y2="22" className="clock__min" transform={`rotate(${m * 6} 60 60)`} />
      <line x1="60" y1="66" x2="60" y2="18" className="clock__sec" transform={`rotate(${s * 6} 60 60)`} />
      <circle cx="60" cy="60" r="3.5" className="clock__pin" />
    </svg>
  );
}

export function Story() {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0 }, false);
  const now = useNow(inView);
  const met = useMemo(() => parseLocalDate(FIRST_MET_DATE), []);
  const love = useMemo(() => parseLocalDate(LOVE_START_DATE), []);
  const e = elapsedSince(met, now);
  const t = totals(love, now);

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
    list.push({ date: today, title: 'Today, still us', kind: 'today' });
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

        <ol className="timeline reveal" aria-label="Our timeline">
          {markers.map((m, i) => (
            <li key={i} className={`timeline__item timeline__item--${m.kind}`} style={{ '--i': i } as CSSProperties}>
              <span className="timeline__dot" aria-hidden="true" />
              <span className="timeline__year">{m.date.getFullYear()}</span>
              <span className="timeline__title">{m.title}</span>
              {m.note && <span className="timeline__note">{m.note}</span>}
            </li>
          ))}
        </ol>

        <div className="love reveal" aria-labelledby="love-title">
          <Clock now={now} />
          <div className="love__copy">
            <h3 id="love-title">{story.loveHeading}</h3>
            <dl className="love__totals">
              <div>
                <dt>days</dt>
                <dd>{nf.format(t.days)}</dd>
              </div>
              <div>
                <dt>hours</dt>
                <dd>{nf.format(t.hours)}</dd>
              </div>
              <div>
                <dt>minutes</dt>
                <dd>{nf.format(t.minutes)}</dd>
              </div>
              <div>
                <dt>seconds</dt>
                <dd>{nf.format(t.seconds)}</dd>
              </div>
            </dl>
            <p className="love__note">{story.loveNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
