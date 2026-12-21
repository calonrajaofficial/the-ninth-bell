// room-scene.js — the one room, in a single frame: a clockmaker's vault
// flooding by inches. Everything the escape needs is visible at once — the
// great clock whose hands are the clue, the keypad safe, the flood-pipe
// dial, the iron door with its three padlocks and symbol levers, and the
// red bell that counts. Unease comes from the palette: deep teal, old
// brass, and one red bell that should not be ringing by itself.

import { drawSafe, drawKeypadPanel } from './keypad-lock.js';
import { drawDialLock } from './dial-lock.js';
import { drawInventory } from './inventory.js';
import { drawHintButton } from './hint-system.js';
import { advanceChain, has } from './puzzle-chain.js';

export const CLOCK = { x: 640, y: 222, r: 104 };
export const BELL = { x: 858, y: 132 };
export const DOOR = { x: 1012, y: 138, w: 238, h: 506 };
export const RUG = { x: 478, y: 550, w: 330, h: 52 };
export const ENGRAVING = { x: 1028, y: 162, w: 206, h: 74 };
export const LENS_DROP = { x: 548, y: 612 };
export const LEVERS = [
  { symbol: 'bell', label: 'BELL', x: 922, y: 252, w: 72, h: 96 },
  { symbol: 'wave', label: 'WAVE', x: 922, y: 368, w: 72, h: 96 },
  { symbol: 'key', label: 'KEY', x: 922, y: 484, w: 72, h: 96 },
];

function wallAndFloor(c, t) {
  const wall = c.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#14333a');
  wall.addColorStop(0.6, '#0e272e');
  wall.addColorStop(1, '#0a1e24');
  c.fillStyle = wall;
  c.fillRect(0, 0, 1280, 646);
  // Brick courses, barely there — damp, not decoration.
  c.strokeStyle = 'rgba(140,190,195,0.07)';
  c.lineWidth = 2;
  for (let y = 44; y < 545; y += 44) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke();
    for (let x = (y / 44 % 2) * 60; x < 1280; x += 120) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 44); c.stroke();
    }
  }
  // Floor planks.
  const floor = c.createLinearGradient(0, 545, 0, 646);
  floor.addColorStop(0, '#4a3620');
  floor.addColorStop(1, '#2c1f12');
  c.fillStyle = floor;
  c.fillRect(0, 545, 1280, 101);
  c.strokeStyle = 'rgba(0,0,0,0.45)';
  for (let x = 0; x <= 1280; x += 128) {
    c.beginPath(); c.moveTo(x, 545); c.lineTo(x - 30, 646); c.stroke();
  }
  c.fillStyle = '#c9973f';
  c.fillRect(0, 543, 1280, 3);
  // Dust motes drifting in the moon shaft.
  c.fillStyle = 'rgba(220,240,235,0.35)';
  for (let i = 0; i < 26; i++) {
    const px = (i * 173 + t / 90) % 1280;
    const py = 90 + ((i * 97 + t / 140) % 430);
    c.beginPath(); c.arc(px, py, 1.6, 0, Math.PI * 2); c.fill();
  }
}

function windowMoon(c, t) {
  const x = 84, y = 66, w = 196, h = 226;
  c.save();
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + 70);
  c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  c.lineTo(x + w, y + h);
  c.closePath();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#274b5e');
  sky.addColorStop(1, '#10262f');
  c.fillStyle = sky;
  c.fill();
  c.clip();
  c.fillStyle = '#f2ecd8';
  c.beginPath(); c.arc(x + 138, y + 62, 30, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(39,75,94,0.85)';
  c.beginPath(); c.arc(x + 122, y + 52, 26, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(190,225,235,0.5)';
  c.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const rx = x + ((i * 53 + t / 6) % w);
    const ry = y + ((i * 71 + t / 3.2) % h);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 5, ry + 17); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#8a6a2f';
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + 70);
  c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  c.lineTo(x + w, y + h);
  c.stroke();
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x, y + 150); c.lineTo(x + w, y + 150); c.stroke();
  // Moon shaft across the room.
  const shaft = c.createLinearGradient(x, y, 700, 560);
  shaft.addColorStop(0, 'rgba(210,235,230,0.14)');
  shaft.addColorStop(1, 'rgba(210,235,230,0)');
  c.fillStyle = shaft;
  c.beginPath();
  c.moveTo(x + 20, y + h); c.lineTo(x + w, y + 90); c.lineTo(760, 560); c.lineTo(420, 560);
  c.closePath(); c.fill();
}

