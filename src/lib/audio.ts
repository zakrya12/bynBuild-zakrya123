let ctx: AudioContext | null = null;
let activeTones = 0;
const MAX_TONES = 6;
const lastPlayed: Record<string, number> = {};

function ac(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function canPlay(key: string, gap: number): boolean {
  const now = performance.now();
  if (now - (lastPlayed[key] || 0) < gap) return false;
  lastPlayed[key] = now;
  return true;
}

export function playTone(
  freq: number,
  dur: number,
  type: OscillatorType,
  vol: number,
  enabled: boolean,
) {
  if (!enabled || vol <= 0 || activeTones >= MAX_TONES) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(Math.max(0.0001, vol * 0.08), c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + Math.max(0.02, dur));
  o.connect(g);
  g.connect(c.destination);
  activeTones += 1;
  o.onended = () => {
    activeTones = Math.max(0, activeTones - 1);
    o.disconnect();
    g.disconnect();
  };
  o.start();
  o.stop(c.currentTime + dur);
}

export function sfxShot(mode: number, vol: number, on: boolean) {
  if (!canPlay('shot', 45)) return;
  const f = 520 + (mode % 8) * 40;
  playTone(f, 0.07, 'square', Math.min(1, vol * 1.25), on);
  playTone(f * 0.55, 0.05, 'sawtooth', Math.min(1, vol * 0.7), on);
}

export function sfxEnemyShot(mode: number, vol: number, on: boolean) {
  if (!canPlay('eshot', 90)) return;
  playTone(180 + (mode % 6) * 20, 0.07, 'sawtooth', vol * 0.55, on);
}

export function sfxExplode(mode: number, vol: number, on: boolean) {
  if (!canPlay('boom', 55)) return;
  playTone(70 + (mode % 5) * 12, 0.28, 'sawtooth', Math.min(1, vol * 1.15), on);
  playTone(160, 0.18, 'triangle', vol, on);
}

export function sfxNuke(vol: number, on: boolean) {
  playTone(60, 0.8, 'sawtooth', vol, on);
  playTone(140, 0.55, 'square', vol * 0.8, on);
  playTone(320, 0.4, 'triangle', vol * 0.5, on);
}

export function sfxPickup(vol: number, on: boolean) {
  playTone(660, 0.1, 'sine', vol, on);
  playTone(880, 0.12, 'sine', vol * 0.7, on);
}

export function sfxWin(vol: number, on: boolean) {
  [523, 659, 784, 1046].forEach((f, i) => {
    window.setTimeout(() => playTone(f, 0.18, 'sine', vol, on), i * 90);
  });
}

export function sfxLose(vol: number, on: boolean) {
  [320, 240, 160].forEach((f, i) => {
    window.setTimeout(() => playTone(f, 0.22, 'triangle', vol, on), i * 120);
  });
}

export function sfxClick(vol: number, on: boolean) {
  playTone(520, 0.04, 'square', vol * 0.5, on);
}
