// Flowersfrom sound kit — tiny WebAudio synth: paper rustle, ribbon slide, box
// pop, whoosh, sparkle bursts, a chime, a bloom swell and a looping background
// tune. No audio files are shipped; everything is generated on the fly. The
// AudioContext is created lazily on the first user gesture (browsers block audio
// before that) and a mute preference is remembered in localStorage ('ff-sound').
//
// Five moods (SOUND_MOODS) each define their own key, chord loop, tempo and
// timbre plus a matching set of tonal effects (tap sparkle, burst cascade,
// chime, bloom pad, pop pitch) so the music and the opening sounds always agree.

export type Sfx = 'rustle' | 'untie' | 'pop' | 'whoosh' | 'burst' | 'chime' | 'bloom' | 'sparkle' | 'tick';
export type SoundMood = 'musicbox' | 'lullaby' | 'waltz' | 'starlight' | 'playful';

export const SOUND_MOODS: Array<{ key: SoundMood; label: string; blurb: string }> = [
  { key: 'musicbox', label: 'Music box', blurb: 'Dreamy music-box arpeggio in F major' },
  { key: 'lullaby', label: 'Lullaby', blurb: 'Slow, soft cradle tune in C major' },
  { key: 'waltz', label: 'Waltz', blurb: 'Elegant oom-pah-pah in G major' },
  { key: 'starlight', label: 'Starlight', blurb: 'Bright celestial chimes in D major' },
  { key: 'playful', label: 'Playful', blurb: 'Bouncy little plucks in C major' },
];

interface MoodDef {
  beat: number; // seconds between arpeggio notes
  pattern: Array<[number, number]>; // [chord tone index, gain multiplier]
  chords: number[][]; // I–vi–IV–V (4 chords)
  lead: { gain: number; dur: number; partial: number; type: OscillatorType };
  pad: { gain: number }; // slow root pad (root / 2)
  sfx: {
    pop: [number, number]; // pitch bend f0 → f1
    sparkle: number[];
    burst: number[];
    burstStep: number;
    chime: number[];
    bloom: number[];
  };
}

