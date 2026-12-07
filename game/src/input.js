// Mouse and keyboard input. The pointer is tracked every move so the hover glow,
// the label and the cursor always answer at once; a click is handed to the game
// as one event { kind, hotspot, slot } and never lost between frames. Keys:
// 1-5 select an inventory item, Esc / right-click puts it away, M mutes, H asks Wren.

import { FIELD, HOTSPOTS } from './config.js';

const SLOT = 40;
const SLOT_GAP = 10;
const SLOT_START_X = 110;

function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h.id;
  }
  return null;
}

function slotAt(x, y, count) {
  if (y < FIELD.invY + 2 || y > FIELD.invY + 2 + SLOT) return -1;
  for (let i = 0; i < count; i += 1) {
    const sx = SLOT_START_X + i * (SLOT + SLOT_GAP);
    if (x >= sx && x < sx + SLOT) return i;
  }
  return -1;
}

export function createInput(canvas, toField, inventoryCount) {
  let hover = null;
  let mouse = null;
  const clicks = [];
  const keys = [];

  function fieldOf(event) {
    return toField(event.clientX, event.clientY);
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = fieldOf(event);
    mouse = p;
    hover = hotspotAt(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
    mouse = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = fieldOf(event);
    if (event.button === 2) {
      clicks.push({ kind: 'deselect' });
      return;
    }
    if (event.button !== 0) return;
    const slot = slotAt(p.x, p.y, inventoryCount());
    if (slot !== -1) {
      clicks.push({ kind: 'slot', slot });
      return;
    }
    const hotspot = hotspotAt(p.x, p.y);
    clicks.push({ kind: hotspot ? 'hotspot' : 'floor', hotspot, x: p.x, y: p.y });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') keys.push('deselect');
    else if (event.code === 'KeyM') keys.push('mute');
    else if (event.code === 'KeyH') keys.push('hint');
    else if (event.code === 'Enter' || event.code === 'Space') keys.push('confirm');
    else if (/^Digit[1-9]$/.test(event.code)) keys.push(`slot-${Number(event.code.slice(5)) - 1}`);
    else return;
    event.preventDefault();
  });

  return {
    get hover() { return hover; },
    get mouse() { return mouse; },
    /** The clicks since the last call, in order. */
    takeClicks() { return clicks.splice(0, clicks.length); },
    /** The key presses since the last call, in order. */
    takeKeys() { return keys.splice(0, keys.length); },
  };
}
