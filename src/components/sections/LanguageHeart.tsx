import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { PHRASES, SCRIPT_FONTS } from '../../data/languages';
import { languages } from '../../config/personalization';
import { seeded } from '../../utils/random';
import { prefersReducedMotion } from '../../hooks/useReducedMotion';
import './language-heart.css';

type Item = {
  text: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
  delay: number;
  color: string;
  alpha: number;
};

const BUILD_MS = 1500;

/** The classic parametric heart, x = 16 sin³t, y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t (y up). */
const HEART_POLY: [number, number][] = Array.from({ length: 720 }, (_, i) => {
  const t = (i / 720) * Math.PI * 2;
  return [
    16 * Math.pow(Math.sin(t), 3),
    13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t),
  ];
});
// bounds: x ∈ [-16, 16], y ∈ [-17, 12]
const H_TOP = 12;
const H_BOTTOM = -17;
const H_MID = (H_TOP + H_BOTTOM) / 2;

/** Where a horizontal line at heart-y crosses the outline: sorted pairs of [enter, exit]. */
function runsAt(hy: number): [number, number][] {
  const xs: number[] = [];
  for (let i = 0; i < HEART_POLY.length; i++) {
    const [x1, y1] = HEART_POLY[i];
    const [x2, y2] = HEART_POLY[(i + 1) % HEART_POLY.length];
    if ((y1 <= hy && y2 > hy) || (y2 <= hy && y1 > hy)) xs.push(x1 + ((hy - y1) / (y2 - y1)) * (x2 - x1));
  }
  xs.sort((a, b) => a - b);
  const runs: [number, number][] = [];
  for (let i = 0; i + 1 < xs.length; i += 2) runs.push([xs[i], xs[i + 1]]);
  return runs;
}

