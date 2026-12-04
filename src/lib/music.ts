type Track = 'home' | 'battle' | 'shot';

const SRC: Record<Track, string> = {
  home: '/audio/home.m4a?v=4',
  battle: '/audio/battle.mp3?v=5',
  shot: '/audio/shot.mp3?v=3',
};

const players: Partial<Record<Track, HTMLAudioElement>> = {};

function get(track: Track): HTMLAudioElement {
  let a = players[track];
  if (!a) {
    a = new Audio(SRC[track]);
    a.preload = 'auto';
    a.loop = track !== 'shot';
    players[track] = a;
  }
  return a;
}

export function playLoop(track: 'home' | 'battle', volume: number, reset = false) {
  const a = get(track);
  a.loop = true;
  const vol = Math.max(0, Math.min(1, volume));
  a.muted = false;
  a.volume = vol;
  if (reset) {
    try {
      a.currentTime = 0;
    } catch {
      /* ignore */
    }
  }
  const p = a.play();
  if (p) void p.catch(() => undefined);
}

export function stopLoop(track: 'home' | 'battle' | 'shot') {
  stopTrack(track);
}

export function stopTrack(track: Track) {
  const a = players[track];
  if (!a) return;
  a.pause();
  a.currentTime = 0;
}

export function stopAllMusic() {
  stopTrack('home');
  stopTrack('battle');
  stopTrack('shot');
}

export function setTrackVolume(track: Track, volume: number) {
  const a = get(track);
  a.muted = false;
  a.volume = Math.max(0, Math.min(1, volume));
}

export function startShotSong(volume: number) {
  const a = get('shot');
  a.loop = false;
  a.muted = false;
  a.volume = Math.max(0.45, Math.min(1, volume > 0 ? volume : 0.85));
  if (!a.paused && !a.ended && a.currentTime > 0) return;
  try {
    a.currentTime = 0;
  } catch {
    /* ignore */
  }
  const p = a.play();
  if (p) void p.catch(() => undefined);
}

export function stopShotSong() {
  stopTrack('shot');
}

export function unlockAudio() {
  (['home', 'battle', 'shot'] as Track[]).forEach((t) => {
    const a = get(t);
    a.muted = true;
    const p = a.play();
    if (p) {
      void p
        .then(() => {
          a.pause();
          a.currentTime = 0;
          a.muted = false;
        })
        .catch(() => {
          a.muted = false;
        });
    } else {
      a.muted = false;
    }
  });
}
