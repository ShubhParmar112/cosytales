import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Mic, RotateCcw, Wind } from 'lucide-react';
import { cake, people } from '../../config/personalization';
import { Character } from '../characters/Character';
import { Confetti } from '../animations/Confetti';
import { HeartBurst } from '../animations/HeartBurst';
import { hushForMic, sfx } from '../../utils/audio';
import './cake.css';

type MicState = 'off' | 'listening' | 'denied';

/** "12-11" becomes "11 December". */
function birthdayText() {
  const [m, d] = people.herBirthday.split('-').map(Number);
  if (!m || !d) return '';
  return new Date(2024, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}
const DATE = birthdayText();

/** A two-tier birthday cake. She blows the candles out by tapping them or by blowing into the mic. */
export function BirthdayCake() {
  const total = Math.max(1, cake.candles);
  const [lit, setLit] = useState<boolean[]>(() => Array(total).fill(true));
  const [mic, setMic] = useState<MicState>('off');
  const [fire, setFire] = useState(0);
  const litRef = useRef(lit);
  litRef.current = lit;
  const micStop = useRef<(() => void) | null>(null);
  const opening = useRef(false);
  const sceneRef = useRef<HTMLDivElement>(null);

  const allOut = lit.every((l) => !l);

  const blow = useCallback((i: number) => {
    setLit((prev) => {
      if (!prev[i]) return prev;
      const next = [...prev];
      next[i] = false;
      return next;
    });
    sfx('pop');
  }, []);

  const blowNext = useCallback(() => {
    const i = litRef.current.findIndex(Boolean);
    if (i >= 0) blow(i);
  }, [blow]);

  // celebrate once the last candle goes out
  useEffect(() => {
    if (!allOut) return;
    micStop.current?.();
    setFire((f) => f + 1);
    const id = window.setTimeout(() => sfx('chime'), 250);
    return () => window.clearTimeout(id);
  }, [allOut]);

  useEffect(() => () => micStop.current?.(), []);

  // candles are thin, so a tap anywhere near one counts as a tap on it
  const blowNearest = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    let best = -1;
    let bestD = 36;
    e.currentTarget.querySelectorAll('.candle').forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - e.clientX);
      if (litRef.current[i] && d < bestD) {
        best = i;
        bestD = d;
      }
    });
    if (best >= 0) blow(best);
  };

  const blowAll = () => {
    litRef.current.forEach((l, i) => {
      if (l) window.setTimeout(() => blow(i), i * 140);
    });
  };

  const relight = () => {
    setLit(Array(total).fill(true));
  };

  const listen = async () => {
    if (mic === 'listening' || opening.current) return;
    opening.current = true;
    hushForMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      if (ctx.state === 'suspended') void ctx.resume();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      let raf = 0;
      const from = performance.now() + 500; // let the music fade first
      let loud = 0;
      let last = 0;
      const tick = (t: number) => {
        analyser.getFloatTimeDomainData(data);
        let sum = 0;
        for (let k = 0; k < data.length; k++) sum += data[k] * data[k];
        const rms = Math.sqrt(sum / data.length);
        // a blow is a loud, sustained rush of air
        loud = t > from && rms > 0.09 ? loud + 1 : Math.max(0, loud - 2);
        if (loud > 5 && t - last > 220) {
          last = t;
          blowNext();
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      // if she scrolls on, stop listening and bring the music back
      const left = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) micStop.current?.();
      });
      left.observe(sceneRef.current!);
      micStop.current = () => {
        cancelAnimationFrame(raf);
        left.disconnect();
        stream.getTracks().forEach((tr) => tr.stop());
        void ctx.close();
        hushForMic(false);
        micStop.current = null;
        setMic('off');
      };
      setMic('listening');
    } catch {
      hushForMic(false);
      setMic('denied');
    } finally {
      opening.current = false;
    }
  };

  const wished = cake.wished.replace(people.herName ? '{name}' : ', {name}', people.herName);

  return (
    <section id="cake" className={`section cake ${allOut ? 'is-wished' : ''}`} aria-labelledby="cake-title">
      <div className="container cake__inner">
        <header className="section-head cake__head reveal">
          <h2 id="cake-title">{cake.heading}</h2>
          <p>{cake.intro}</p>
        </header>

        <div ref={sceneRef} className="cake__scene">
          <Confetti fire={fire} />
          <div className={`cake__friend cake__friend--him ${allOut ? 'is-cheering' : ''}`} aria-hidden="true">
            <Character who="coco" />
          </div>

          <div className="cake__stand">
            <div className="cake__glow" aria-hidden="true" />
            <div className={`cake__candles ${allOut ? '' : 'is-live'}`} onClick={blowNearest}>
              {lit.map((on, i) => (
                <button
                  key={i}
                  type="button"
                  className={`candle ${on ? 'is-lit' : 'is-out'}`}
                  style={{ '--i': i } as CSSProperties}
                  onClick={() => blow(i)}
                  disabled={!on}
                  aria-label={on ? `Blow out candle ${i + 1} of ${total}` : `Candle ${i + 1} is out`}
                >
                  <svg viewBox="0 0 20 80" aria-hidden="true">
                    <g className="candle__flame">
                      <path className="candle__flame-outer" d="M10 2C14 9 16 13 16 17A6 6 0 0 1 4 17C4 13 6 9 10 2Z" />
                      <path className="candle__flame-inner" d="M10 9C12 12.5 13 14.5 13 17A3 3 0 0 1 7 17C7 14.5 8 12.5 10 9Z" />
                    </g>
                    <g className="candle__smoke">
                      <path d="M10 20C7 15 13 12 10 7C8 4 11 1 10 -2" />
                    </g>
                    <path className="candle__wick" d="M10 22V27" />
                    <rect className="candle__wax" x="5" y="27" width="10" height="50" rx="2.5" />
                    <path className="candle__stripe" d="M5 36L15 31M5 47L15 42M5 58L15 53M5 69L15 64" />
                  </svg>
                </button>
              ))}
            </div>
            <svg className="cake__body" viewBox="0 0 320 210" role="img" aria-label={DATE ? `A birthday cake with ${DATE} written in icing` : 'A birthday cake'}>
              <ellipse className="cake__plate" cx="160" cy="196" rx="150" ry="13" />
              {/* bottom tier */}
              <rect className="cake__tier" x="30" y="96" width="260" height="98" rx="14" />
              <path className="cake__icing" d="M30 110C30 100 36 96 44 96H276C284 96 290 100 290 110V114C282 114 282 132 272 132S262 112 252 114 242 128 232 128 222 114 212 114 202 136 192 136 182 114 172 114 162 126 152 126 142 114 132 114 122 134 112 134 102 114 92 114 82 128 72 128 62 114 52 114 42 130 36 124 30 114 30 114Z" />
              <path className="cake__ribbon" d={DATE ? 'M36 185H286' : 'M30 160H290'} />
              {/* top tier */}
              <rect className="cake__tier cake__tier--top" x="74" y="30" width="172" height="70" rx="12" />
              <path className="cake__icing" d="M74 42C74 34 80 30 88 30H232C240 30 246 34 246 42V46C238 46 238 62 228 62S218 46 208 46 198 58 188 58 178 46 168 46 158 64 148 64 138 46 128 46 118 58 108 58 98 46 88 46 80 60 74 50Z" />
              {/* sprinkles */}
              {[
                [42, 142, 20], [40, 172, -30], [114, 139, 60], [196, 141, 10], [268, 144, -50], [270, 173, 35],
                [104, 80, -20], [150, 86, 40], [196, 78, -60], [224, 88, 15],
              ].map(([x, y, r], i) => (
                <rect key={i} className={`cake__sprinkle cake__sprinkle--${i % 3}`} x={x} y={y} width="9" height="3.2" rx="1.6" transform={`rotate(${r} ${x + 4.5} ${y + 1.6})`} />
              ))}
              {/* tiny hearts piped on the bottom tier */}
              {(DATE ? [60, 260] : [80, 160, 240]).map((x) => (
                <path key={x} className="cake__heart" transform={`translate(${x - 9} 152) scale(0.75)`} d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.8 4.5 6.6 4.5c2.2 0 3.6 1.2 4.4 2.6.8-1.4 2.2-2.6 4.4-2.6 3.8 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z" />
              ))}
              {DATE && (
                <text className="cake__date" x="160" y="173" textAnchor="middle">
                  {DATE}
                </text>
              )}
            </svg>
            <div className="cake__hearts" aria-hidden="true">
              {allOut && <HeartBurst key={fire} count={16} spread={260} seed={11} />}
            </div>
          </div>

          <div className={`cake__friend cake__friend--her ${allOut ? 'is-cheering' : ''}`} aria-hidden="true">
            <Character who="daisy" />
          </div>
        </div>

        <div className="cake__actions" aria-live="polite">
          {allOut ? (
            <>
              <p className="cake__wished hand">{wished}</p>
              <button type="button" className="btn btn--ghost" onClick={relight}>
                <RotateCcw aria-hidden="true" />
                {cake.again}
              </button>
            </>
          ) : (
            <>
              <div className="cake__buttons">
                {mic === 'listening' ? (
                  <button type="button" className="btn btn--ghost is-listening" onClick={() => micStop.current?.()}>
                    <Mic aria-hidden="true" />
                    Stop listening
                  </button>
                ) : (
                  <button type="button" className="btn" onClick={listen}>
                    <Mic aria-hidden="true" />
                    {cake.micButton}
                  </button>
                )}
                <button type="button" className="btn btn--ghost" onClick={blowAll}>
                  <Wind aria-hidden="true" />
                  {cake.allButton}
                </button>
              </div>
              {mic === 'listening' && <p className="cake__hint">{cake.micListening}</p>}
              {mic === 'denied' && <p className="cake__hint">{cake.micDenied}</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
