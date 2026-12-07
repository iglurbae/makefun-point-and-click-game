// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play and win.
//
// Clicking a hotspot sends Wren walking to it, and the action runs the moment
// she arrives — walking and using answer at once. Clicking the floor just walks.
// An inventory item in hand is used on the hotspot it is clicked on.
//
// ?seed=N fixes the moths and the dust. ?shot=cover|puzzle|win (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, FIELD, STEP, WREN, hotspotById } from './config.js';
import { createRandom, range } from './random.js';
import { createAudio } from './audio.js';
import { createInventory } from './inventory.js';
import { createFlags, act } from './puzzles.js';
import { OPENING_LINE } from './dialogue.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const renderer = createRenderer(canvas);

const mothRandom = createRandom(seed ^ 0x5eed);
const moths = [];
for (let i = 0; i < 5; i += 1) {
  moths.push({
    x: range(mothRandom, 520, 760),
    y: range(mothRandom, 120, 260),
    speed: range(mothRandom, 0.7, 1.4),
    phase: range(mothRandom, 0, Math.PI * 2),
  });
}

const world = {
  flags: createFlags(),
  inv: createInventory(),
  dialogue: OPENING_LINE,
  hover: null,
  mouse: null,
  wren: { x: WREN.startX, facing: 1, walking: false },
  moths,
  time: 0,
  steps: 0,
  audio,
  best: readBest(),
  winTime: '',
  startedAt: 0,
};

let screen = SCREEN_TITLE;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function announce(message) {
  status.textContent = message;
}

function playSound(name) {
  if (name === 'click') audio.click();
  else if (name === 'pickup') audio.pickup();
  else if (name === 'clunk') audio.clunk();
  else if (name === 'pour') audio.pour();
  else if (name === 'strike') audio.strike();
  else if (name === 'purr') audio.purr();
  else if (name === 'win') audio.win();
  else if (name === 'nope') audio.nope();
}

/** Run one interaction at once, as if Wren had already walked there. */
function doAct(hotspotId, itemId) {
  const result = act(world, hotspotId, itemId);
  world.dialogue = result.line;
  playSound(result.sound);
  if (result.changed) world.steps += 1;
  announce(`${result.line.speaker}: ${result.line.text}`);
  if (world.flags.lit && screen === SCREEN_PLAY) {
    screen = SCREEN_WIN;
    world.winTime = formatTime(world.time - world.startedAt);
    if (world.best === 0 || world.steps < world.best) {
      world.best = world.steps;
      saveBest(world.best);
    }
    announce(`The lantern is lit. Won in ${world.steps} steps, ${world.winTime}.`);
  }
}

function resetGame() {
  world.flags = createFlags();
  world.inv = createInventory();
  world.dialogue = OPENING_LINE;
  world.steps = 0;
  world.wren.x = WREN.startX;
  world.wren.facing = 1;
  world.wren.walking = false;
  world.startedAt = world.time;
  screen = SCREEN_PLAY;
  announce('Playing. Light the lantern before the storm.');
}

function runShot(name) {
  const staged = stageShot(name, world);
  screen = staged.screen;
  let painted = 0;
  function paint() {
    renderer.draw(world, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toField, () => world.inv.count());
  let walkTarget = null;
  let pending = null;
  let last = performance.now();
  let accumulator = 0;

  function startWalking(targetX) {
    walkTarget = targetX;
    world.wren.walking = true;
  }

  function stopWalking() {
    walkTarget = null;
    world.wren.walking = false;
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      audio.unlock();
      audio.startAmbient();
      if (screen === SCREEN_TITLE) {
        resetGame();
        return;
      }
      if (screen === SCREEN_WIN) {
        resetGame();
        return;
      }
      if (click.kind === 'deselect') {
        world.inv.deselect();
        continue;
      }
      if (click.kind === 'slot') {
        const items = world.inv.list();
        if (click.slot < items.length) {
          world.inv.toggle(items[click.slot]);
          audio.click();
        }
        continue;
      }
      if (click.kind === 'hotspot') {
        const hotspot = click.hotspot;
        const item = world.inv.selected;
        // Already standing there: act at once. Otherwise walk, then act.
        const standX = hotspotById(hotspot).standX;
        if (Math.abs(world.wren.x - standX) < 24) {
          doAct(hotspot, item);
        } else {
          pending = { hotspot, item };
          startWalking(standX);
        }
        continue;
      }
      // Floor: walk there, and drop any queued action.
      pending = null;
      startWalking(Math.min(Math.max(click.x, 60), FIELD.width - 60));
    }
  }

  function handleKeys() {
    for (const key of input.takeKeys()) {
      audio.unlock();
      if (key === 'mute') {
        audio.toggleMute();
        continue;
      }
      if (screen === SCREEN_TITLE || screen === SCREEN_WIN) {
        if (key === 'confirm') resetGame();
        continue;
      }
      if (key === 'deselect') world.inv.deselect();
      else if (key === 'hint') doAct('wren', null);
      else if (key.startsWith('slot-')) {
        const at = Number(key.slice(5));
        const items = world.inv.list();
        if (at < items.length) world.inv.toggle(items[at]);
      }
    }
  }

  function step(dt) {
    world.time += dt;
    if (walkTarget !== null) {
      const dx = walkTarget - world.wren.x;
      const move = WREN.speed * dt;
      if (Math.abs(dx) <= move) {
        world.wren.x = walkTarget;
        stopWalking();
        if (pending !== null) {
          const job = pending;
          pending = null;
          doAct(job.hotspot, job.item);
        }
      } else {
        world.wren.x += Math.sign(dx) * move;
        world.wren.facing = dx > 0 ? 1 : -1;
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    world.hover = input.hover;
    world.mouse = input.mouse;
    handleClicks();
    handleKeys();
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    // The cursor says what answers back: a hand over hotspots, the held item's name over the floor.
    if (screen === SCREEN_PLAY) {
      canvas.style.cursor = world.hover ? 'pointer' : 'default';
    } else {
      canvas.style.cursor = 'pointer';
    }
    renderer.draw(world, screen);
  }

  announce('Wren and the Last Lantern. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
