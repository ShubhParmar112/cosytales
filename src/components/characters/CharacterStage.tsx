import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Character } from './Character';
import { HeartBurst, HEART_PATH } from '../animations/HeartBurst';
import { characters } from '../../config/personalization';
import { clamp, lerp, easeInOut } from '../../utils/random';
import { setMet, subscribeStage } from '../../utils/stage';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import { sfx } from '../../utils/audio';
import './stage.css';

/** Small hearts in a loose ring around the pair: x, y in units of the pair's half-size. */
const HALO = [
  { x: -1.15, y: -0.15, s: 0.9, d: 0, tone: 'rose' },
  { x: -0.95, y: -0.85, s: 0.7, d: 0.6, tone: 'blush' },
  { x: -0.45, y: -1.25, s: 1, d: 1.3, tone: 'rose' },
  { x: 0.1, y: -1.45, s: 0.75, d: 0.3, tone: 'gold' },
  { x: 0.6, y: -1.2, s: 0.95, d: 1.7, tone: 'blush' },
  { x: 1.05, y: -0.75, s: 0.7, d: 0.9, tone: 'rose' },
  { x: 1.2, y: -0.05, s: 0.85, d: 2.1, tone: 'blush' },
  { x: -1.3, y: 0.45, s: 0.6, d: 1.5, tone: 'gold' },
  { x: 1.35, y: 0.5, s: 0.6, d: 0.4, tone: 'rose' },
];

gsap.registerPlugin(ScrollTrigger);

/** Share of the page over which Daisy walks to Coco; the rest brings them to centre stage. */
const TRAVEL_END = 0.86;

/** Things that go soft behind the pair. Photos are left out on purpose: a face should never blur. */
const WORDS = 'h2, h3, p, li, dt, dd, label, figcaption';
const THINGS = 'a, button:not(.polaroid), input, .calendar, .counter__unit, .catch__area, .gift__box, .heart-scene__canvas';

type Box = { l: number; r: number; t: number; b: number };

/** Boxes of everything readable or tappable inside the strip where the pair stands. */
function contentInStrip(main: HTMLElement, top: number, bottom: number): Box[] {
  const out: Box[] = [];
  const range = document.createRange();
  main.querySelectorAll<HTMLElement>(`${WORDS}, ${THINGS}`).forEach((el) => {
    if (el.classList.contains('hero__label')) return; // their own name tags
    let r: DOMRect = el.getBoundingClientRect();
    if (r.bottom < top || r.top > bottom || r.width < 4) return;
    if (el.matches(WORDS)) {
      // the words themselves, not the empty rest of the line
      range.selectNodeContents(el);
      r = range.getBoundingClientRect();
      if (r.bottom < top || r.top > bottom || r.width < 4) return;
    }
    // only the middle of the canvas holds the heart's tip
    const inset = el.tagName === 'CANVAS' ? r.width * 0.38 : 0;
    out.push({ l: r.left + inset, r: r.right - inset, t: r.top, b: r.bottom });
  });
  return out;
}

const hits = (boxes: Box[], l: number, r: number, t: number, b: number) =>
  boxes.some((x) => x.l < r && x.r > l && x.t < b && x.b > t);

/**
 * The signature of Cosytales: Coco stays at the bottom-left, Daisy starts at the
 * bottom-right, and a rope joins them. Page scroll progress (not a timer) pulls
 * her in. At the real bottom of the page they meet, hug and kiss.
 *
 * Everything per-frame is written straight to the DOM (transforms, a path `d`),
 * so React never re-renders while she scrolls. Both stay on screen the whole way; when
 * words or buttons pass behind one of them, a soft patch blurs just that spot.
 */
