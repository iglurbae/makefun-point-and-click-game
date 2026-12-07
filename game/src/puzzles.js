// The puzzle: every flag, and what happens when Wren uses something on something.
// The chain is the story's own: key opens the drawer, the drawer gives the oil,
// honey moves the cat, the cat gives up the wick, oil and wick ready the lantern,
// flint lights it. Nothing combines with everything; each step has one honest answer.
//
// act(world, hotspotId, itemId) runs one interaction and returns what the game
// should say and play: { line, sound, steps } — steps counts only actions that
// change the world, for the win screen's tally.

import { WRONG_LINES, WIN_LINE, examineLine } from './dialogue.js';

export function createFlags() {
  return {
    drawer: false, // the oak drawer is unlocked and open
    oil: false, // the oil can has been taken
    honey: false, // the honey pot has been taken
    catFed: false, // Bramble has been given honey and left the cushion
    wick: false, // the spare wick has been taken from under the cushion
    oiled: false, // oil is in the lantern
    wicked: false, // the wick is in the lantern
    lit: false, // the lantern burns: the win
  };
}

let wrongAt = 0;

function wrongLine() {
  const line = WRONG_LINES[wrongAt % WRONG_LINES.length];
  wrongAt += 1;
  return line;
}

/**
 * Run one interaction. `world` carries { flags, inv, dialogue } and the caller
 * applies the returned line and sound. Returns { line, sound, changed }.
 */
export function act(world, hotspotId, itemId) {
  const f = world.flags;
  const inv = world.inv;

  // --- The lantern: the heart of the game. ---
  if (hotspotId === 'lantern') {
    if (f.lit) return { line: examineLine('lantern', f), sound: 'click', changed: false };
    if (itemId === 'oil') {
      if (f.oiled) return { line: { speaker: 'Wren', text: 'She is already oiled. No sense drowning her.' }, sound: 'nope', changed: false };
      f.oiled = true;
      inv.remove('oil');
      return { line: { speaker: 'Wren', text: 'Glug, glug. The oil settles in her belly like a held breath. Now she needs a wick.' }, sound: 'pour', changed: true };
    }
    if (itemId === 'wick') {
      if (!f.oiled) return { line: { speaker: 'Wren', text: 'A dry wick in a dry lantern is just string. Oil first, then the wick.' }, sound: 'nope', changed: false };
      if (f.wicked) return { line: { speaker: 'Wren', text: 'The wick is already in. Patience — she only wants a spark now.' }, sound: 'nope', changed: false };
      f.wicked = true;
      inv.remove('wick');
      return { line: { speaker: 'Wren', text: 'The wick slides home, brave as a candle. One spark and the dark goes home.' }, sound: 'pickup', changed: true };
    }
    if (itemId === 'flint') {
      if (!f.oiled || !f.wicked) return { line: { speaker: 'Wren', text: 'The flint sparks — and dies against cold brass. She needs oil and a wick first.' }, sound: 'strike', changed: false };
      f.lit = true;
      return { line: WIN_LINE, sound: 'win', changed: true };
    }
    if (itemId) return { line: wrongLine(), sound: 'nope', changed: false };
    return { line: examineLine('lantern', f), sound: 'click', changed: false };
  }

  // --- The drawer: locked until the brass key finds it. ---
  if (hotspotId === 'drawer') {
    if (itemId === 'key' && !f.drawer) {
      f.drawer = true;
      return { line: { speaker: 'Wren', text: 'The key turns like it remembers the way. Inside: the oil can, right where Grandmother left it.' }, sound: 'clunk', changed: true };
    }
    if (!f.drawer) {
      if (itemId) return { line: wrongLine(), sound: 'nope', changed: false };
      return { line: examineLine('drawer', f), sound: 'click', changed: false };
    }
    if (!f.oil) {
      f.oil = true;
      inv.add('oil');
      return { line: { speaker: 'Wren', text: 'The oil can, mine at last. Lamp oil, smelling faintly of walnuts. The lantern is waiting.' }, sound: 'pickup', changed: true };
    }
    if (itemId) return { line: wrongLine(), sound: 'nope', changed: false };
    return { line: examineLine('drawer', f), sound: 'click', changed: false };
  }

  // --- The shelf: the honey pot, free for the taking. ---
  if (hotspotId === 'shelf') {
    if (!f.honey) {
      f.honey = true;
      inv.add('honey');
      return { line: { speaker: 'Wren', text: 'The honey pot, down from the shelf. Bramble has been staring at it since breakfast. I have a plan.' }, sound: 'pickup', changed: true };
    }
    if (itemId) return { line: wrongLine(), sound: 'nope', changed: false };
    return { line: examineLine('shelf', f), sound: 'click', changed: false };
  }

  // --- Bramble: the cat, the cushion, and the wick beneath it. ---
  if (hotspotId === 'cat') {
    if (itemId === 'honey' && !f.catFed) {
      f.catFed = true;
      inv.remove('honey');
      return { line: { speaker: 'Bramble', text: '*honey gone in three licks, then a purr like a small engine* Mrrrp. (Translation: "The cushion is yours. Also, more honey?")' }, sound: 'purr', changed: true };
    }
    if (!f.catFed) {
      if (itemId) return { line: wrongLine(), sound: 'nope', changed: false };
      return { line: examineLine('cat', f), sound: 'click', changed: false };
    }
    if (!f.wick) {
      f.wick = true;
      inv.add('wick');
      return { line: { speaker: 'Wren', text: 'Under the cushion, folded neat as a secret: the spare wick. Bramble knew it was there all along.' }, sound: 'pickup', changed: true };
    }
    if (itemId) return { line: wrongLine(), sound: 'nope', changed: false };
    return { line: examineLine('cat', f), sound: 'click', changed: false };
  }

  // --- The window: Pip, lost in the dark outside. ---
  if (hotspotId === 'window') {
    if (itemId) return { line: wrongLine(), sound: 'nope', changed: false };
    return { line: examineLine('window', f), sound: 'click', changed: false };
  }

  // --- Wren herself: thinking aloud is the hint system. ---
  if (hotspotId === 'wren') {
    return { line: examineLine('wren', f), sound: 'click', changed: false };
  }

  return { line: examineLine('wren', f), sound: 'click', changed: false };
}
