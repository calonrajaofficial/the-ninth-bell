// keypad-lock.js — lock two of three: the iron safe with a three-digit
// keypad. The digits are never written on the safe; they hang on the wall
// behind you, in the stopped hands of the great clock (9:41).

export const SAFE = { x: 58, y: 318, w: 252, h: 252 };
export const KEYPAD_PANEL = { x: 320, y: 150, w: 300, h: 430 };

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];

export function keypadButtonRect(index) {
  const p = KEYPAD_PANEL;
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: p.x + 26 + col * 86, y: p.y + 128 + row * 72, w: 76, h: 60 };
}

export function keypadHit(x, y) {
  for (let i = 0; i < DIGITS.length; i++) {
    const r = keypadButtonRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return DIGITS[i];
  }
  return null;
}

function rivets(c, x, y, w, h) {
  c.fillStyle = '#9fb4b8';
  const pts = [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]];
  for (const [px, py] of pts) {
    c.beginPath(); c.arc(px, py, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5d7378';
    c.beginPath(); c.arc(px - 2, py - 2, 2.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#9fb4b8';
  }
}

/** The safe itself, in the room. Open, its door swings and the keypad glows. */
export function drawSafe(c, S, t) {
  const { x, y, w, h } = SAFE;
  const shake = S.shakeUntil > t ? Math.sin(t / 18) * 3 : 0;
  c.save();
  c.translate(shake, 0);

  const body = c.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#33565e');
  body.addColorStop(0.5, '#1d3a41');
  body.addColorStop(1, '#12262c');
  c.fillStyle = body;
  c.strokeStyle = '#c9973f';
  c.lineWidth = 3;
  c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(201,151,63,0.4)';
  c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(x + 12, y + 12, w - 24, h - 24, 10); c.stroke();
  rivets(c, x, y, w, h);

  c.fillStyle = '#e8d9ae';
  c.font = '700 22px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('KEYPAD SAFE', x + w / 2, y + 34);

  if (S.safeOpen) {
    // Open cavity with the crank's empty hook and the note's oil stain.
    c.fillStyle = '#050d10';
    c.beginPath(); c.roundRect(x + 34, y + 58, w - 68, 118, 8); c.fill();
    c.strokeStyle = 'rgba(232,182,76,0.7)';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = '#8fd8a8';
    c.font = '700 24px Georgia, serif';
    c.fillText('OPEN', x + w / 2, y + 96);
    c.fillStyle = '#7fa3a8';
    c.font = '17px Georgia, serif';
    c.fillText('crank + note taken', x + w / 2, y + 128);
    c.fillStyle = '#57e6a9';
    c.font = '700 30px "Courier New", monospace';
    c.fillText('9 · 4 · 1', x + w / 2, y + 206);
  } else {
    // Mini keypad face on the safe door — readable even in the cover shot.
    c.fillStyle = '#0a1a1f';
    c.beginPath(); c.roundRect(x + 52, y + 56, w - 104, 44, 6); c.fill();
    c.fillStyle = '#57e6a9';
    c.font = '700 32px "Courier New", monospace';
    const shown = (S.keypadEntry + '···').slice(0, 3).split('').join(' ');
    c.fillText(shown, x + w / 2, y + 80);
    for (let i = 0; i < 9; i++) {
      const bx = x + 62 + (i % 3) * 48;
      const by = y + 116 + Math.floor(i / 3) * 42;
      c.fillStyle = '#274b53';
      c.strokeStyle = 'rgba(201,151,63,0.65)';
      c.lineWidth = 1.5;
      c.beginPath(); c.roundRect(bx, by, 40, 34, 6); c.fill(); c.stroke();
      c.fillStyle = '#f3e7c8';
      c.font = '700 21px Georgia, serif';
      c.fillText(String(i + 1), bx + 20, by + 18);
    }
  }
  c.restore();
  c.textAlign = 'left';
}

/** The close-up keypad panel that opens when the safe is clicked. */
export function drawKeypadPanel(c, S, t) {
  if (!S.keypadOpen) return;
  const p = KEYPAD_PANEL;
  const shake = S.shakeUntil > t ? Math.sin(t / 16) * 4 : 0;
  c.save();
  c.translate(shake, 0);
  c.shadowColor = 'rgba(0,0,0,0.65)';
  c.shadowBlur = 34;
  const grad = c.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, '#2b4c54');
  grad.addColorStop(1, '#13282e');
  c.fillStyle = grad;
  c.strokeStyle = '#e8b64c';
  c.lineWidth = 3;
  c.beginPath(); c.roundRect(p.x, p.y, p.w, p.h, 16); c.fill(); c.stroke();
  c.shadowBlur = 0;

  c.fillStyle = '#e8d9ae';
  c.font = '700 26px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('SAFE KEYPAD', p.x + p.w / 2, p.y + 36);
  c.fillStyle = '#7fa3a8';
  c.font = 'italic 17px Georgia, serif';
  c.fillText('three digits the room already knows', p.x + p.w / 2, p.y + 64);

  c.fillStyle = '#050d10';
  c.beginPath(); c.roundRect(p.x + 34, p.y + 82, p.w - 68, 38, 6); c.fill();
  c.fillStyle = '#57e6a9';
  c.font = '700 30px "Courier New", monospace';
  c.fillText((S.keypadEntry + '···').slice(0, 3).split('').join('  '), p.x + p.w / 2, p.y + 102);

  DIGITS.forEach((d, i) => {
    const r = keypadButtonRect(i);
    const hover = S.hover === `keypad:${d}`;
    c.fillStyle = hover ? '#3d6a73' : '#22434b';
    c.strokeStyle = 'rgba(232,182,76,0.75)';
    c.lineWidth = 2;
    c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 10); c.fill(); c.stroke();
    c.fillStyle = d === '✓' ? '#8fd8a8' : '#f3e7c8';
    c.font = '700 30px Georgia, serif';
    c.fillText(d, r.x + r.w / 2, r.y + r.h / 2 + 1);
  });
  c.restore();
  c.textAlign = 'left';
}