export function CharacterStage({ active }: { active: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cocoRef = useRef<HTMLDivElement>(null);
  const daisyRef = useRef<HTMLDivElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const ropeTwistRef = useRef<SVGPathElement>(null);
  const ropeGroupRef = useRef<SVGGElement>(null);
  const coilRef = useRef<SVGGElement>(null);
  const meetRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<'show' | 'dim' | 'hide'>('show');
  const [kissing, setKissing] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [bubble, setBubble] = useState(false);
  const [hop, setHop] = useState(false);
  const [found, setFound] = useState(false);
  const [says, setSays] = useState<'love' | 'hint' | null>(null);

  useEffect(() => subscribeStage((s) => setMode(s.mode)), []);

  // when they hug he says his line; a little later he whispers about the hidden note, then says it again
  useEffect(() => {
    const ids: number[] = [];
    const clear = () => ids.splice(0).forEach((id) => window.clearTimeout(id));
    const off = subscribeStage((st) => {
      clear();
      if (!st.met) {
        setSays(null);
        return;
      }
      const say = (line: 'love' | 'hint', after: number) => ids.push(window.setTimeout(() => setSays(line), after));
      const start = prefersReducedMotion() ? 0 : 1300;
      say('love', start);
      if (!found && characters.secretHint) {
        say('hint', start + 3000);
        say('love', start + 6000);
      }
    });
    return () => {
      off();
      clear();
    };
  }, [found]);

  useEffect(() => {
    if (!active) return;
    const stage = stageRef.current!;
    const coco = cocoRef.current!;
    const daisy = daisyRef.current!;
    const rope = ropeRef.current!;
    const twist = ropeTwistRef.current!;
    const ropeGroup = ropeGroupRef.current!;
    const coil = coilRef.current!;
    const meet = meetRef.current!;
    const main = document.getElementById('main')!;
    const reduced = prefersReducedMotion();

    let velocity = 0;
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        velocity = self.getVelocity();
      },
    });
    // content grows (images load, letter opens): keep ScrollTrigger's end in sync
    let refreshTimer = 0;
    // sizes are measured only when something changes size, never inside the frame loop
    let vw = 0, vh = 0, S = 0, H = 0, W = 0, max = 0;
    const measure = () => {
      vw = stage.clientWidth;
      vh = window.innerHeight;
      S = stage.clientHeight;
      H = coco.offsetHeight;
      W = coco.offsetWidth;
      max = document.documentElement.scrollHeight - vh;
    };
    measure();
    window.addEventListener('resize', measure);
    const ro = new ResizeObserver(() => {
      measure();
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);
    ro.observe(stage);

    const progressNow = () => (max > 0 ? clamp(window.scrollY / max) : 0);
    const atBottom = () => max - window.scrollY < 8;

    // write to the page only when a value really changed
    const last = new Map<string, string>();
    const changed = (key: string, v: string) => {
      if (last.get(key) === v) return false;
      last.set(key, v);
      return true;
    };

    let shown = progressNow();
    let tension = 0;
    let meetT = 0;
    let nearShown = -1;
    let met = false;
    let hugTimer = 0;
    let kissTimer = 0;
    let raf = 0;
    let walkingClass = false;
    const t0 = performance.now();

    // She never leaves the page: when words pass behind the pair, only the
    // patch right behind that character goes soft. Only at the cake do they step off, for the cake's own pair.
    let away = 0;
    let wantsAway = false;
    const soft = [
      { el: coco, on: false, clearSince: 0 },
      { el: daisy, on: false, clearSince: 0 },
    ];
    let lastLook = 0;

    const friendEl = main.querySelector('.cake__friend');
    const look = (now: number, cocoX: number, daisyX: number) => {
      const friend = friendEl?.getBoundingClientRect();
      wantsAway = !met && !!friend && friend.top < vh - 24 && friend.bottom > 60;
      const boxes = met || wantsAway ? [] : contentInStrip(main, vh - S - 8, vh);
      soft.forEach((s, i) => {
        const x = i ? daisyX : cocoX;
        const blocked = hits(boxes, x + W * 0.05, x + W * 0.95, vh - S - 4, vh);
        if (blocked) s.clearSince = 0;
        else if (s.on && !s.clearSince) s.clearSince = now;
        // wait a beat before clearing, so it doesn't flicker between two paragraphs
        const next = blocked || (s.on && !met && !wantsAway && now - s.clearSince < 420);
        if (next !== s.on) {
          s.on = next;
          setClass(s.el, 'is-soft', next);
        }
      });
    };

    const setClass = (el: Element, cls: string, on: boolean) => el.classList.toggle(cls, on);

    const frame = (now: number) => {
      const p = progressNow();
      const ease = reduced ? 1 : 0.11;
      const prev = shown;
      shown += (p - shown) * ease;
      if (Math.abs(p - shown) < 0.00005) shown = p;
      const moving = Math.abs(shown - prev) > 0.00025 || Math.abs(velocity) > 40;
      velocity *= 0.9;

      const margin = Math.max(10, vw * 0.035);
      const ground = S - 4;

      // ── positions ───────────────────────────────────────────────
      const p1 = clamp(shown / TRAVEL_END);
      const p2 = easeInOut(clamp((shown - TRAVEL_END) / (1 - TRAVEL_END)));
      const startGap = vw - margin * 2 - W;
      const nearGap = Math.min(startGap, W * 1.35);
      let gap = lerp(startGap, nearGap, p1);
      const endGap = W * 1.0;
      gap = lerp(gap, endGap, p2);

      // meeting: close the last bit of distance
      const target = met ? 1 : 0;
      meetT += (target - meetT) * (reduced ? 1 : 0.07);
      if (Math.abs(target - meetT) < 0.002) meetT = target;
      const hugGap = W * 0.76;
      gap = lerp(gap, hugGap, easeInOut(meetT));

      const startCenter = margin + (gap + W) / 2;
      const center = lerp(startCenter, vw / 2, p2);
      let cocoX = center - (gap + W) / 2;
      if (p2 === 0) cocoX = margin;
      const daisyX = cocoX + gap;

      const handY = ground - H + H * (86 / 120);
      if (now - lastLook > 140) {
        lastLook = now;
        look(now, cocoX, daisyX);
      }
      away += ((wantsAway ? 1 : 0) - away) * (reduced ? 1 : 0.14);
      const awayY = away * H * 1.45;

      // Coco gets more excited the closer she gets
      const eager = !met && p1 > 0.55 && p1 < 1;
      const cocoT = `translate3d(${cocoX.toFixed(1)}px, ${awayY.toFixed(1)}px, 0)`;
      const daisyT = `translate3d(${daisyX.toFixed(1)}px, ${awayY.toFixed(1)}px, 0)`;
      if (changed('coco', cocoT)) coco.style.transform = cocoT;
      if (changed('daisy', daisyT)) daisy.style.transform = daisyT;

      const walking = moving && !met;
      if (walking !== walkingClass) {
        walkingClass = walking;
        setClass(daisy, 'is-walking', walking);
        setClass(daisy, 'is-pulled', walking);
        setClass(coco, 'is-pulling', walking);
        if (p2 > 0) setClass(coco, 'is-walking', walking);
      }
      if (p2 === 0 && coco.classList.contains('is-walking')) setClass(coco, 'is-walking', false);
      setClass(coco, 'is-eager', eager);

      // ── rope ────────────────────────────────────────────────────
      const y1 = handY + awayY;
      const y2 = handY + awayY;
      const x1 = cocoX + W * 0.98;
      const x2 = daisyX + W * 0.02;
      const dist = Math.max(0, x2 - x1);
      tension += ((walking ? 1 : 0) - tension) * 0.06;
      const sway = reduced ? 0 : Math.sin((now - t0) / 900) * Math.min(3, dist * 0.01) * (1 - tension);
      // never droop below the ground line
      const sag = Math.min(ground - handY - 3, dist * (0.025 + 0.085 * (1 - tension)) + sway);
      const c1x = x1 + dist * 0.28;
      const c2x = x2 - dist * 0.28;
      const drop = sag * 1.33;
      const d = `M${x1.toFixed(1)} ${y1.toFixed(1)}C${c1x.toFixed(1)} ${(y1 + drop).toFixed(1)} ${c2x.toFixed(1)} ${(y2 + drop).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      if (changed('rope', d)) {
        rope.setAttribute('d', d);
        twist.setAttribute('d', d);
      }
      const ropeO = (clamp(1 - meetT * 2.2) * (dist > 2 ? 1 : 0)).toFixed(2);
      if (changed('ropeO', ropeO)) ropeGroup.style.opacity = ropeO;

      // reeled-in rope piles up as a coil by Coco's feet
      const k = H / 136;
      const coilR = (3 + shown * 15) * k;
      const coilT = `translate(${(cocoX + W * 0.86).toFixed(1)} ${(ground - 3 * k + awayY).toFixed(1)})`;
      if (changed('coil', coilT)) coil.setAttribute('transform', coilT);
      // only once there is enough rope to read as rope
      const coilO = (clamp(1 - meetT * 2.2) * clamp((shown - 0.25) / 0.12)).toFixed(2);
      if (changed('coilO', coilO)) coil.style.opacity = coilO;
      const rings = coil.children;
      const newCoil = changed('rings', `${coilR.toFixed(1)} ${k.toFixed(3)}`);
      for (let i = 0; newCoil && i < rings.length; i++) {
        const r = coilR * (1 - i * 0.07);
        rings[i].setAttribute('rx', Math.max(0.5, r).toFixed(1));
        rings[i].setAttribute('ry', Math.max(0.3, r * 0.34).toFixed(1));
        rings[i].setAttribute('cy', (-i * 2.3 * k).toFixed(1));
      }

      const meetX = `translate3d(${(cocoX + (gap + W) / 2).toFixed(1)}px, 0, 0)`;
      if (changed('meet', meetX)) meet.style.transform = meetX;
      const meetO = (1 - away).toFixed(2);
      if (changed('meetO', meetO)) meet.style.opacity = meetO;
      // the closer they are, the warmer the light around them
      const near = Math.max(clamp((p1 - 0.7) / 0.3) * 0.45, p2 * 0.75, meetT);
      if (Math.abs(near - nearShown) > 0.02 || (near === 0) !== (nearShown === 0)) {
        nearShown = near;
        meet.style.setProperty('--near', near.toFixed(2));
        setClass(meet, 'is-near', near > 0.02);
      }

      // ── the meeting, at the true bottom of the page ─────────────
      const bottom = atBottom() && p > 0.97;
      if (bottom && !met) {
        met = true;
        setMet(true);
        hugTimer = window.setTimeout(() => {
          coco.classList.add('is-hugging');
          daisy.classList.add('is-hugging');
        }, reduced ? 0 : 450);
        kissTimer = window.setTimeout(() => {
          coco.classList.add('is-kissing');
          daisy.classList.add('is-kissing');
          setKissing(true);
          sfx('chime');
        }, reduced ? 0 : 1150);
      } else if (met && p < 0.955) {
        met = false;
        setMet(false);
        window.clearTimeout(hugTimer);
        window.clearTimeout(kissTimer);
        coco.classList.remove('is-hugging', 'is-kissing');
        daisy.classList.remove('is-hugging', 'is-kissing');
        setKissing(false);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hugTimer);
      window.clearTimeout(kissTimer);
      window.clearTimeout(refreshTimer);
      window.removeEventListener('resize', measure);
      ro.disconnect();
      trigger.kill();
      setMet(false);
    };
  }, [active]);

  const onCoco = () => {
    const n = clicks + 1;
    setClicks(n);
    setHop(true);
    sfx('pop');
    window.setTimeout(() => setHop(false), 650);
    if (n >= characters.secretClicks) {
      setBubble(true);
      setFound(true);
      setClicks(0);
    }
  };

  useEffect(() => {
    if (!bubble) return;
    const id = window.setTimeout(() => setBubble(false), 9000);
    return () => window.clearTimeout(id);
  }, [bubble]);

  const line = says === 'love' ? characters.hugLine : says === 'hint' ? characters.secretHint : '';

  return (
    <div
      ref={stageRef}
      className={`stage stage--${mode} ${active ? 'is-active' : ''}`}
      aria-label={`${characters.him.name} and ${characters.her.name}`}
      role="group"
    >
      <svg className="stage__rope" aria-hidden="true">
        <g ref={coilRef} className="stage__coil">
          <ellipse cx="0" cy="0" rx="3" ry="1" />
          <ellipse cx="0" cy="0" rx="2" ry="1" />
          <ellipse cx="0" cy="0" rx="1" ry="1" />
        </g>
        <g ref={ropeGroupRef}>
          <path ref={ropeRef} className="stage__rope-line" />
          <path ref={ropeTwistRef} className="stage__rope-twist" />
        </g>
      </svg>

      <div ref={meetRef} className="stage__meet" aria-hidden="true">
        <svg className="stage__aura" viewBox="0 0 24 24">
          <defs>
            <radialGradient id="stage-aura-fill" cx="50%" cy="55%" r="60%">
              <stop className="stage__aura-core" offset="0%" />
              <stop className="stage__aura-mid" offset="55%" />
              <stop className="stage__aura-edge" offset="100%" />
            </radialGradient>
          </defs>
          <path d={HEART_PATH} fill="url(#stage-aura-fill)" />
        </svg>
        <div className="stage__halo">
          {HALO.map((h, i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              className={`stage__halo-heart stage__halo-heart--${h.tone}`}
              style={{ '--x': `${h.x}`, '--y': `${h.y}`, '--s': `${h.s}`, '--d': `${h.d}s` } as CSSProperties}
            >
              <path d={HEART_PATH} />
            </svg>
          ))}
        </div>
        {kissing && <HeartBurst key="kiss" count={14} loop />}
      </div>

      <div ref={daisyRef} className="stage__char stage__char--daisy">
        <div className="stage__ground" aria-hidden="true" />
        <Character who="daisy" />
      </div>

      <div ref={cocoRef} className="stage__char stage__char--coco">
        <div className="stage__ground" aria-hidden="true" />
        <div className={`stage__hop ${hop ? 'is-hop-once' : ''}`}>
          <Character who="coco" />
        </div>
        <button
          type="button"
          className="stage__hit"
          onClick={onCoco}
          aria-label={`Say hi to ${characters.him.name}`}
        />
        {line && !bubble && (
          <p key={says} className="stage__bubble stage__bubble--hint hand" role="status">
            {line}
          </p>
        )}
        {bubble && (
          <div className="stage__bubble hand" role="status">
            {characters.secretMessage}
            <button type="button" className="stage__bubble-close" onClick={() => setBubble(false)} aria-label="Close the secret note">
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
