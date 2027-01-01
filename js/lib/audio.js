// All sounds are synthesised, so there is nothing to download and nothing to go missing offline.
import { settings } from './store.js';

let ac = null;
let master = null;

export function unlockAudio() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  if (!ac) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older Safari */ }
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}

function tone(freq, { at = 0, dur = 0.15, type = 'triangle', vol = 0.5, to = null } = {}) {
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

function noise({ at = 0, dur = 0.3, vol = 0.5, from = 2000, to = 200, kind = 'lowpass' } = {}) {
  const t = ac.currentTime + at;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = kind;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

const SOUNDS = {
  tap: () => tone(520, { dur: 0.05, vol: 0.14, type: 'sine' }),
  flip: () => noise({ dur: 0.12, vol: 0.18, from: 5000, to: 1200, kind: 'bandpass' }),
  tick: () => tone(1100, { dur: 0.035, vol: 0.28, type: 'square' }),
  tock: () => tone(820, { dur: 0.035, vol: 0.28, type: 'square' }),
  count: () => tone(440, { dur: 0.16, vol: 0.45 }),
  go: () => tone(880, { dur: 0.38, vol: 0.5 }),
  good: () => { tone(660, { dur: 0.11, vol: 0.5 }); tone(990, { at: 0.09, dur: 0.22, vol: 0.5 }); },
  skip: () => tone(330, { dur: 0.16, vol: 0.4, to: 240 }),
  bad: () => { tone(220, { dur: 0.3, vol: 0.5, type: 'sawtooth', to: 130 }); },
  buzz: () => { tone(140, { dur: 0.55, vol: 0.55, type: 'sawtooth' }); tone(147, { dur: 0.55, vol: 0.4, type: 'square' }); },
  timeup: () => { [0, 0.18, 0.36].forEach((at) => tone(760, { at, dur: 0.14, vol: 0.5, type: 'square' })); },
  reveal: () => { [392, 523, 659].forEach((f, i) => tone(f, { at: i * 0.1, dur: 0.28, vol: 0.42 })); },
  doom: () => { [330, 311, 233].forEach((f, i) => tone(f, { at: i * 0.17, dur: 0.36, vol: 0.45, type: 'sawtooth' })); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.12, dur: i === 3 ? 0.6 : 0.2, vol: 0.45 })); },
  boom: () => { noise({ dur: 1.3, vol: 1, from: 1400, to: 40 }); tone(95, { dur: 0.9, vol: 0.9, type: 'sine', to: 28 }); },
  chime: () => { tone(1320, { dur: 0.5, vol: 0.28, type: 'sine' }); tone(1760, { at: 0.06, dur: 0.6, vol: 0.2, type: 'sine' }); },
};

let muted = false;
export const mute = (on) => { muted = on; };

export function play(name) {
  if (!settings.sound || muted) return;
  try {
    unlockAudio();
    if (ac) SOUNDS[name]?.();
  } catch (err) {
    console.warn('sound failed', err);
  }
}

// ---- Voice ---------------------------------------------------------------------------------
const synth = globalThis.speechSynthesis;
let speaking = 0;

export const canSpeak = () => !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

// Resolves when the sentence has been spoken, or after a sensible pause if the voice is off or broken.
export function say(text, { rate = 0.95 } = {}) {
  const wait = Math.max(1400, text.length * 62);
  const id = ++speaking;
  if (!settings.voice || !canSpeak()) return new Promise((r) => setTimeout(r, wait));
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(guard); resolve(); } };
    const guard = setTimeout(finish, wait * 2 + 2500);
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.lang = 'en';
    const voices = synth.getVoices();
    const mine = navigator.language || 'en-US';
    u.voice = voices.find((v) => v.lang === mine && v.default) || voices.find((v) => v.lang === mine) || voices.find((v) => v.lang.startsWith('en')) || null;
    u.onend = finish;
    u.onerror = finish;
    if (id === speaking) synth.speak(u);
    else finish();
  });
}

export function hush() {
  speaking++;
  try { synth?.cancel(); } catch { /* nothing to stop */ }
}
