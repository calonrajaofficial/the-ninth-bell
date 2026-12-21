// dial-lock.js — lock three's first half: the flood-pipe dial. It drinks
// exactly what the bell counted — nine clicks, no more, no fewer. The crank
// from the safe seats on its shaft; the counter is carved where all can see.

export const DIAL = { x: 452, y: 436, r: 74 };

export function drawDialLock(c, S, t) {
  const { x, y, r } = DIAL;
  const shake = S.shakeUntil > t ? Math.sin(t / 18) * 3 : 0;
  c.save();
  c.translate(shake, 0);

  // Flood pipe running behind the dial, down into the water.
  const pipe = c.createLinearGradient(x - 30, 0, x + 30, 0);
  pipe.addColorStop(0, '#3d4a4d');
  pipe.addColorStop(0.45, '#7d8f93');
  pipe.addColorStop(1, '#2c383b');
  c.fillStyle = pipe;
  c.fillRect(x - 27, 300, 54, 340);
  c.fillStyle = '#55686c';
  c.fillRect(x - 36, 322, 72, 16);
  c.fillRect(x - 36, 556, 72, 16);
  c.fillStyle = 'rgba(120,200,215,0.5)';
  if (!S.drained) c.fillRect(x - 27, 470 + Math.sin(t / 500) * 3, 54, 170);

  // Valve wheel: ten spokes, one per click of a full turn.
  const angle = (S.dialClicks / 10) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = S.drained ? '#8fd8a8' : '#c9973f';
  c.lineWidth = 11;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 7;
  for (let i = 0; i < 5; i++) {
    const a = angle + (i / 5) * Math.PI * 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.stroke();
  }
  // Click marks around the rim, lit as they are counted.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const mx = x + Math.cos(a) * (r + 20);
    const my = y + Math.sin(a) * (r + 20);
    c.fillStyle = i < S.dialClicks ? '#ffd97a' : 'rgba(190,215,218,0.35)';
    c.beginPath(); c.arc(mx, my, i < S.dialClicks ? 7 : 5, 0, Math.PI * 2); c.fill();
  }
  // Hub and the seated crank.
  c.fillStyle = '#1d3a41';
  c.strokeStyle = '#e8b64c';
  c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.fill(); c.stroke();
  if (S.crankOn) {
    const hx = x + Math.cos(angle) * 58;
    const hy = y + Math.sin(angle) * 58;
    c.strokeStyle = '#c7d0d4';
    c.lineWidth = 9;
    c.beginPath(); c.moveTo(x, y); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = '#8a5a33';
    c.beginPath(); c.arc(hx, hy, 13, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#5d3a1e';
    c.lineWidth = 2;
    c.stroke();
  } else {
    c.fillStyle = '#0a1a1f';
    c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2); c.fill();
  }

  // Carved counter plate.
  c.fillStyle = 'rgba(8,22,26,0.88)';
  c.strokeStyle = 'rgba(201,151,63,0.7)';
  c.lineWidth = 2;
  c.beginPath(); c.roundRect(x - 96, y + r + 34, 192, 52, 9); c.fill(); c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#e8d9ae';
  c.font = '700 20px Georgia, serif';
  c.fillText(S.drained ? 'PIPE DIAL — DRAINED' : 'FLOOD-PIPE DIAL', x, y + r + 52);
  c.fillStyle = S.drained ? '#8fd8a8' : '#ffd97a';
  c.font = '700 21px "Courier New", monospace';
  c.fillText(S.crankOn ? `clicks ${S.dialClicks} / 9` : 'crank missing', x, y + r + 76);
  c.restore();
  c.textAlign = 'left';
}
