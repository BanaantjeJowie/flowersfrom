// Flowersfrom sound kit — tiny WebAudio synth: paper rustle, ribbon slide, box
// pop, whoosh, sparkle burst, a chime and a soft music-box loop. No audio files
// are shipped; everything is generated on the fly. The AudioContext is created
// lazily on the first user gesture (browsers block audio before that) and a
// mute preference is remembered in localStorage ('ff-sound').

export type Sfx = 'rustle' | 'untie' | 'pop' | 'whoosh' | 'burst' | 'chime' | 'bloom' | 'sparkle' | 'tick';

const PREF_KEY = 'ff-sound';
const BEAT = 0.42;
const CHORD_DUR = BEAT * 8;

let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled = true;
let musicWanted = false;
let musicTimer: number | null = null;
let visBound = false;

// I–vi–IV–V in F major (music-box arpeggio)
const CHORDS: number[][] = [
  [349.23, 440.0, 523.25, 659.25],
  [293.66, 349.23, 440.0, 523.25],
  [233.08, 293.66, 349.23, 466.16],
  [261.63, 329.63, 392.0, 523.25],
];
const PATTERN = [0, 1, 2, 3, 2, 1, 2, 3];

export function readSoundPref(): boolean {
  try { return localStorage.getItem(PREF_KEY) !== 'off'; } catch { return true; }
}

export function isSoundEnabled(): boolean { return enabled; }