const MOODS: Record<SoundMood, MoodDef> = {
  musicbox: {
    beat: 0.42,
    pattern: [[0, 1], [1, 1], [2, 1], [3, 1], [2, 1], [1, 1], [2, 1], [3, 1]],
    chords: [
      [349.23, 440.0, 523.25, 659.25], // F
      [293.66, 349.23, 440.0, 523.25], // Dm
      [233.08, 293.66, 349.23, 466.16], // Bb
      [261.63, 329.63, 392.0, 523.25], // C
    ],
    lead: { gain: 0.07, dur: 1.15, partial: 0.26, type: 'sine' },
    pad: { gain: 0.04 },
    sfx: {
      pop: [240, 90],
      sparkle: [2093.0, 2349.3, 2793.8],
      burst: [1568.0, 2093.0, 1760.0, 2349.3, 1396.9, 2793.8, 2093.0],
      burstStep: 0.05,
      chime: [698.46, 880.0, 1046.5, 1396.9],
      bloom: [174.61, 220.0, 261.63, 349.23],
    },
  },
  lullaby: {
    beat: 0.6,
    pattern: [[0, 1], [2, 0.8], [1, 0.8], [3, 0.85], [2, 0.8], [1, 0.8], [0, 0.9], [2, 0.8]],
    chords: [
      [261.63, 329.63, 392.0, 523.25], // C
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
      [196.0, 246.94, 293.66, 392.0], // G
    ],
    lead: { gain: 0.06, dur: 1.6, partial: 0.16, type: 'sine' },
    pad: { gain: 0.05 },
    sfx: {
      pop: [190, 70],
      sparkle: [1568.0, 1396.9, 1760.0],
      burst: [1046.5, 1318.5, 1568.0, 2093.0, 1760.0, 1568.0],
      burstStep: 0.07,
      chime: [523.25, 659.25, 783.99, 1046.5],
      bloom: [130.81, 164.81, 196.0, 261.63],
    },
  },
  waltz: {
    beat: 0.38,
    // 3/4: oom (low, stronger) – pah – pah, twice per chord
    pattern: [[0, 1.3], [2, 0.72], [3, 0.72], [1, 0.95], [2, 0.72], [3, 0.72]],
    chords: [
      [196.0, 246.94, 293.66, 392.0, 493.88], // G
      [164.81, 196.0, 246.94, 329.63, 392.0], // Em
      [130.81, 164.81, 196.0, 261.63, 329.63], // C
      [146.83, 185.0, 220.0, 293.66, 369.99], // D
    ],
    lead: { gain: 0.062, dur: 0.95, partial: 0.3, type: 'triangle' },
    pad: { gain: 0.045 },
    sfx: {
      pop: [230, 95],
      sparkle: [2349.3, 3136.0, 2349.3],
      burst: [1568.0, 1760.0, 1975.5, 2349.3, 2637.0, 3136.0, 2349.3],
      burstStep: 0.038,
      chime: [783.99, 987.77, 1174.66, 1568.0],
      bloom: [196.0, 246.94, 293.66, 392.0],
    },
  },
  starlight: {
    beat: 0.33,
    pattern: [[0, 1], [2, 0.9], [3, 1], [4, 0.9], [3, 0.85], [2, 0.9], [1, 0.85], [3, 1]],
    chords: [
      [293.66, 369.99, 440.0, 587.33, 739.99], // D
      [246.94, 293.66, 369.99, 493.88, 587.33], // Bm
      [196.0, 246.94, 293.66, 392.0, 493.88], // G
      [220.0, 277.18, 329.63, 440.0, 554.37], // A
    ],
    lead: { gain: 0.05, dur: 1.3, partial: 0.55, type: 'sine' },
    pad: { gain: 0.03 },
    sfx: {
      pop: [260, 105],
      sparkle: [2349.3, 2637.0, 2959.96],
      burst: [1174.66, 1318.51, 1479.98, 1760.0, 1975.53, 2349.3, 2637.0, 2959.96],
      burstStep: 0.04,
      chime: [587.33, 739.99, 880.0, 1174.66],
      bloom: [146.83, 185.0, 220.0, 293.66],
    },
  },
  playful: {
    beat: 0.3,
    pattern: [[0, 1.05], [2, 0.9], [1, 0.8], [2, 0.9], [3, 1], [2, 0.9], [1, 0.8], [2, 0.9]],
    chords: [
      [261.63, 329.63, 392.0, 523.25], // C
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
      [196.0, 246.94, 293.66, 392.0], // G
    ],
    lead: { gain: 0.075, dur: 0.5, partial: 0.3, type: 'triangle' },
    pad: { gain: 0.02 },
    sfx: {
      pop: [330, 150],
      sparkle: [2093.0, 2637.0, 3136.0],
      burst: [1318.51, 1568.0, 2093.0, 1760.0, 2349.3, 2637.0, 3136.0, 2093.0],
      burstStep: 0.045,
      chime: [523.25, 783.99, 659.25, 1046.5],
      bloom: [130.81, 164.81, 196.0, 261.63],
    },
  },
};

const PREF_KEY = 'ff-sound';

let ctx: AudioContext | null = null;
let unlocked = false;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled = true;
let musicWanted = false;
let musicTimer: number | null = null;
let visBound = false;
let mood: SoundMood = 'musicbox';

/** Choose the sound world (music key/loop/timbre + matching tonal effects). */
export function setMood(next: SoundMood | string | undefined | null): void {
  const m: SoundMood = next && next in MOODS ? (next as SoundMood) : 'musicbox';
  if (m === mood) return;
  mood = m;
  // if the loop is already running, restart it in the new mood
  if (musicTimer !== null) {
    if (ctx) {
      const t = ctx.currentTime;
      if (musicBus) {
        musicBus.gain.cancelScheduledValues(t);
        musicBus.gain.linearRampToValueAtTime(0.0001, t + 0.25);
      }
    }
    window.setTimeout(() => {
      if (musicTimer !== null) {
        window.clearInterval(musicTimer);
        musicTimer = null;
        resumeMusic();
      }
    }, 280);
  }
}

export function currentMood(): SoundMood { return mood; }

// ---------------------------------------------------------------- studio audition

let previewTimer: number | null = null;
let previewWasEnabled = true;

export function isPreviewing(): boolean { return previewTimer !== null; }

/**
 * Audition a mood from the studio (must be called from a click): plays a short
 * sample of the opening sounds + the music loop for `seconds`, then fades out.
 * An explicit preview ignores the stored mute preference (restored afterwards).
 */
