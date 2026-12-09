/**
 * Sound for Cosytales. The music starts when she taps "Open your little surprise"
 * (browsers only allow sound after a tap) and then loops for as long as the page is open.
 * The default music is an original music-box tune synthesised live with the
 * Web Audio API (no recorded or copyrighted material). A licensed file can be
 * used instead via `sound.musicSrc` in the config.
 */
import { sound } from '../config/personalization';
import { asset } from './asset';

type Listener = (on: boolean) => void;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let reverb: ConvolverNode | null = null;
let musicOn = false;
let timer: number | null = null;
let nextTime = 0;
let step = 0;
let fileEl: HTMLAudioElement | null = null;
const listeners = new Set<Listener>();

// iPhones mute web audio in silent mode unless the page says it is playing music (iOS 17+)
function session(type: 'playback' | 'play-and-record') {
  const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (s) s.type = type;
}

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  // tiny generated room reverb
  reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.4;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  reverb.buffer = buf;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  reverb.connect(wet).connect(master);
  musicBus = ctx.createGain();
  musicBus.gain.value = 0;
  musicBus.connect(master);
  musicBus.connect(reverb);
  return ctx;
}

function bell(freq: number, when: number, dur: number, gain: number, dest: AudioNode) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o2.type = 'sine';
  o.frequency.value = freq;
  o2.frequency.value = freq * 2.01; // soft metallic overtone
  const g2 = ctx.createGain();
  g2.gain.value = 0.18;
  o.connect(g);
  o2.connect(g2).connect(g);
  g.connect(dest);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.start(when);
  o2.start(when);
  o.stop(when + dur + 0.05);
  o2.stop(when + dur + 0.05);
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// F major – A minor – D minor – B♭ major – C major, gently arpeggiated (original)
const CHORDS = [
  [53, 60, 65, 69, 72],
  [57, 60, 64, 69, 76],
  [50, 57, 62, 65, 69],
  [46, 58, 62, 65, 70],
  [48, 55, 60, 64, 67],
  [53, 60, 65, 69, 77],
];
const PATTERN = [0, 2, 3, 4, 3, 2, 1, 3];
const MELODY = [77, null, 76, null, 74, 72, null, 69, 72, null, 74, null, 76, 77, null, null];
const BEAT = 0.34;

function schedule() {
  if (!ctx || !musicBus) return;
  // after the tab was in the background, pick up from now instead of replaying missed notes
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  // 1.6s of look-ahead keeps it playing even when background tabs slow timers to once a second
  while (nextTime < ctx.currentTime + 1.6) {
    const bar = Math.floor(step / 8) % CHORDS.length;
    const chord = CHORDS[bar];
    const note = chord[PATTERN[step % 8]];
    bell(midi(note), nextTime, 1.8, 0.09, musicBus);
    if (step % 8 === 0) bell(midi(chord[0] - 12), nextTime, 3.2, 0.06, musicBus);
    const m = MELODY[step % 16];
    if (m && Math.floor(step / 16) % 2 === 1) bell(midi(m), nextTime, 2.2, 0.07, musicBus);
    nextTime += BEAT;
    step += 1;
  }
}

function emit() {
  listeners.forEach((l) => l(musicOn));
}

export function onMusicChange(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function isMusicOn() {
  return musicOn;
}

export async function setMusic(on: boolean) {
  musicOn = on;
  if (on) session('playback');
  if (sound.musicSrc) {
    if (!fileEl) {
      fileEl = new Audio(asset(sound.musicSrc));
      fileEl.loop = true;
      fileEl.volume = 0.5;
    }
    if (on) await fileEl.play().catch(() => { musicOn = false; });
    else fileEl.pause();
    emit();
    return;
  }
  const c = ensure();
  if (!c || !musicBus) { musicOn = false; emit(); return; }
  if (c.state === 'suspended') await c.resume();
  const now = c.currentTime;
  musicBus.gain.cancelScheduledValues(now);
  musicBus.gain.setValueAtTime(musicBus.gain.value, now);
  if (on) {
    musicBus.gain.linearRampToValueAtTime(1, now + 1.5);
    nextTime = now + 0.1;
    if (timer == null) timer = window.setInterval(schedule, 120);
    schedule();
  } else {
    musicBus.gain.linearRampToValueAtTime(0, now + 0.6);
    window.setTimeout(() => {
      if (!musicOn && timer != null) { window.clearInterval(timer); timer = null; }
    }, 700);
  }
  emit();
}

/**
 * While the microphone is open the music drops to silence, so the speaker can't
 * blow the candles out for her. It comes back by itself afterwards.
 */
export function hushForMic(on: boolean) {
  session(on ? 'play-and-record' : 'playback');
  if (fileEl) fileEl.muted = on;
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(on ? 0 : 0.9, now + (on ? 0.25 : 1.2));
  if (!on && musicOn && ctx.state !== 'running') void ctx.resume();
}

// phones can suspend audio while the page is hidden; carry on when she comes back
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !musicOn) return;
    if (ctx && ctx.state !== 'running') void ctx.resume();
    if (fileEl && fileEl.paused) void fileEl.play().catch(() => {});
  });
}

/** Short interaction sounds. Only play once the AudioContext exists (i.e. after music was enabled once) or when effects are allowed after a gesture. */
export function sfx(kind: 'pop' | 'chime' | 'open' | 'tick') {
  if (!sound.effects || !musicOn) return;
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime;
  if (kind === 'pop') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, t);
    o.frequency.exponentialRampToValueAtTime(1500, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.16);
  } else if (kind === 'chime') {
    bell(midi(84), t, 1.2, 0.08, master);
    bell(midi(88), t + 0.09, 1.2, 0.07, master);
    bell(midi(91), t + 0.18, 1.6, 0.06, master);
  } else if (kind === 'open') {
    bell(midi(79), t, 0.9, 0.06, master);
    bell(midi(84), t + 0.07, 1.2, 0.05, master);
  } else {
    bell(midi(96), t, 0.15, 0.03, master);
  }
}
