// main.js — boots The Ninth Bell: one canvas, one room, mouse and keyboard.
// Clicks are routed to the puzzle chain; every answer from the chain is
// played back as sound and motion, so taking, winding, dialling and pressing
// all answer the hand immediately.

import { createState, liftRug, windClock, openKeypad, pressKeypadDigit, turnDial, takeLens, readEngraving, pressSymbol, has } from './puzzle-chain.js';
import { renderRoom, CLOCK, DOOR, RUG, ENGRAVING, LENS_DROP, LEVERS } from './room-scene.js';
import { SAFE, KEYPAD_PANEL, keypadHit } from './keypad-lock.js';
import { DIAL } from './dial-lock.js';
import { inventoryHit } from './inventory.js';
import { nextHint, HINT_BUTTON } from './hint-system.js';
import * as sfx from './audio-feel.js';

const W = 1280;
const H = 720;
const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const status = document.getElementById('status');

let S = createState(performance.now());
let view = { scale: 1, ox: 0, oy: 0 };
const sparks = [];

function resize() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * devicePixelRatio;
  const py = (ev.clientY - rect.top) * devicePixelRatio;
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function burst(x, y, colour) {
  for (let i = 0; i < 16; i++) {
    sparks.push({
      x, y,
      vx: (Math.random() - 0.5) * 190,
      vy: -Math.random() * 170 - 30,
      born: performance.now(),
      colour,
    });
  }
}

function play(result, x, y) {
  const sounds = {
    click: () => sfx.clickWeight(),
    take: () => { sfx.takeChime(); burst(x, y, '#ffd97a'); },
    denied: () => sfx.deniedBuzz(),
    beep: () => sfx.keypadBeep(Number(S.keypadEntry.slice(-1)) || 0),
    lock: () => { sfx.lockClunk(); burst(x, y, '#8fd8a8'); },
    bell: () => { for (let i = 0; i < 9; i++) setTimeout(sfx.bellToll, i * 430); burst(CLOCK.x, CLOCK.y, '#ffd97a'); },
    ratchet: () => sfx.dialRatchet(S.dialClicks),
    hiss: () => { sfx.waterHiss(); burst(DIAL.x, DIAL.y, '#9fe8f2'); },
    symbol: () => sfx.symbolChime(S.symbolProgress.length - 1),
    escape: () => { sfx.escapeChord(); burst(DOOR.x + DOOR.w / 2, 380, '#fff3cf'); },
  };
  (sounds[result] || sounds.click)();
  status.textContent = S.message;
}

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

/** The public input surface: mouse, keyboard and the playtest bot all land here. */
export function handleClick(x, y, now = performance.now()) {
  sfx.ensureAudio();
  if (S.won) { S = createState(now); play('click', x, y); return 'restart'; }
  if (S.noteOpen) { S.noteOpen = false; play('click', x, y); return 'note-close'; }
  if (inRect(x, y, HINT_BUTTON)) {
    S.message = `Hint: ${nextHint(S, now)}`;
    S.messageAt = now;
    play('take', x, y);
    return 'hint';
  }
  if (S.keypadOpen) {
    const digit = keypadHit(x, y);
    if (digit === 'C') { S.keypadEntry = ''; play('click', x, y); return 'keypad-clear'; }
    if (digit && digit !== '✓') { const r = pressKeypadDigit(S, now, digit); play(r, x, y); return r; }
    if (!inRect(x, y, KEYPAD_PANEL)) { S.keypadOpen = false; play('click', x, y); return 'keypad-close'; }
    play('click', x, y);
    return 'click';
  }
  const item = inventoryHit(S, x, y);
  if (item) {
    S.selected = item;
    if (item === 'note') S.noteOpen = true;
    S.message = item === 'note'
      ? 'The oil-stained note, in the clockmaker’s hand.'
      : `${item === 'windingKey' ? 'Brass winding key' : item === 'crank' ? 'Iron crank' : 'Cracked lens'} selected. Click where it belongs.`;
    play('click', x, y);
    return 'select';
  }
  let result = 'click';
  if (inRect(x, y, RUG)) result = liftRug(S, now);
  else if (inCircle(x, y, CLOCK.x, CLOCK.y, CLOCK.r + 8)) result = windClock(S, now);
  else if (inRect(x, y, SAFE)) result = openKeypad(S, now);
  else if (inCircle(x, y, DIAL.x, DIAL.y, DIAL.r + 34)) result = turnDial(S, now);
  else if (S.lensDropped && !has(S, 'lens') && inCircle(x, y, LENS_DROP.x, LENS_DROP.y, 44)) result = takeLens(S, now);
  else if (inRect(x, y, ENGRAVING)) result = readEngraving(S, now);
  else {
    const lever = LEVERS.find((l) => inRect(x, y, l));
    if (lever) result = pressSymbol(S, now, lever.symbol);
    else if (inRect(x, y, DOOR)) result = readEngraving(S, now);
    else {
      S.message = 'Damp stone and old brass. The room’s answers are its clock, safe, dial and door.';
      S.messageAt = now;
    }
  }
  play(result, x, y);
  return result;
}

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = toGame(ev);
  handleClick(x, y);
});

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = toGame(ev);
  S.hover = null;
  if (S.keypadOpen) {
    const digit = keypadHit(x, y);
    if (digit) S.hover = `keypad:${digit}`;
  }
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  if (ev.key === 'h' || ev.key === 'H') handleClick(HINT_BUTTON.x + 10, HINT_BUTTON.y + 10, now);
  else if (ev.key === 'r' || ev.key === 'R') { S = createState(now); status.textContent = S.message; }
  else if (ev.key === 'Escape') { S.keypadOpen = false; S.noteOpen = false; }
  else if (S.keypadOpen && /^[0-9]$/.test(ev.key)) play(pressKeypadDigit(S, now, ev.key), 520, 330);
});