let fontsRequested: Promise<void> | null = null;
function loadScriptFonts(): Promise<void> {
  if (fontsRequested) return fontsRequested;
  const text = Array.from(new Set(PHRASES.map((p) => p.text).join(''))).join('');
  const families = SCRIPT_FONTS.map((f) => `family=${f.replace(/ /g, '+')}`).join('&');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${families}&text=${encodeURIComponent(text)}&display=swap`;
  document.head.appendChild(link);
  const loaded = new Promise<void>((resolve) => {
    link.onload = () => {
      Promise.all(SCRIPT_FONTS.map((f) => document.fonts.load(`14px "${f}"`, text).catch(() => undefined))).then(() => resolve());
    };
    link.onerror = () => resolve();
  });
  const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 3000));
  fontsRequested = Promise.race([loaded, timeout]);
  return fontsRequested;
}

function layout(ctx: CanvasRenderingContext2D, w: number, h: number, stack: string, palette: string[]) {
  const rnd = seeded(1101);
  const S = Math.min(w * 0.96, h * 0.94 * (32 / 29), 900);
  const scale = S / 32; // heart is 32 units wide, 29 tall
  const cx = w / 2;
  const cy = h / 2;
  // big enough to actually read, on any screen
  const f = Math.max(13, Math.min(19, S / 43));
  const lineH = f * 1.36;
  const gap = f * 0.5;
  ctx.font = `500 ${f}px ${stack}`;
  const widths = PHRASES.map((p) => ctx.measureText(p.text).width);
  const items: Item[] = [];
  const used: number[] = PHRASES.map(() => 0);
  const toPx = (hx: number) => cx + hx * scale;
  const top = cy - (H_TOP - H_MID) * scale;
  const bottom = cy + (H_MID - H_BOTTOM) * scale;

  for (let py = top + lineH * 0.6; py <= bottom - lineH * 0.3; py += lineH) {
    const hy = H_MID - (py - cy) / scale;
    const runs = runsAt(hy).map(([l, r]) => [l, r] as [number, number]);
    for (const [a, b] of runs) {
      const left = toPx(a);
      const right = toPx(b);
      const row: { i: number; x: number }[] = [];
      let cursor = left;
      let guard = 0;
      while (guard++ < 40) {
        // whichever phrase that fits has been seen least, so every language gets its turn
        let chosen = -1;
        const start = Math.floor(rnd() * PHRASES.length);
        for (let k = 0; k < PHRASES.length; k++) {
          const idx = (start + k) % PHRASES.length;
          if (cursor + widths[idx] <= right && (chosen < 0 || used[idx] < used[chosen])) chosen = idx;
        }
        if (chosen < 0) break;
        row.push({ i: chosen, x: cursor });
        cursor += widths[chosen] + gap;
        used[chosen]++;
      }
      if (!row.length) continue;
      const filled = cursor - gap - left;
      const shift = (right - left - filled) / 2;
      for (const r of row) {
        const ang = rnd() * Math.PI * 2;
        const dist = Math.max(w, h) * (0.45 + rnd() * 0.5);
        items.push({
          text: PHRASES[r.i].text,
          x: r.x + shift,
          y: py,
          sx: cx + Math.cos(ang) * dist,
          sy: cy + Math.sin(ang) * dist,
          delay: rnd() * 2600 + (Math.abs(py - cy) / S) * 600,
          color: palette[Math.floor(rnd() * palette.length)],
          alpha: 0.82 + rnd() * 0.18,
        });
      }
    }
  }
  // the outline, for a soft silhouette behind the words
  const outline = new Path2D();
  HEART_POLY.forEach(([x, y], i) => {
    const px = toPx(x);
    const py = cy - (y - H_MID) * scale;
    if (i === 0) outline.moveTo(px, py);
    else outline.lineTo(px, py);
  });
  outline.closePath();
  return { items, font: `500 ${f}px ${stack}`, cx, cy, outline };
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function LanguageHeart() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);
  const visibleRef = useRef(false);

  // begin when the section comes into view (fonts start loading a little earlier)
  useEffect(() => {
    const el = sectionRef.current!;
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && loadScriptFonts(), { rootMargin: '800px 0px' });
    const io = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e.isIntersecting;
        if (e.isIntersecting) setStarted(true);
      },
      { threshold: 0.25 },
    );
    pre.observe(el);
    io.observe(canvasRef.current!);
    return () => {
      pre.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let cancelled = false;
    let data: ReturnType<typeof layout> | null = null;
    let snapshot: HTMLCanvasElement | null = null;
    let t0 = 0;
    let finished = false;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const css = getComputedStyle(document.documentElement);
    const stack = css.getPropertyValue('--font-script').trim() || 'sans-serif';
    const palette = ['--rose', '--blush', '--gold', '--night-ink', '--rose', '--blush-deep'].map((v) =>
      css.getPropertyValue(v).trim(),
    );

    const size = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(rect.width < 640 ? 3 : 2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const drawItems = (target: CanvasRenderingContext2D, progressAt: (it: Item) => number, glow = 1) => {
      if (!data) return;
      if (glow > 0) {
        target.save();
        target.globalAlpha = 0.16 * glow;
        target.shadowColor = palette[0];
        target.shadowBlur = 60;
        target.fillStyle = palette[0];
        target.fill(data.outline);
        target.restore();
      }
      target.font = data.font;
      target.textBaseline = 'middle';
      for (const it of data.items) {
        const p = progressAt(it);
        if (p <= 0) continue;
        const e = easeOut(p);
        target.globalAlpha = it.alpha * Math.min(1, p * 1.6);
        target.fillStyle = it.color;
        target.fillText(it.text, it.sx + (it.x - it.sx) * e, it.sy + (it.y - it.sy) * e);
      }
      target.globalAlpha = 1;
    };

    const makeSnapshot = () => {
      snapshot = document.createElement('canvas');
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      const s = snapshot.getContext('2d')!;
      s.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawItems(s, () => 1);
    };

    const frame = (now: number) => {
      if (cancelled || !data) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const elapsed = now - t0;
      const total = Math.max(...data.items.map((i) => i.delay)) + BUILD_MS;
      if (!finished && elapsed < total) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawItems(ctx, (it) => Math.min(1, Math.max(0, (elapsed - it.delay) / BUILD_MS)), Math.min(1, elapsed / total));
        raf = requestAnimationFrame(frame);
        return;
      }
      if (!finished) {
        finished = true;
        makeSnapshot();
        setDone(true);
      }
      // gentle heartbeat: lub-dub, rest
      const beat = ((now - t0 - total) % 1700) / 1700;
      const pulse = beat < 0.12 ? Math.sin((beat / 0.12) * Math.PI) : beat < 0.3 ? 0.6 * Math.sin(((beat - 0.12) / 0.18) * Math.PI) : 0;
      const k = 1 + pulse * 0.028;
      ctx.setTransform(k, 0, 0, k, data.cx * dpr * (1 - k), data.cy * dpr * (1 - k));
      ctx.drawImage(snapshot!, 0, 0);
      if (visibleRef.current) raf = requestAnimationFrame(frame);
      else {
        // pause while off-screen; resume on scroll back
        const resume = new IntersectionObserver(([e]) => {
          if (e.isIntersecting) {
            resume.disconnect();
            if (!cancelled) raf = requestAnimationFrame(frame);
          }
        });
        resume.observe(canvas);
      }
    };

    const start = async () => {
      await loadScriptFonts();
      if (cancelled) return;
      size();
      data = layout(ctx, w, h, stack, palette);
      if (reduced) {
        finished = true;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawItems(ctx, () => 1);
        setDone(true);
        return;
      }
      setDone(false);
      t0 = performance.now();
      raf = requestAnimationFrame(frame);
    };
    start();

    let resizeTimer = 0;
    let lastW = canvas.getBoundingClientRect().width;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const nw = canvas.getBoundingClientRect().width;
        if (Math.abs(nw - lastW) < 2) return; // ignore mobile URL-bar height changes
        lastW = nw;
        size();
        data = layout(ctx, w, h, stack, palette);
        if (finished) {
          makeSnapshot();
          if (reduced) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            drawItems(ctx, () => 1);
          }
        }
      }, 150);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [started, run]);

  const replay = useCallback(() => {
    setDone(false);
    setRun((r) => r + 1);
  }, []);

  return (
    <section id="languages" ref={sectionRef} className="section heart-scene on-night" aria-labelledby="languages-title">
      <div className="container heart-scene__inner">
        <h2 id="languages-title" className="heart-scene__title reveal">
          {languages.heading}
        </h2>
        <div className="heart-scene__canvas-wrap">
          <canvas ref={canvasRef} className="heart-scene__canvas" aria-hidden="true" />
        </div>
        <ul className="sr-only">
          {PHRASES.map((p) => (
            <li key={p.lang + p.text}>
              {p.name}: <span lang={p.lang}>{p.text}</span>
            </li>
          ))}
        </ul>
        <p className={`heart-scene__message ${done ? 'is-shown' : ''}`}>{languages.finalMessage}</p>
        <button type="button" className={`btn btn--ghost heart-scene__replay ${done ? 'is-shown' : ''}`} onClick={replay} disabled={!done}>
          <RotateCcw aria-hidden="true" />
          Build it again
        </button>
      </div>
    </section>
  );
}
