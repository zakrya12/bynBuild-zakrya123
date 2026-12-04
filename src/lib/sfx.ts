const cache: Record<string, HTMLAudioElement> = {};

function get(src: string): HTMLAudioElement {
  let a = cache[src];
  if (!a) {
    a = new Audio(src);
    a.preload = 'auto';
    cache[src] = a;
  }
  return a;
}

export function playSfxFile(src: string, volume: number, enabled = true) {
  if (!enabled || volume <= 0) return;
  try {
    const a = get(src).cloneNode(true) as HTMLAudioElement;
    a.volume = Math.max(0, Math.min(1, volume));
    void a.play().catch(() => undefined);
  } catch {
    /* ignore */
  }
}

export function playShotFx(vol: number, on: boolean) {
  playSfxFile('/audio/shotfx.ogg', Math.min(1, vol * 1.15), on);
}

export function playExplodeFx(vol: number, on: boolean) {
  playSfxFile('/audio/explode.ogg', Math.min(1, vol * 1.1), on);
}

export function playWinFx(vol: number, on: boolean) {
  playSfxTracked('/audio/win.ogg', vol, on);
}

export function playLoseFx(vol: number, on: boolean) {
  playSfxTracked('/audio/lose.ogg', vol, on);
}

export function playNukeFx(vol: number, on: boolean) {
  playSfxFile('/audio/nuke.ogg', Math.min(1, vol * 1.2), on);
}

let liveFx: HTMLAudioElement[] = [];

export function playSfxTracked(src: string, volume: number, enabled = true) {
  if (!enabled || volume <= 0) return;
  try {
    const a = get(src).cloneNode(true) as HTMLAudioElement;
    a.volume = Math.max(0, Math.min(1, volume));
    liveFx.push(a);
    a.onended = () => {
      liveFx = liveFx.filter((x) => x !== a);
    };
    void a.play().catch(() => undefined);
  } catch {
    /* ignore */
  }
}

export function stopResultFx() {
  liveFx.forEach((a) => {
    try {
      a.pause();
      a.currentTime = 0;
    } catch {
      /* ignore */
    }
  });
  liveFx = [];
}