function titlePlate(c, S, now) {
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#f3e7c8';
  c.font = '700 44px Georgia, serif';
  c.fillText('THE NINTH BELL', 640, 42);
  c.fillStyle = '#9fc3c7';
  c.font = 'italic 19px Georgia, serif';
  c.fillText("the clockmaker's flooded vault — one room, three locks", 640, 76);
  // Objective line: the chain, always legible.
  c.fillStyle = 'rgba(8,22,26,0.75)';
  c.beginPath(); c.roundRect(368, 92, 448, 34, 8); c.fill();
  c.strokeStyle = 'rgba(201,151,63,0.55)';
  c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#ffd97a';
  c.font = '700 19px Georgia, serif';
  c.fillText(`Next: ${advanceChain(S)}`, 592, 110);
  // Timer and lock count, top left.
  const secs = Math.max(0, Math.floor((now - S.startedAt) / 1000));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const locks = (S.safeOpen ? 1 : 0) + (S.drained ? 1 : 0) + (S.doorOpen ? 1 : 0);
  c.fillStyle = 'rgba(8,22,26,0.82)';
  c.beginPath(); c.roundRect(14, 18, 232, 46, 10); c.fill();
  c.strokeStyle = 'rgba(201,151,63,0.5)';
  c.stroke();
  c.fillStyle = '#e8d9ae';
  c.font = '700 20px "Courier New", monospace';
  c.fillText(`${mm}:${ss} · locks ${locks}/3`, 130, 42);
  c.textAlign = 'left';
}

