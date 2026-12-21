// puzzle-chain.js — the whole escape as one chain of three locks that answer
// each other. Nothing here draws; it only decides what is true.
//
//   1. The brass winding key hides under the rug. Wind the stopped clock and
//      its hands settle at 9:41 while the bell tolls nine times — the clue
//      was on the wall the whole time.
//   2. 9-4-1 opens the keypad safe: an iron crank and an oil-stained note
//      ("the dial drinks what the bell counts").
//   3. Crank the pipe dial exactly nine clicks — what the bell counted — and
//      the flood drains, dropping a cracked lens. Through the lens the door
//      engraving reads bell, wave, key. Press the three symbol levers in
//      that order and the iron door opens. Guessing is punished by resets,
//      understanding is rewarded.

export const ITEMS = {
  windingKey: { name: 'Brass winding key', short: 'Winding key' },
  crank: { name: 'Iron crank', short: 'Iron crank' },
  note: { name: 'Oil-stained note', short: 'Stained note' },
  lens: { name: 'Cracked lens', short: 'Cracked lens' },
};

export const KEYPAD_CODE = '941';
export const DIAL_CLICKS_NEEDED = 9;
export const FINAL_SYMBOLS = ['bell', 'wave', 'key'];

export function createState(now) {
  return {
    stage: 0, // 0 find key, 1 wind clock, 2 keypad safe, 3 dial, 4 lens+symbols, 5 escaped
    items: [],
    selected: null,
    rugLifted: false,
    clockWound: false,
    clockHands: { hour: 12, minute: 0 },
    bellTollsShown: 0,
    safeOpen: false,
    keypadOpen: false,
    keypadEntry: '',
    crankOn: false,
    dialClicks: 0,
    drained: false,
    lensDropped: false,
    engravingRead: false,
    symbolProgress: [],
    doorOpen: false,
    won: false,
    noteOpen: false,
    message: 'The vault is flooding. Three locks hold the iron door — start with what the room is hiding.',
    messageAt: now,
    startedAt: now,
    lastProgressAt: now,
    hintsUsed: 0,
    hintTier: 0,
    shakeUntil: 0,
    particles: [],
    hover: null,
  };
}

function say(S, now, text) {
  S.message = text;
  S.messageAt = now;
}

function progress(S, now) {
  S.lastProgressAt = now;
  S.hintTier = 0;
}

export function has(S, item) {
  return S.items.includes(item);
}

function take(S, item) {
  if (!has(S, item)) S.items.push(item);
  S.selected = item;
}

/** Click the rug: lift it, find the winding key beneath. */
export function liftRug(S, now) {
  if (has(S, 'windingKey')) {
    say(S, now, 'Only damp boards under the rug now.');
    return 'click';
  }
  S.rugLifted = true;
  take(S, 'windingKey');
  if (S.stage === 0) S.stage = 1;
  progress(S, now);
  say(S, now, 'Under the rug: a brass winding key, still warm. Something in here wants winding.');
  return 'take';
}

/** Click the clock: stopped at 12:00 until wound, then hands rest at 9:41. */
export function windClock(S, now) {
  if (S.clockWound) {
    say(S, now, 'The hands rest at 9:41. The bell counted nine. A stopped clock keeps its secret in plain sight.');
    return 'click';
  }
  if (!has(S, 'windingKey')) {
    say(S, now, 'The great clock is stopped at 12:00. Its winding hole is empty — search the room.');
    return 'denied';
  }
  S.clockWound = true;
  S.clockHands = { hour: 9, minute: 41 };
  S.bellTollsShown = 9;
  if (S.stage < 2) S.stage = 2;
  progress(S, now);
  say(S, now, 'The key turns. Hands crawl to 9:41 — and the bell tolls nine times. 9… 4… 1…');
  return 'bell';
}

/** One keypad digit; the safe judges the full three-digit entry. */
export function pressKeypadDigit(S, now, digit) {
  if (S.safeOpen) return 'click';
  S.keypadEntry = (S.keypadEntry + String(digit)).slice(-3);
  if (S.keypadEntry.length < 3) return 'beep';
  if (S.keypadEntry === KEYPAD_CODE) {
    S.safeOpen = true;
    S.keypadOpen = false;
    take(S, 'crank');
    take(S, 'note');
    S.selected = 'note';
    if (S.stage < 3) S.stage = 3;
    progress(S, now);
    say(S, now, '9-4-1. The safe sighs open: an iron crank and an oil-stained note.');
    return 'lock';
  }
  S.keypadEntry = '';
  S.shakeUntil = now + 350;
  say(S, now, 'The safe refuses. The clock on the wall knows the numbers — read its hands.');
  return 'denied';
}