export function previewMood(next: SoundMood | string | undefined | null, seconds = 6): void {
  const c = ensure();
  if (!c) return;
  if (previewTimer !== null) {
    window.clearTimeout(previewTimer);
    previewTimer = null;
  } else {
    previewWasEnabled = enabled;
  }
  enabled = true;
  haltMusicEngine();
  setMood(next);
  // the opening, compressed: tap sparkle → ribbon → pop → twinkle cascade → bloom → chime
  play('sparkle', 0.02);
  play('untie', 0.07);
  play('rustle', 0.12);
  play('pop', 0.24);
  play('burst', 0.42);
  play('bloom', 1.05);
  play('chime', 1.32);
  startMusic();
  previewTimer = window.setTimeout(() => {
    previewTimer = null;
    stopMusic();
    enabled = previewWasEnabled;
  }, seconds * 1000);
}

/** Stop an audition early. */
export function stopPreview(): void {
  if (previewTimer !== null) {
    window.clearTimeout(previewTimer);
    previewTimer = null;
    stopMusic();
    enabled = previewWasEnabled;
  }
}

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
    // iOS Safari: ask for the "playback" audio session so the sounds & music
    // play even when the ring/silent switch is on (no-op elsewhere)
    try {
      const sess = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
      if (sess && !sess.type) sess.type = 'playback';
    } catch { /* older Safari */ }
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
  if (ctx.state !== 'running') {
    // must happen inside the tap/keypress gesture on iOS
    void ctx.resume();
    // iOS also wants something played during the gesture to unlock output
    try {
      if (!unlocked) {
        unlocked = true;
        const b = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = b;
        src.connect(ctx.destination);
        src.start(0);
      }
    } catch { /* ignore */ }
  }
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
  const m = MOODS[mood];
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
      // the lid leaving the box — pitch depends on the mood
      const [f0, f1] = m.sfx.pop;
      tone(c, t, f0, 0.16, 0.26, 'sine', f1);
      tone(c, t, f0 * 2, 0.06, 0.08, 'triangle', f1 * 2);
      noise(c, t, 0.05, 'lowpass', 1400, 500, 0.7, 0.1);
      break;
    }
    case 'whoosh': {
      noise(c, t, 0.42, 'bandpass', 500, 2600, 1.1, 0.1);
      break;
    }
    case 'sparkle': {
      // glassy ping for the tap sparkle
      m.sfx.sparkle.forEach((f, i) => {
        tone(c, t + i * 0.045, f, 0.55, 0.045, 'sine', undefined, sfxBus, 0.5);
      });
      break;
    }
    case 'burst': {
      // shimmering cascade of little bells
      m.sfx.burst.forEach((f, i) => {
        tone(c, t + i * m.sfx.burstStep, f, 0.55, 0.05, 'sine', undefined, sfxBus, 0.45);
      });
      noise(c, t, 0.35, 'highpass', 3200, 5200, 0.6, 0.03);
      break;
    }
    case 'chime': {
      // the message moment: arpeggio in the mood's key
      m.sfx.chime.forEach((f, i) => {
        tone(c, t + i * 0.11, f, 1.8, 0.12, 'sine', undefined, sfxBus, 0.35);
      });
      break;
    }
    case 'bloom': {
      // warm pad swell as the bouquet appears
      const durs = [1.3, 1.2, 1.1, 1.0];
      const gains = [0.09, 0.06, 0.045, 0.035];
      const offs = [0, 0.05, 0.1, 0.16];
      m.sfx.bloom.forEach((f, i) => {
        tone(c, t + offs[i], f, durs[i], gains[i], i === 0 ? 'triangle' : 'sine');
      });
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
  const m = MOODS[mood];
  const chord = m.chords[chordIdx % m.chords.length];
  m.pattern.forEach(([ni, mul], k) => {
    if (chord[ni] === undefined) return;
    tone(c, t + k * m.beat, chord[ni], m.lead.dur, m.lead.gain * mul, m.lead.type, undefined, musicBus, m.lead.partial);
  });
  // soft root pad under the arpeggio
  tone(c, t, chord[0] / 2, m.beat * m.pattern.length, m.pad.gain, 'triangle', undefined, musicBus);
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
      nextAt += MOODS[mood].beat * MOODS[mood].pattern.length;
    }
  };
  tick();
  musicTimer = window.setInterval(tick, 500);
}

/** Start (or keep) the looping background tune for the current mood. */
export function startMusic(): void {
  musicWanted = true;
  resumeMusic();
}

/** Stop the background music entirely (the sfx remain available). */
export function stopMusic(): void {
  musicWanted = false;
  haltMusicEngine();
}
