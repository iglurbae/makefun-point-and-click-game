// The screenshot scenes behind ?shot=cover|puzzle|win. Each one plays the real
// rules forward from a fresh world, calling the same act() a player's clicks
// call, so the frame is what a real game looks like at that point — and the same
// seed always gives the same frame. The cover is the richest mid-game moment:
// oil in the lantern, wick in hand, Bramble fed, Wren at the lantern.

import { act } from './puzzles.js';
import { examineLine } from './dialogue.js';
import { SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Apply one interaction at once, as if Wren had already walked there. */
function doAct(world, hotspot, item) {
  const result = act(world, hotspot, item || null);
  world.dialogue = result.line;
  if (result.changed) world.steps += 1;
  return result;
}

function fresh(world) {
  world.flags.drawer = false;
  world.flags.oil = false;
  world.flags.honey = false;
  world.flags.catFed = false;
  world.flags.wick = false;
  world.flags.oiled = false;
  world.flags.wicked = false;
  world.flags.lit = false;
  world.steps = 0;
  world.time = 3.2;
}

/** The road to the cover: key, oil, honey, cat, wick, oil into the lantern. */
function toCover(world) {
  doAct(world, 'drawer', 'key');
  doAct(world, 'drawer', null);
  doAct(world, 'shelf', null);
  doAct(world, 'cat', 'honey');
  doAct(world, 'cat', null);
  doAct(world, 'lantern', 'oil');
  world.wren.x = 640;
  world.wren.facing = 1;
  world.wren.walking = false;
  world.hover = 'lantern';
  world.dialogue = examineLine('lantern', world.flags);
}

/** The early puzzle: the drawer, just opened, the oil can in hand. */
function toPuzzle(world) {
  doAct(world, 'drawer', 'key');
  doAct(world, 'drawer', null);
  world.wren.x = 250;
  world.wren.facing = -1;
  world.wren.walking = false;
  world.hover = 'drawer';
}

/** The whole game, played to the win: the lantern lit, Pip on his way home. */
function toWin(world) {
  toCover(world);
  doAct(world, 'lantern', 'wick');
  doAct(world, 'lantern', 'flint');
  world.wren.x = 560;
  world.wren.facing = 1;
  world.wren.walking = false;
  world.hover = null;
}

/**
 * Set `world` to the named scene (cover, puzzle or win; any other name is the
 * title) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  fresh(world);
  if (name === 'cover') {
    toCover(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'puzzle') {
    toPuzzle(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    toWin(world);
    return { screen: SCREEN_PLAY };
  }
  world.wren.x = 640;
  world.wren.facing = 1;
  return { screen: SCREEN_TITLE };
}
