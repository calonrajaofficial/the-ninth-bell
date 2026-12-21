// inventory.js — the found-things bar along the bottom of the room. Every
// find is drawn as an object and named in words, because an escape room
// inventory you cannot read is just decoration. Clicking a find selects it
// (it lifts, lit); clicking the note opens it to read.

import { ITEMS } from './puzzle-chain.js';

export const BAR = { x: 0, y: 646, w: 1280, h: 74 };
const SLOT = { w: 252, h: 60, gap: 14, y: 653 };

export function slotRect(index) {
  return { x: 118 + index * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

export function inventoryHit(S, x, y) {
  for (let i = 0; i < S.items.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return S.items[i];
  }
  return null;
}

export function takeItem(S, item) {
  if (!S.items.includes(item)) S.items.push(item);
  S.selected = item;
}

export function useItemOn(S, item, target) {
  const pairs = {
    'windingKey:clock': true,
    'crank:dial': true,
    'lens:engraving': true,
  };
  return Boolean(pairs[`${item}:${target}`]);
}

function drawKeyIcon(c, x, y) {
  c.strokeStyle = '#e8b64c';
  c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, 13, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(x + 12, y); c.lineTo(x + 44, y); c.stroke();
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + 34, y); c.lineTo(x + 34, y + 12); c.stroke();
  c.beginPath(); c.moveTo(x + 44, y); c.lineTo(x + 44, y + 16); c.stroke();
}

function drawCrankIcon(c, x, y) {
  c.strokeStyle = '#c7d0d4';
  c.lineWidth = 7;
  c.beginPath(); c.arc(x + 6, y, 15, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(x + 18, y - 10); c.lineTo(x + 40, y - 22); c.stroke();
  c.fillStyle = '#8a5a33';
  c.fillRect(x + 36, y - 30, 20, 11);
}

function drawNoteIcon(c, x, y) {
  c.fillStyle = '#e9dcc0';
  c.fillRect(x - 16, y - 20, 38, 42);
  c.fillStyle = 'rgba(120,84,30,0.55)';
  c.beginPath(); c.ellipse(x + 8, y + 8, 11, 7, 0.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#6b5636';
  c.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(x - 10, y - 10 + i * 9); c.lineTo(x + 14, y - 10 + i * 9); c.stroke();
  }
}

function drawLensIcon(c, x, y) {
  c.strokeStyle = '#b08a3e';
  c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, 17, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(160,220,230,0.35)';
  c.beginPath(); c.arc(x, y, 15, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(240,255,255,0.8)';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - 12, y - 12); c.lineTo(x + 2, y + 2); c.lineTo(x + 13, y - 4); c.stroke();
  c.strokeStyle = '#8a5a33';
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(x + 13, y + 13); c.lineTo(x + 30, y + 26); c.stroke();
}

const ICONS = { windingKey: drawKeyIcon, crank: drawCrankIcon, note: drawNoteIcon, lens: drawLensIcon };

export function drawInventory(c, S, t) {
  const grad = c.createLinearGradient(0, BAR.y, 0, 720);
  grad.addColorStop(0, '#10262b');
  grad.addColorStop(1, '#08161a');
  c.fillStyle = grad;
  c.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
  c.fillStyle = '#c9973f';
  c.fillRect(0, BAR.y, 1280, 3);

  c.fillStyle = '#e8d9ae';
  c.font = '700 21px Georgia, serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('FOUND', 22, BAR.y + 26);
  c.fillStyle = '#7fa3a8';
  c.font = '16px Georgia, serif';
  c.fillText(`${S.items.length} / 4`, 22, BAR.y + 52);

  for (let i = 0; i < 4; i++) {
    const r = slotRect(i);
    const item = S.items[i];
    const selected = item && S.selected === item;
    const lift = selected ? -6 + Math.sin(t / 300) * 1.5 : 0;
    c.fillStyle = selected ? '#1d3d42' : 'rgba(255,255,255,0.045)';
    c.strokeStyle = selected ? '#e8b64c' : 'rgba(201,151,63,0.35)';
    c.lineWidth = selected ? 3 : 1.5;
    c.beginPath();
    c.roundRect(r.x, r.y + lift, r.w, r.h, 10);
    c.fill(); c.stroke();
    if (!item) {
      c.fillStyle = 'rgba(190,215,218,0.28)';
      c.font = 'italic 17px Georgia, serif';
      c.textAlign = 'center';
      c.fillText('— not found yet —', r.x + r.w / 2, r.y + r.h / 2);
      continue;
    }
    ICONS[item](c, r.x + 42, r.y + lift + 30);
    c.fillStyle = '#f3e7c8';
    c.font = '700 20px Georgia, serif';
    c.textAlign = 'left';
    c.fillText(ITEMS[item].name, r.x + 98, r.y + lift + 30);
  }
  c.textAlign = 'left';
}