export function drawClock(c, S, t) {
  const { x, y, r } = CLOCK;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.55)';
  c.shadowBlur = 26;
  const face = c.createRadialGradient(x - 30, y - 34, 20, x, y, r);
  face.addColorStop(0, '#f6ecd2');
  face.addColorStop(0.8, '#e3d3a8');
  face.addColorStop(1, '#c9b183');
  c.fillStyle = face;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = '#8a6a2f';
  c.lineWidth = 12;
  c.beginPath(); c.arc(x, y, r - 4, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#5d4718';
  c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, r - 16, 0, Math.PI * 2); c.stroke();

  c.fillStyle = '#2c2413';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 30px Georgia, serif';
  const numerals = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const hot = S.clockWound && (n === '9' || n === '4');
    if (hot) {
      c.fillStyle = 'rgba(184,44,44,0.9)';
      c.beginPath(); c.arc(x + Math.cos(a) * (r - 34), y + Math.sin(a) * (r - 34), 21, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff4e0';
    } else c.fillStyle = '#2c2413';
    c.fillText(n, x + Math.cos(a) * (r - 34), y + Math.sin(a) * (r - 34));
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const inner = i % 5 === 0 ? r - 22 : r - 18;
    c.strokeStyle = '#6b5636';
    c.lineWidth = i % 5 === 0 ? 3 : 1.4;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    c.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14));
    c.stroke();
  }
  // Hands: stopped at 12:00, or resting at the clue, 9:41.
  const hourA = ((S.clockHands.hour % 12) + S.clockHands.minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = S.clockHands.minute / 60 * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#1d1608';
  c.lineCap = 'round';
  c.lineWidth = 11;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(hourA) * 56, y + Math.sin(hourA) * 56); c.stroke();
  c.lineWidth = 7;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(minA) * 82, y + Math.sin(minA) * 82); c.stroke();
  if (S.clockWound) {
    const secA = (t / 1000 % 60) / 60 * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = '#b82c2c';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(secA) * 88, y + Math.sin(secA) * 88); c.stroke();
  }
  c.fillStyle = '#8a6a2f';
  c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.fill();
  // Winding hole, empty or keyed.
  c.fillStyle = '#0a1a1f';
  c.beginPath(); c.arc(x, y + 44, 9, 0, Math.PI * 2); c.fill();
  if (has(S, 'windingKey') && !S.clockWound) {
    c.strokeStyle = '#e8b64c';
    c.lineWidth = 4;
    c.beginPath(); c.arc(x, y + 44, 14, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  // Caption plate under the clock.
  c.fillStyle = 'rgba(8,22,26,0.88)';
  c.beginPath(); c.roundRect(x - 128, y + r + 12, 256, 46, 9); c.fill();
  c.strokeStyle = 'rgba(201,151,63,0.7)';
  c.lineWidth = 2; c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#e8d9ae';
  c.font = '700 20px Georgia, serif';
  c.fillText(S.clockWound ? 'GREAT CLOCK — 9:41' : 'GREAT CLOCK — STOPPED', x, y + r + 36);
  c.textAlign = 'left';
}

export function drawBell(c, S, t) {
  const { x, y } = BELL;
  const swing = S.clockWound ? Math.sin(t / 620) * 0.10 : Math.sin(t / 2400) * 0.02;
  c.strokeStyle = '#6b5636';
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - 42); c.stroke();
  c.save();
  c.translate(x, y - 42);
  c.rotate(swing);
  const grad = c.createLinearGradient(-44, 0, 44, 0);
  grad.addColorStop(0, '#7e1d1d');
  grad.addColorStop(0.45, '#c23b2e');
  grad.addColorStop(1, '#6e1818');
  c.fillStyle = grad;
  c.strokeStyle = '#e8b64c';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-16, 0);
  c.quadraticCurveTo(-40, 26, -46, 66);
  c.lineTo(46, 66);
  c.quadraticCurveTo(40, 26, 16, 0);
  c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#e8b64c';
  c.fillRect(-50, 62, 100, 10);
  c.beginPath(); c.arc(0, 84, 11, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f3e7c8';
  c.font = '700 30px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('9', 0, 38);
  c.restore();
  c.textAlign = 'center';
  c.fillStyle = '#e8d9ae';
  c.font = '700 19px Georgia, serif';
  c.fillText(S.clockWound ? 'BELL TOLLED ×9' : 'THE NINTH BELL', x, y + 78);
  if (S.clockWound) {
    for (let i = 0; i < 9; i++) {
      c.fillStyle = '#ffd97a';
      c.beginPath(); c.arc(x - 64 + i * 16, y + 102, 5, 0, Math.PI * 2); c.fill();
    }
  }
  c.textAlign = 'left';
}

function drawPadlock(c, x, y, open, label) {
  c.save();
  c.translate(x, y);
  c.strokeStyle = open ? '#8fd8a8' : '#c7d0d4';
  c.lineWidth = 7;
  c.beginPath();
  if (open) c.arc(6, -16, 15, Math.PI * 0.95, Math.PI * 2.05);
  else c.arc(0, -14, 15, Math.PI, Math.PI * 2);
  c.stroke();
  const grad = c.createLinearGradient(-24, -8, 24, 34);
  grad.addColorStop(0, open ? '#3f7a55' : '#8a6a2f');
  grad.addColorStop(1, open ? '#26503a' : '#5d4718');
  c.fillStyle = grad;
  c.strokeStyle = '#e8b64c';
  c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(-25, -10, 50, 44, 8); c.fill(); c.stroke();
  c.fillStyle = '#0a1a1f';
  c.beginPath(); c.arc(0, 8, 7, 0, Math.PI * 2); c.fill();
  c.fillRect(-3, 8, 6, 13);
  c.fillStyle = '#e8d9ae';
  c.font = '700 15px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(label, 0, 50);
  c.restore();
  c.textAlign = 'left';
}