// ---- Screenshot presets: real renders of this same code, mid-story. ----
function applyShot(name) {
  const now = performance.now();
  const base = () => {
    S = createState(now - 134000);
    S.lastProgressAt = now;
    S.rugLifted = true;
    S.items = ['windingKey'];
    S.selected = 'windingKey';
    S.clockWound = true;
    S.clockHands = { hour: 9, minute: 41 };
    S.bellTollsShown = 9;
    S.stage = 2;
  };
  if (name === 'cover') {
    base();
    S.items = ['windingKey', 'crank', 'note'];
    S.selected = 'crank';
    S.safeOpen = true;
    S.crankOn = true;
    S.dialClicks = 4;
    S.stage = 3;
    S.message = 'The bell tolled nine. The safe opened on 9-4-1. Now the dial must drink what the bell counted.';
  } else if (name === 'keypad') {
    base();
    S.keypadOpen = true;
    S.keypadEntry = '94';
    S.message = 'The clock stopped at 9:41 — three digits, hidden in plain sight.';
  } else if (name === 'dial') {
    base();
    S.items = ['windingKey', 'crank', 'note'];
    S.selected = 'note';
    S.safeOpen = true;
    S.crankOn = true;
    S.dialClicks = 7;
    S.stage = 3;
    S.noteOpen = true;
    S.message = 'Seven clicks. The note says the dial drinks what the bell counts — nine.';
  } else if (name === 'escape') {
    base();
    S.items = ['windingKey', 'crank', 'note', 'lens'];
    S.selected = 'lens';
    S.safeOpen = true;
    S.crankOn = true;
    S.dialClicks = 9;
    S.drained = true;
    S.lensDropped = true;
    S.engravingRead = true;
    S.symbolProgress = ['bell', 'wave', 'key'];
    S.doorOpen = true;
    S.won = true;
    S.stage = 5;
    S.hintsUsed = 1;
    S.startedAt = now - 277000;
    S.message = 'Bell. Wave. Key. The iron door swings open.';
  }
}

// ---- Playtest bot: solves through public clicks only, or flails randomly. ----
function runBot(mode) {
  const now = performance.now();
  S = createState(now);
  const clicks = [];
  if (mode === 'solve') {
    clicks.push([640, 576]); // rug -> winding key
    clicks.push([CLOCK.x, CLOCK.y]); // wind clock -> 9:41, bell x9
    clicks.push([SAFE.x + 120, SAFE.y + 120]); // open keypad
    // keypad digits 9, 4, 1 (panel button centres)
    clicks.push([556, 452], [384, 380], [384, 308]);
    for (let i = 0; i < 10; i++) clicks.push([DIAL.x, DIAL.y]); // seat crank + 9 clicks
    clicks.push([LENS_DROP.x, LENS_DROP.y]); // take lens
    clicks.push([ENGRAVING.x + 100, ENGRAVING.y + 36]); // read order
    clicks.push([958, 300], [958, 416], [958, 532]); // bell, wave, key
  } else {
    let seed = 1234567;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let i = 0; i < 240; i++) clicks.push([rand() * W, rand() * 640]);
  }
  const results = clicks.map(([x, y], i) => handleClick(x, y, now + i * 120));
  const verdict = `BOT ${mode}: won=${S.won} stage=${S.stage} items=${S.items.join(',')} clicks=${clicks.length} results=${results.join('/')}`;
  status.textContent = verdict;
  document.title = verdict;
  window.__botVerdict = verdict;
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) applyShot(params.get('shot'));
if (params.get('bot')) runBot(params.get('bot'));

function frame(now) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#07181c';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  renderRoom(c, S, now);
  // Take/lock sparkles.
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    const age = (now - p.born) / 1000;
    if (age > 0.8) { sparks.splice(i, 1); continue; }
    c.fillStyle = p.colour;
    c.globalAlpha = 1 - age / 0.8;
    c.beginPath();
    c.arc(p.x + p.vx * age, p.y + p.vy * age + 260 * age * age, 3.4, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
status.textContent = S.message;
