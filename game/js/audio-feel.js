// audio-feel.js — every sound in The Ninth Bell is synthesised with WebAudio:
// no audio files, no network. Clicks have weight (a low thock under the tick),
// the bell tolls with inharmonic partials, water hisses through the pipe.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.55;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

/** A click with weight: felt in the hand, not just heard. */
export function clickWeight() {
  tone(180, 0.09, 'sine', 0.25, 90);
  noiseBurst(0.04, 0.12, 2400);
}

export function takeChime() {
  tone(880, 0.18, 'triangle', 0.16);
  setTimeout(() => tone(1318, 0.24, 'triangle', 0.14), 70);
}

export function keypadBeep(digit) {
  tone(620 + digit * 45, 0.11, 'square', 0.05);
}

export function deniedBuzz() {
  tone(140, 0.28, 'sawtooth', 0.10, 110);
  tone(147, 0.28, 'sawtooth', 0.08, 116);
}

export function lockClunk() {
  tone(96, 0.22, 'sine', 0.4, 55);
  noiseBurst(0.09, 0.2, 700);
  setTimeout(() => tone(523, 0.3, 'triangle', 0.12), 90);
}

/** One toll of the ninth bell: fundamental plus two inharmonic partials. */
export function bellToll() {
  if (!ensureAudio()) return;
  const base = 392;
  tone(base, 1.6, 'sine', 0.30);
  tone(base * 2.74, 0.9, 'sine', 0.10);
  tone(base * 5.43, 0.45, 'sine', 0.045);
  noiseBurst(0.05, 0.06, 3800);
}

export function dialRatchet(clicks) {
  tone(240 + clicks * 30, 0.07, 'square', 0.06, 160);
  noiseBurst(0.05, 0.14, 1500);
}

export function waterHiss() {
  noiseBurst(0.9, 0.16, 900);
  tone(220, 0.8, 'sine', 0.05, 110);
}

export function symbolChime(step) {
  tone([659, 784, 1046][step] || 880, 0.5, 'triangle', 0.16);
}

export function escapeChord() {
  [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 1.4, 'triangle', 0.16), i * 140));
  setTimeout(bellToll, 620);
}