export function setSoundEnabled(on: boolean): void {
  enabled = on;
  try { localStorage.setItem(PREF_KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
  if (!on) haltMusicEngine();
  else if (musicWanted) resumeMusic();
}

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.75;
    sfxBus.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.0001;
    musicBus.connect(ctx.destination);
    // one second of white noise for the paper / ribbon sounds
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noise(c: AudioContext, t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, gain: number, bus: GainNode | null = sfxBus): void {
  if (!noiseBuf || !bus) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const flt = c.createBiquadFilter();
  flt.type = type;
  flt.Q.value = q;
  flt.frequency.setValueAtTime(f0, t);
  flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.03, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(flt);
  flt.connect(g);
  g.connect(bus);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}

function tone(
  c: AudioContext, t: number, freq: number, dur: number, gain: number,
  type: OscillatorType = 'sine', bendTo?: number, bus: GainNode | null = sfxBus, partial = 0,
): void {
  if (!bus) return;
  const mk = (f: number, g: number, oscType: OscillatorType) => {
    const o = c.createOscillator();
    o.type = oscType;
    o.frequency.setValueAtTime(f, t);
    if (bendTo) o.frequency.exponentialRampToValueAtTime(bendTo, t + dur);
    const gn = c.createGain();
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(g, t + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn);
    gn.connect(bus);
    o.start(t);
    o.stop(t + dur + 0.05);
  };
  mk(freq, gain, type);
  if (partial > 0) mk(freq * 2.01, gain * partial, 'sine');
}

/** Fire a sound effect. `delaySec` schedules it relative to now (needs an unlocked context). */
export function play(name: Sfx, delaySec = 0): void {
  if (!enabled) return;
  const c = ensure();
  if (!c) return;
  const t = c.currentTime + 0.01 + delaySec;
  switch (name) {
    case 'rustle': {
      // paper wrapper crinkling
      noise(c, t, 0.16, 'bandpass', 2400, 3600, 0.9, 0.09);
      noise(c, t + 0.09, 0.2, 'bandpass', 3200, 1800, 0.8, 0.075);
      noise(c, t + 0.21, 0.14, 'highpass', 3800, 3000, 0.7, 0.045);
      break;
    }
    case 'untie': {
      // silk ribbon sliding off
      noise(c, t, 0.5, 'bandpass', 800, 3400, 1.4, 0.12);
      break;
    }
    case 'pop': {
      // the lid leaving the box
      tone(c, t, 240, 0.16, 0.26, 'sine', 90);
      tone(c, t, 480, 0.06, 0.08, 'triangle', 200);
      noise(c, t, 0.05, 'lowpass', 1400, 500, 0.7, 0.1);
      break;
    }
    case 'whoosh': {
      noise(c, t, 0.42, 'bandpass', 500, 2600, 1.1, 0.1);
      break;
    }
    case 'sparkle': {
      // glassy ping for the tap sparkle — C7 / D7 / F7 (F major pentatonic highs)
      [2093.0, 2349.3, 2793.8].forEach((f, i) => {
        tone(c, t + i * 0.045, f, 0.55, 0.045, 'sine', undefined, sfxBus, 0.5);
      });
      break;
    }
    case 'burst': {
      // shimmering cascade of little bells in F major pentatonic (G6 C7 A6 D7 F6 F7 C7)
      [1568.0, 2093.0, 1760.0, 2349.3, 1396.9, 2793.8, 2093.0].forEach((f, i) => {
        tone(c, t + i * 0.05, f, 0.55, 0.05, 'sine', undefined, sfxBus, 0.45);
      });
      noise(c, t, 0.35, 'highpass', 3200, 5200, 0.6, 0.03);
      break;
    }
    case 'chime': {
      // the message moment: F major arpeggio F5–A5–C6–F6, same key as the music loop
      [698.46, 880.0, 1046.5, 1396.9].forEach((f, i) => {
        tone(c, t + i * 0.11, f, 1.8, 0.12, 'sine', undefined, sfxBus, 0.35);
      });
      break;
    }
    case 'bloom': {
      // warm F major pad swell as the bouquet appears
      tone(c, t, 174.61, 1.3, 0.09, 'triangle');
      tone(c, t + 0.05, 220.0, 1.2, 0.06);
      tone(c, t + 0.1, 261.63, 1.1, 0.045);
      tone(c, t + 0.16, 349.23, 1.0, 0.035);
      noise(c, t, 0.9, 'bandpass', 700, 200, 0.6, 0.035);
      break;
    }
    case 'tick': {
      tone(c, t, 880, 0.05, 0.05, 'sine', 660);
      break;
    }
  }
}

// ---------------------------------------------------------------- background music

function scheduleChord(c: AudioContext, t: number, chordIdx: number): void {
  if (!musicBus) return;
  const chord = CHORDS[chordIdx % CHORDS.length];
  PATTERN.forEach((ni, k) => {
    tone(c, t + k * BEAT, chord[ni], 1.15, 0.07, 'sine', undefined, musicBus, 0.26);
  });
  // soft bass pad
  tone(c, t, chord[0] / 2, CHORD_DUR, 0.04, 'triangle', undefined, musicBus);
}

function haltMusicEngine(): void {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  if (ctx && musicBus) {
    const t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setValueAtTime(Math.max(0.0001, musicBus.gain.value), t);
    musicBus.gain.linearRampToValueAtTime(0.0001, t + 0.3);
  }
}

function bindVisibility(): void {
  if (visBound || typeof document === 'undefined') return;
  visBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) haltMusicEngine();
    else if (musicWanted && enabled) resumeMusic();
  });
}

function resumeMusic(): void {
  if (!enabled) return;
  const c = ensure();
  if (!c || !musicBus) return;
  if (musicTimer !== null) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  bindVisibility();
  musicBus.gain.cancelScheduledValues(c.currentTime);
  musicBus.gain.setValueAtTime(Math.max(0.0001, musicBus.gain.value), c.currentTime);
  musicBus.gain.linearRampToValueAtTime(1, c.currentTime + 1.6);
  let ci = 0;
  let nextAt = c.currentTime + 0.3;
  const tick = () => {
    if (!ctx || !musicBus) return;
    while (nextAt < ctx.currentTime + 2.6) {
      scheduleChord(ctx, nextAt, ci++);
      nextAt += CHORD_DUR;
    }
  };
  tick();
  musicTimer = window.setInterval(tick, 500);
}

/** Start (or keep) the gentle looping music-box background track. */
export function startMusic(): void {
  musicWanted = true;
  resumeMusic();
}

/** Stop the background music entirely (the sfx remain available). */
export function stopMusic(): void {
  musicWanted = false;
  haltMusicEngine();
}