export function openKeypad(S, now) {
  if (S.safeOpen) {
    say(S, now, 'The safe stands open and empty. Its keypad still glows 9-4-1.');
    return 'click';
  }
  S.keypadOpen = true;
  say(S, now, 'A three-digit keypad. Somewhere in this room, three numbers are already written.');
  return 'click';
}

/** Click the pipe dial: attach the crank first, then count the bell's tolls. */
export function turnDial(S, now) {
  if (S.drained) {
    say(S, now, 'The pipe is dry. Nine clicks drank the flood, exactly as the note promised.');
    return 'click';
  }
  if (!S.crankOn) {
    if (!has(S, 'crank')) {
      say(S, now, 'A bare dial shaft on the flood pipe. It wants a crank — something heavy and iron.');
      return 'denied';
    }
    S.crankOn = true;
    progress(S, now);
    say(S, now, 'The iron crank seats onto the dial shaft. Now: how many clicks does the dial drink?');
    return 'lock';
  }
  S.dialClicks += 1;
  if (S.dialClicks === DIAL_CLICKS_NEEDED) {
    S.drained = true;
    S.lensDropped = true;
    if (S.stage < 4) S.stage = 4;
    progress(S, now);
    say(S, now, 'Nine clicks — what the bell counted. The flood drains and something glassy drops from the pipe.');
    return 'hiss';
  }
  if (S.dialClicks > DIAL_CLICKS_NEEDED) {
    S.dialClicks = 0;
    S.shakeUntil = now + 350;
    say(S, now, 'Too far — the valve slams shut and the counter resets. Count what the bell counted, no more.');
    return 'denied';
  }
  say(S, now, `The dial ratchets… click ${S.dialClicks}. The water stirs but holds.`);
  return 'ratchet';
}

export function takeLens(S, now) {
  if (!S.lensDropped || has(S, 'lens')) return 'click';
  take(S, 'lens');
  progress(S, now);
  say(S, now, 'A cracked lens. Held to the door engraving, it might make the carving legible.');
  return 'take';
}

/** Click the door engraving: unreadable bare-eyed, clear through the lens. */
export function readEngraving(S, now) {
  if (S.doorOpen) return 'click';
  if (!has(S, 'lens')) {
    say(S, now, 'Three worn symbols are carved by the door — bell, wave, key — but their order is scratched away.');
    return 'denied';
  }
  S.engravingRead = true;
  progress(S, now);
  say(S, now, 'Through the cracked lens the carving sharpens: “First the bell that counted, then the water it drank, last the key that began it.”');
  return 'take';
}

/** Press one of the three symbol levers beside the iron door. */
export function pressSymbol(S, now, symbol) {
  if (S.doorOpen) return 'click';
  const expected = FINAL_SYMBOLS[S.symbolProgress.length];
  if (symbol !== expected) {
    S.symbolProgress = [];
    S.shakeUntil = now + 350;
    say(S, now, S.engravingRead
      ? 'The levers clatter back. Bell, then wave, then key — the order the lens showed.'
      : 'The levers clatter back. Guessing will not open this door; find how to read the carving.');
    return 'denied';
  }
  S.symbolProgress.push(symbol);
  if (checkFinalSymbols(S)) {
    S.doorOpen = true;
    S.won = true;
    S.stage = 5;
    progress(S, now);
    say(S, now, 'Bell. Wave. Key. The ninth bell tolls once more — and the iron door swings open.');
    return 'escape';
  }
  say(S, now, `The ${symbol} lever locks in with a deep clunk. ${3 - S.symbolProgress.length} to go.`);
  return 'symbol';
}

export function checkFinalSymbols(S) {
  return S.symbolProgress.length === FINAL_SYMBOLS.length
    && S.symbolProgress.every((s, i) => s === FINAL_SYMBOLS[i]);
}

/** The one function the whole chain hangs on: where is the player now? */
export function advanceChain(S) {
  if (S.won) return 'escaped';
  if (S.drained) return 'read the engraving, press bell-wave-key';
  if (S.safeOpen) return 'crank the dial nine clicks';
  if (S.clockWound) return 'enter 9-4-1 on the safe keypad';
  if (has(S, 'windingKey')) return 'wind the great clock';
  return 'search the room for the winding key';
}