function symbolIcon(c, symbol, x, y, scale, colour) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.strokeStyle = colour;
  c.fillStyle = colour;
  c.lineWidth = 4;
  if (symbol === 'bell') {
    c.beginPath();
    c.moveTo(-7, -16);
    c.quadraticCurveTo(-19, -2, -22, 14);
    c.lineTo(22, 14);
    c.quadraticCurveTo(19, -2, 7, -16);
    c.closePath(); c.fill();
    c.beginPath(); c.arc(0, 22, 6, 0, Math.PI * 2); c.fill();
  } else if (symbol === 'wave') {
    c.lineWidth = 5;
    for (const dy of [-9, 7]) {
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = -26 + i * 2.2;
        const py = dy + Math.sin(i / 3.4) * 6;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
  } else {
    c.lineWidth = 5;
    c.beginPath(); c.arc(-12, 0, 11, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(28, 0); c.stroke();
    c.beginPath(); c.moveTo(18, 0); c.lineTo(18, 11); c.stroke();
    c.beginPath(); c.moveTo(28, 0); c.lineTo(28, 14); c.stroke();
  }
  c.restore();
}

export function drawDoor(c, S, t) {
  const { x, y, w, h } = DOOR;
  // Light beyond the door once it opens.
  if (S.doorOpen) {
    const glow = c.createRadialGradient(x + w / 2, y + h / 2, 30, x + w / 2, y + h / 2, 420);
    glow.addColorStop(0, 'rgba(255,232,170,0.85)');
    glow.addColorStop(1, 'rgba(255,232,170,0)');
    c.fillStyle = glow;
    c.fillRect(x - 260, y - 60, w + 320, h + 120);
  }
  const grad = c.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, S.doorOpen ? '#6e5a33' : '#2e4a51');
  grad.addColorStop(0.5, S.doorOpen ? '#a8874a' : '#1d353d');
  grad.addColorStop(1, S.doorOpen ? '#54431f' : '#12262c');
  c.fillStyle = grad;
  c.strokeStyle = '#c9973f';
  c.lineWidth = 4;
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(201,151,63,0.4)';
  c.lineWidth = 2;
  c.beginPath(); c.roundRect(x + 16, y + 16, w - 32, h - 32, 9); c.stroke();
  for (let i = 0; i < 6; i++) {
    c.fillStyle = '#9fb4b8';
    c.beginPath(); c.arc(x + 24, y + 40 + i * 86, 6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + w - 24, y + 40 + i * 86, 6, 0, Math.PI * 2); c.fill();
  }
  if (S.doorOpen) {
    c.fillStyle = '#fff3cf';
    c.beginPath(); c.roundRect(x + 44, y + 96, w - 88, h - 150, 8); c.fill();
    c.fillStyle = '#7a5c1e';
    c.font = '700 30px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('DAYLIGHT', x + w / 2 + 22, y + 300);
    c.font = 'italic 20px Georgia, serif';
    c.fillText('the flood lets go', x + w / 2 + 22, y + 336);
    c.textAlign = 'left';
  }
  // Engraving plate: three symbols, order scratched away until lensed.
  const e = ENGRAVING;
  c.fillStyle = 'rgba(8,22,26,0.9)';
  c.strokeStyle = S.engravingRead ? '#ffd97a' : 'rgba(201,151,63,0.65)';
  c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(e.x, e.y, e.w, e.h, 9); c.fill(); c.stroke();
  const order = S.engravingRead || S.doorOpen ? ['bell', 'wave', 'key'] : ['key', 'bell', 'wave'];
  order.forEach((sym, i) => {
    symbolIcon(c, sym, e.x + 38 + i * 66, e.y + 30, 0.85, S.engravingRead ? '#ffd97a' : '#7fa3a8');
    if (i < 2) {
      c.fillStyle = S.engravingRead ? '#ffd97a' : '#54696e';
      c.font = '700 24px Georgia, serif';
      c.textAlign = 'center';
      c.fillText(S.engravingRead ? '→' : '?', e.x + 71 + i * 66, e.y + 32);
    }
  });
  c.fillStyle = '#e8d9ae';
  c.font = '700 16px Georgia, serif';
  c.textAlign = 'center';
  c.fillText(S.engravingRead ? 'BELL → WAVE → KEY' : 'ORDER WORN AWAY', e.x + e.w / 2, e.y + 62);
  c.textAlign = 'left';
  // Three padlocks down the door's left edge, opening as the chain advances.
  drawPadlock(c, x + 8, y + 142, S.safeOpen, 'SAFE');
  drawPadlock(c, x + 8, y + 274, S.drained, 'DIAL');
  drawPadlock(c, x + 8, y + 406, S.doorOpen, 'DOOR');
  // Symbol levers beside the door.
  for (const lever of LEVERS) {
    const lit = S.symbolProgress.includes(lever.symbol) || S.doorOpen;
    c.fillStyle = lit ? '#3a2c10' : 'rgba(8,22,26,0.88)';
    c.strokeStyle = lit ? '#ffd97a' : 'rgba(201,151,63,0.6)';
    c.lineWidth = lit ? 3.5 : 2;
    c.beginPath(); c.roundRect(lever.x, lever.y, lever.w, lever.h, 10); c.fill(); c.stroke();
    symbolIcon(c, lever.symbol, lever.x + lever.w / 2, lever.y + 36, 1.05, lit ? '#ffd97a' : '#a8c4c7');
    c.fillStyle = lit ? '#ffd97a' : '#e8d9ae';
    c.font = '700 18px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(lever.label, lever.x + lever.w / 2, lever.y + 76);
    c.textAlign = 'left';
  }
}

