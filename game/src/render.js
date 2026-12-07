// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred, the margin filled
// with the backdrop colour. The scene is paint.js; this file owns the frame
// around it: the dialogue bar, the inventory strip, the hover label, and the
// title and win panels.

import { FIELD, FONT, FONT_UI, ITEMS, PALETTE, HOTSPOTS, hotspotById } from './config.js';
import { drawScene, drawItemIcon } from './paint.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const SLOT = 40;
const SLOT_GAP = 10;

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Window pixels to playfield coords (or null when outside the field). */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    return { x: (x - view.x) / view.scale, y: (y - view.y) / view.scale };
  }

  function text(value, x, y, size, color, align, font) {
    context.font = `${size}px ${font || FONT_UI}`;
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.fillText(value, x, y);
  }

  function drawDialogueBar(world) {
    const d = world.dialogue;
    context.font = `bold 17px ${FONT_UI}`;
    const nameW = context.measureText(`${d.speaker}:`).width;
    context.font = `17px ${FONT_UI}`;
    const lines = wrapText(context, d.text, FIELD.width - 48 - nameW - 16).slice(0, 2);
    // The bar, plus one extra line above it when a long line wraps.
    context.fillStyle = PALETTE.dialogueBg;
    if (lines.length > 1) context.fillRect(0, FIELD.dialogueY - 22, FIELD.width, FIELD.dialogueH + 22);
    else context.fillRect(0, FIELD.dialogueY, FIELD.width, FIELD.dialogueH);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, lines.length > 1 ? FIELD.dialogueY - 22 : FIELD.dialogueY, FIELD.width, 2);
    context.fillStyle = PALETTE.brassLight;
    context.font = `bold 17px ${FONT_UI}`;
    context.textAlign = 'left';
    context.fillText(`${d.speaker}:`, 24, FIELD.dialogueY + 26);
    context.fillStyle = PALETTE.text;
    context.font = `17px ${FONT_UI}`;
    for (let i = 0; i < lines.length; i += 1) {
      context.fillText(lines[i], 24 + nameW + 12, FIELD.dialogueY + 26 - (lines.length - 1 - i) * 22);
    }
  }

  function drawInventory(world) {
    context.fillStyle = PALETTE.invBg;
    context.fillRect(0, FIELD.invY, FIELD.width, FIELD.invH);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, FIELD.invY, FIELD.width, 2);
    text('Satchel', 24, FIELD.invY + 28, 15, PALETTE.muted, 'left', FONT_UI);
    const items = world.inv.list();
    const startX = 110;
    for (let i = 0; i < items.length; i += 1) {
      const x = startX + i * (SLOT + SLOT_GAP);
      const y = FIELD.invY + 2;
      const selected = world.inv.selected === items[i];
      context.fillStyle = PALETTE.invSlot;
      context.fillRect(x, y, SLOT, SLOT);
      context.strokeStyle = selected ? PALETTE.invSelected : PALETTE.invSlotEdge;
      context.lineWidth = selected ? 3 : 1.5;
      context.strokeRect(x, y, SLOT, SLOT);
      drawItemIcon(context, items[i], x + SLOT / 2, y + SLOT / 2, 34);
    }
    // The held item's name, and the hovered hotspot's, at the strip's right end.
    let hint = '';
    if (world.inv.selected) hint = `Holding: ${ITEMS[world.inv.selected].name} — click a hotspot to use it, right-click to put it away.`;
    else if (world.hover) hint = `Look at ${hotspotById(world.hover).label}`;
    else hint = 'Click things to look. Click an item, then a hotspot, to use it.';
    text(hint, FIELD.width - 24, FIELD.invY + 28, 15, PALETTE.muted, 'right', FONT_UI);
  }

  function drawHoverLabel(world) {
    if (!world.hover || world.mouse === null) return;
    const h = hotspotById(world.hover);
    const label = world.inv.selected ? `Use ${ITEMS[world.inv.selected].name} on ${h.label}` : h.label;
    context.font = `15px ${FONT_UI}`;
    const w = context.measureText(label).width + 20;
    let x = Math.min(Math.max(world.mouse.x + 14, 8), FIELD.width - w - 8);
    let y = Math.min(Math.max(world.mouse.y - 34, 8), FIELD.sceneH - 30);
    context.fillStyle = 'rgba(29,19,12,0.92)';
    context.fillRect(x, y, w, 26);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    context.strokeRect(x, y, w, 26);
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    context.fillText(label, x + 10, y + 18);
  }

  function drawPanel(title, lines, prompt) {
    const width = 640;
    const height = 150 + lines.length * 30;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(10,6,12,0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.strokeRect(x, y, width, height);
    context.textAlign = 'center';
    context.font = `44px ${FONT}`;
    context.fillStyle = PALETTE.brassLight;
    context.fillText(title, FIELD.width / 2, y + 72);
    context.font = `19px ${FONT}`;
    context.fillStyle = PALETTE.text;
    for (let i = 0; i < lines.length; i += 1) context.fillText(lines[i], FIELD.width / 2, y + 112 + i * 30);
    context.font = `17px ${FONT_UI}`;
    context.fillStyle = PALETTE.brassLight;
    context.fillText(prompt, FIELD.width / 2, y + height - 26);
  }

  function drawMute(world) {
    const x = FIELD.width - 40;
    const y = 18;
    context.fillStyle = 'rgba(29,19,12,0.7)';
    context.beginPath();
    context.arc(x, y, 17, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    context.stroke();
    context.fillStyle = PALETTE.text;
    context.font = '15px system-ui, sans-serif';
    context.textAlign = 'center';
    context.fillText(world.audio.muted ? '✕' : '♪', x, y + 5);
  }

  /** Paint one frame: the scene, then the HUD or a panel for the screen the game is on. */
  function draw(world, screen) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScene(context, world);
    if (screen === SCREEN_TITLE) {
      drawDialogueBar(world);
      drawInventory(world);
      drawPanel('Wren & the Last Lantern', [
        'Dusk is falling, the storm is an hour off,',
        'and the great brass lantern is dark.',
        'Light it — and bring little Pip home.',
      ], 'Click anywhere to begin  ·  M mutes the music');
      return;
    }
    drawDialogueBar(world);
    drawInventory(world);
    drawHoverLabel(world);
    drawMute(world);
    if (screen === SCREEN_WIN) {
      const best = world.best === null ? '' : `Fewest steps yet: ${world.best}.`;
      drawPanel('The Light Is Home', [
        `Lit in ${world.steps} steps, in ${world.winTime}.`,
        best,
        'Pip is home. Bramble is asleep on your feet.',
      ], 'Click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}

export { HOTSPOTS };
