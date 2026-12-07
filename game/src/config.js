// Every tuning number, colour and hotspot in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. Scene (y 0..636), dialogue bar (636..676),
// inventory strip (676..720).

export const FIELD = { width: 1280, height: 720, sceneH: 636, dialogueY: 636, dialogueH: 40, invY: 676, invH: 44 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const WREN = {
  width: 86,
  height: 196,
  speed: 300,
  startX: 640,
  floorY: 600,
};

export const PALETTE = {
  backdrop: '#171019',
  wall: '#4a3226',
  wallDark: '#3a261c',
  beam: '#2e1d13',
  floor: '#5a3d28',
  floorDark: '#4a301f',
  rug: '#7a2e35',
  rugTrim: '#c99a4b',
  skyDusk: '#2b1e4d',
  skyLow: '#c96a3b',
  star: '#ffe9b0',
  moon: '#f4e3c2',
  brass: '#c99a4b',
  brassDark: '#8a6a2f',
  brassLight: '#f2d38a',
  lanternGlow: '#ffb347',
  lanternCore: '#ffe9a8',
  text: '#f5ead6',
  muted: '#c9b18a',
  panel: '#241812ee',
  panelEdge: '#c99a4b',
  dialogueBg: '#1d130ccc',
  invBg: '#241812',
  invSlot: '#3a2a1a',
  invSlotEdge: '#6b5233',
  invSelected: '#f2d38a',
  cat: '#3f3a44',
  catBelly: '#8d8496',
  catEye: '#ffd75e',
  wrenCoat: '#2e6f6a',
  wrenCoatDark: '#20514d',
  wrenScarf: '#c0392b',
  wrenSkin: '#f0c8a0',
  wrenHair: '#5b3a1e',
  wrenCap: '#c99a4b',
  honey: '#e8a020',
  oil: '#7a5a20',
  wick: '#e8ddc0',
  moth: '#e8ddc0',
  leaf: '#5d7a3a',
};

// Hotspots: id, rect in scene coords, the x Wren walks to, and the label shown on hover.
export const HOTSPOTS = [
  { id: 'window', x: 96, y: 64, w: 232, h: 196, standX: 300, label: 'the round window' },
  { id: 'lantern', x: 588, y: 52, w: 104, h: 196, standX: 640, label: 'the brass lantern' },
  { id: 'drawer', x: 88, y: 396, w: 216, h: 176, standX: 250, label: 'the oak drawer' },
  { id: 'shelf', x: 984, y: 148, w: 200, h: 128, standX: 1010, label: 'the high shelf' },
  { id: 'cat', x: 952, y: 462, w: 212, h: 140, standX: 980, label: 'Bramble the cat' },
  { id: 'wren', x: 596, y: 396, w: 92, h: 206, standX: 640, label: 'Wren' },
];

export function hotspotById(id) {
  for (const h of HOTSPOTS) if (h.id === id) return h;
  return null;
}

// The inventory items. Icons are drawn by paint.js from these ids.
export const ITEMS = {
  key: { name: 'Brass Key', blurb: 'Small, warm, and older than the house.' },
  flint: { name: 'Flint Striker', blurb: 'One good spark lives in this stone.' },
  oil: { name: 'Oil Can', blurb: 'Lamp oil, smelling faintly of walnuts.' },
  honey: { name: 'Honey Pot', blurb: 'Bramble\'s favourite. Do not lick the lid.' },
  wick: { name: 'Spare Wick', blurb: 'Braided cotton, patient as a held breath.' },
};

export const START_INVENTORY = ['key', 'flint'];

/** Where the best (fewest-step) win is kept between visits (this browser only). */
export const BEST_KEY = 'wren-lantern.best-steps';

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