function drawRugAndLens(c, S, t) {
  const r = RUG;
  if (S.rugLifted) {
    c.save();
    c.translate(r.x + r.w, r.y + r.h);
    c.rotate(-0.32);
    c.fillStyle = '#5e2430';
    c.fillRect(-r.w * 0.45, -r.h, r.w * 0.45, r.h);
    c.strokeStyle = '#c9973f';
    c.lineWidth = 3;
    c.strokeRect(-r.w * 0.45 + 7, -r.h + 7, r.w * 0.45 - 14, r.h - 14);
    c.restore();
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(r.x + 120, r.y + 30, 110, 17, 0, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = '#5e2430';
    c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 8); c.fill();
    c.strokeStyle = '#c9973f';
    c.lineWidth = 3;
    c.beginPath(); c.roundRect(r.x + 9, r.y + 8, r.w - 18, r.h - 16, 6); c.stroke();
    c.fillStyle = '#e8d9ae';
    c.font = 'italic 18px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('a heavy rug, oddly dry', r.x + r.w / 2, r.y + r.h / 2);
    c.textAlign = 'left';
    // A brass glint peeking from the rug's corner.
    const glint = 0.5 + Math.sin(t / 380) * 0.5;
    c.fillStyle = `rgba(255,217,122,${0.35 + glint * 0.6})`;
    c.beginPath(); c.arc(r.x + 26, r.y + r.h - 8, 5 + glint * 3, 0, Math.PI * 2); c.fill();
  }
  if (S.lensDropped && !has(S, 'lens')) {
    const glint = 0.5 + Math.sin(t / 300) * 0.5;
    c.strokeStyle = '#e8b64c';
    c.lineWidth = 4;
    c.beginPath(); c.arc(LENS_DROP.x, LENS_DROP.y, 17, 0, Math.PI * 2); c.stroke();
    c.fillStyle = `rgba(170,230,240,${0.3 + glint * 0.4})`;
    c.beginPath(); c.arc(LENS_DROP.x, LENS_DROP.y, 15, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffd97a';
    c.font = '700 18px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('cracked lens', LENS_DROP.x, LENS_DROP.y - 30);
    c.textAlign = 'left';
  }
}

export function drawFloodWater(c, S, t) {
  const level = S.drained ? 626 : 588 + S.dialClicks * 2.6 + Math.sin(t / 900) * 3;
  const grad = c.createLinearGradient(0, level, 0, 646);
  grad.addColorStop(0, 'rgba(64,160,175,0.55)');
  grad.addColorStop(1, 'rgba(16,70,84,0.78)');
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(0, level);
  for (let x = 0; x <= 1280; x += 32) {
    c.lineTo(x, level + Math.sin(x / 90 + t / 480) * 3.2);
  }
  c.lineTo(1280, 646);
  c.lineTo(0, 646);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(190,240,245,0.75)';
  c.lineWidth = 2.5;
  c.beginPath();
  for (let x = 0; x <= 1280; x += 32) {
    const y = level + Math.sin(x / 90 + t / 480) * 3.2;
    if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();
  // Reflected glints of clock, bell and door in the flood.
  c.fillStyle = 'rgba(255,217,122,0.20)';
  for (let i = 0; i < 14; i++) {
    const gx = 120 + i * 82 + Math.sin(t / 700 + i) * 9;
    c.fillRect(gx, level + 12 + (i % 3) * 11, 34, 3);
  }
  if (!S.drained) {
    c.fillStyle = 'rgba(220,245,248,0.9)';
    c.font = 'italic 17px Georgia, serif';
    c.textAlign = 'left';
    c.fillText('the water is rising…', 24, level - 14);
  }
}

function messageBar(c, S) {
  c.fillStyle = 'rgba(6,18,22,0.88)';
  c.beginPath(); c.roundRect(150, 602, 980, 40, 10); c.fill();
  c.strokeStyle = 'rgba(201,151,63,0.55)';
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = '#f3e7c8';
  c.font = '20px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let text = S.message;
  while (c.measureText(text).width > 950 && text.length > 10) text = text.slice(0, -2);
  if (text !== S.message) text = `${text.trimEnd()}…`;
  c.fillText(text, 640, 623);
  c.textAlign = 'left';
}

export function drawNoteOverlay(c, S) {
  if (!S.noteOpen) return;
  const x = 716, y = 252, w = 360, h = 300;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 30;
  c.fillStyle = '#e9dcc0';
  c.beginPath(); c.roundRect(x, y, w, h, 6); c.fill();
  c.shadowBlur = 0;
  c.fillStyle = 'rgba(120,84,30,0.35)';
  c.beginPath(); c.ellipse(x + w - 66, y + h - 52, 58, 34, 0.5, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3a2c14';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 24px Georgia, serif';
  c.fillText('OIL-STAINED NOTE', x + w / 2, y + 42);
  c.font = 'italic 23px Georgia, serif';
  const lines = [
    '“The dial drinks',
    'what the bell counts.',
    'No more, no fewer —',
    'or the valve forgets.”',
    '',
    '— the clockmaker,',
    '   who left by the door',
  ];
  lines.forEach((line, i) => c.fillText(line, x + w / 2, y + 88 + i * 27));
  c.fillStyle = '#6b5636';
  c.font = '16px Georgia, serif';
  c.fillText('click anywhere to put it away', x + w / 2, y + h - 24);
  c.restore();
  c.textAlign = 'left';
}

export function drawWinOverlay(c, S, now) {
  if (!S.won) return;
  const secs = Math.max(0, Math.floor((now - S.startedAt) / 1000));
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  c.fillStyle = 'rgba(6,18,22,0.72)';
  c.beginPath(); c.roundRect(286, 196, 708, 252, 18); c.fill();
  c.strokeStyle = '#ffd97a';
  c.lineWidth = 3;
  c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#ffd97a';
  c.font = '700 46px Georgia, serif';
  c.fillText('ESCAPED AT THE NINTH BELL', 640, 262);
  c.fillStyle = '#f3e7c8';
  c.font = '22px Georgia, serif';
  c.fillText(`Out in ${mm}:${ss} · hints used ${S.hintsUsed} · all 3 locks opened by understanding`, 640, 318);
  c.font = 'italic 20px Georgia, serif';
  c.fillStyle = '#9fc3c7';
  c.fillText('The clock keeps 9:41. The bell keeps its count. The water keeps the vault.', 640, 356);
  c.fillStyle = '#e8d9ae';
  c.font = '700 21px Georgia, serif';
  c.fillText('Press R or click to play again', 640, 404);
  c.textAlign = 'left';
}

export function renderRoom(c, S, now) {
  const t = now;
  wallAndFloor(c, t);
  windowMoon(c, t);
  drawDoor(c, S, t);
  drawSafe(c, S, t);
  drawDialLock(c, S, t);
  drawClock(c, S, t);
  drawBell(c, S, t);
  drawRugAndLens(c, S, t);
  drawFloodWater(c, S, t);
  titlePlate(c, S, now);
  messageBar(c, S);
  drawInventory(c, S, t);
  drawHintButton(c, S, now, t);
  drawKeypadPanel(c, S, t);
  drawNoteOverlay(c, S);
  drawWinOverlay(c, S, now);
}
