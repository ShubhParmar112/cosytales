/** Tiny shared store: lets any section dim or hide the Coco & Daisy stage, and lets the finale know when they meet. */
type Mode = 'show' | 'dim' | 'hide';
type State = { mode: Mode; met: boolean };
type Listener = (s: State) => void;

const holds = new Map<string, Mode>();
let met = false;
const listeners = new Set<Listener>();

function current(): State {
  let mode: Mode = 'show';
  for (const m of holds.values()) {
    if (m === 'hide') { mode = 'hide'; break; }
    if (m === 'dim') mode = 'dim';
  }
  return { mode, met };
}

function emit() {
  const s = current();
  listeners.forEach((l) => l(s));
}

/** Ask the stage to dim/hide while `key` is active; pass null to release. */
export function holdStage(key: string, mode: Mode | null) {
  if (mode) holds.set(key, mode);
  else holds.delete(key);
  emit();
}

export function setMet(value: boolean) {
  if (met === value) return;
  met = value;
  emit();
}

export function subscribeStage(l: Listener) {
  listeners.add(l);
  l(current());
  return () => {
    listeners.delete(l);
  };
}
