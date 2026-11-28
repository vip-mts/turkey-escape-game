// Gobble Dash — Thanksgiving Escape
// audio.js — every sound is synthesized with the Web Audio API, no audio
// files at all. A tiny synth: an oscillator plus a gain envelope per blip,
// and a two-note gobble for the turkey. Muted until the player first
// interacts, because browsers block audio before a gesture.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureCtx();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, vol, lowpass) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t);
}

// The turkey's gobble: two quick low honks, "gob-gobble".
export function playGobble() {
  blip(220, 0.09, 'sawtooth', 0.12, 160);
  setTimeout(() => blip(190, 0.12, 'sawtooth', 0.12, 130), 110);
}

export function playJump() {
  blip(320, 0.16, 'sine', 0.14, 640);
}

export function playDoubleJump() {
  blip(420, 0.14, 'sine', 0.12, 780);
}

export function playSlide() {
  noiseBurst(0.18, 0.1, 900);
}

export function playDash() {
  noiseBurst(0.22, 0.14, 2400);
  blip(500, 0.18, 'triangle', 0.08, 900);
}

export function playCorn() {
  blip(880, 0.08, 'triangle', 0.12);
  setTimeout(() => blip(1320, 0.1, 'triangle', 0.1), 70);
}

export function playFeather() {
  blip(660, 0.1, 'triangle', 0.12);
  setTimeout(() => blip(990, 0.1, 'triangle', 0.12), 90);
  setTimeout(() => blip(1320, 0.16, 'triangle', 0.12), 180);
}

export function playPie() {
  blip(523, 0.12, 'sine', 0.12);
  setTimeout(() => blip(659, 0.12, 'sine', 0.12), 110);
  setTimeout(() => blip(784, 0.2, 'sine', 0.12), 220);
}

export function playHit() {
  noiseBurst(0.25, 0.22, 500);
  blip(140, 0.3, 'sawtooth', 0.16, 70);
}

export function playAlarm() {
  blip(740, 0.12, 'square', 0.07, 740);
  setTimeout(() => blip(740, 0.12, 'square', 0.07, 740), 160);
}

export function playCaught() {
  blip(330, 0.25, 'sawtooth', 0.14, 220);
  setTimeout(() => blip(262, 0.25, 'sawtooth', 0.14, 175), 240);
  setTimeout(() => blip(196, 0.5, 'sawtooth', 0.16, 98), 480);
}

export function playEscaped() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => blip(n, 0.22, 'triangle', 0.13), i * 140));
  setTimeout(() => playGobble(), 600);
}

export function playClick() {
  blip(600, 0.06, 'sine', 0.08, 500);
}
