// hint-system.js — help that respects the player: the hint bell stays dark
// while you are making progress and only glows after 45 seconds without any.
// Three tiers per lock, from a nudge to the plain answer, so a stuck player
// is never locked out of the story.

export const STALL_MS = 45000;

const HINTS = [
  [ // stage 0 — find the winding key
    'Clockmakers hide spare keys where feet pass but eyes do not.',
    'Lift the rug in the middle of the floor.',
    'Click the rug: the brass winding key is underneath it.',
  ],
  [ // stage 1 — wind the clock
    'A stopped clock is a locked diary. You are holding its key.',
    'Use the brass winding key on the great clock.',
    'Click the clock. Watch where the hands stop, and count the bell.',
  ],
  [ // stage 2 — keypad safe
    'Three digits, and the room has already spoken all three.',
    'The clock stopped at 9:41. The safe wants those numbers.',
    'Click the safe and enter 9, then 4, then 1.',
  ],
  [ // stage 3 — pipe dial
    'Read the oil-stained note in your found things.',
    '“The dial drinks what the bell counts.” The bell tolled nine times.',
    'Click the dial to seat the crank, then click it exactly nine more times.',
  ],
  [ // stage 4 — lens and symbols
    'The carving by the door is worn, not gone. Something glassy fell from the pipe.',
    'Take the cracked lens, then click the door engraving to read the order.',
    'Press the levers in this order: bell, wave, key.',
  ],
  ['You are already out. The ninth bell approves.'],
];

export function hintAfterStall(S, now) {
  return !S.won && now - S.lastProgressAt >= STALL_MS;
}

export function nextHint(S, now) {
  const tiers = HINTS[Math.min(S.stage, HINTS.length - 1)];
  const tier = Math.min(S.hintTier, tiers.length - 1);
  S.hintTier += 1;
  S.hintsUsed += 1;
  S.lastProgressAt = now; // asking for help is not stalling
  return tiers[tier];
}

export const HINT_BUTTON = { x: 1136, y: 18, w: 126, h: 46 };

export function drawHintButton(c, S, now, t) {
  const glowing = hintAfterStall(S, now);
  const r = HINT_BUTTON;
  c.save();
  if (glowing) {
    const pulse = 0.55 + Math.sin(t / 240) * 0.35;
    c.shadowColor = `rgba(232,182,76,${pulse})`;
    c.shadowBlur = 22;
  }
  c.fillStyle = glowing ? '#3a2c10' : 'rgba(10,28,32,0.82)';
  c.strokeStyle = glowing ? '#e8b64c' : 'rgba(201,151,63,0.45)';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(r.x, r.y, r.w, r.h, 10);
  c.fill(); c.stroke();
  c.restore();
  c.fillStyle = glowing ? '#ffd97a' : '#a8c4c7';
  c.font = '700 21px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(glowing ? 'HINT !' : 'HINT (H)', r.x + r.w / 2, r.y + r.h / 2 + 1);
  c.textAlign = 'left';
}
