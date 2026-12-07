// The painting: every pixel of the attic is drawn here in code — no image files,
// no borrowed art. Wall planks and beams, a round window on a dusk valley, the
// brass lantern (the scene's focal point), Bramble the cat, and Wren herself,
// readable by silhouette: teal coat, red scarf, brass cap. A warm glow washes
// over the room once the lantern is lit.

import { FIELD, PALETTE, HOTSPOTS, hotspotById } from './config.js';
import { createRandom, range } from './random.js';

// Fixed decoration, seeded once so the room is the same every visit.
const decoRandom = createRandom(20261206);
const STARS = [];
for (let i = 0; i < 46; i += 1) {
  STARS.push({
    x: range(decoRandom, 0, 1),
    y: range(decoRandom, 0, 0.62),
    r: range(decoRandom, 0.8, 2.2),
    tw: range(decoRandom, 0, Math.PI * 2),
  });
}
const DUST = [];
for (let i = 0; i < 70; i += 1) {
  DUST.push({ x: range(decoRandom, 40, 1240), y: range(decoRandom, 60, 600), r: range(decoRandom, 0.6, 1.8), p: range(decoRandom, 0, Math.PI * 2) });
}
const PLANKS = [];
for (let i = 0; i < 9; i += 1) PLANKS.push(range(decoRandom, 0, 1280));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.sceneH);
  g.addColorStop(0, PALETTE.wall);
  g.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneH);
  // Plank seams and knots, faint, like old wood.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 46; y < FIELD.sceneH; y += 92) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (const x of PLANKS) {
    ctx.beginPath();
    ctx.ellipse(x, 300, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Roof beams.
  ctx.fillStyle = PALETTE.beam;
  ctx.fillRect(0, 0, FIELD.width, 26);
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(0.42);
  ctx.fillRect(-80, -140, 1500, 34);
  ctx.restore();
  ctx.save();
  ctx.translate(1280, 0);
  ctx.rotate(-0.42);
  ctx.fillRect(-1420, -140, 1500, 34);
  ctx.restore();
  // Floor boards.
  const fg = ctx.createLinearGradient(0, 560, 0, FIELD.sceneH);
  fg.addColorStop(0, PALETTE.floor);
  fg.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = fg;
  ctx.fillRect(0, 560, FIELD.width, FIELD.sceneH - 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 80; x < FIELD.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 24, FIELD.sceneH);
    ctx.stroke();
  }
  // The rug: deep red, gold trim, the room's warm anchor.
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 606, 330, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 606, 300, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 606, 150, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, time, lit) {
  const cx = 212;
  const cy = 162;
  const r = 104;
  // Frame.
  ctx.fillStyle = '#241812';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
  ctx.fill();
  // Dusk sky.
  const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  sky.addColorStop(0, PALETTE.skyDusk);
  sky.addColorStop(0.62, '#7a3d63');
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Stars, twinkling.
  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(cx - r + s.x * r * 2, cy - r + s.y * r * 2, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx + 44, cy - 46, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(43,30,77,0.35)';
  ctx.beginPath();
  ctx.arc(cx + 38, cy - 50, 5, 0, Math.PI * 2);
  ctx.arc(cx + 50, cy - 40, 4, 0, Math.PI * 2);
  ctx.fill();
  // Valley hills and the first lit windows below.
  ctx.fillStyle = '#1d1433';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 62);
  ctx.quadraticCurveTo(cx - 40, cy + 18, cx + 10, cy + 52);
  ctx.quadraticCurveTo(cx + 60, cy + 78, cx + r, cy + 48);
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - r, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#ffd75e' : 'rgba(255,215,94,0.25)';
  ctx.fillRect(cx - 58, cy + 52, 5, 6);
  ctx.fillRect(cx + 22, cy + 62, 5, 6);
  ctx.fillRect(cx + 66, cy + 56, 5, 6);
  ctx.restore();
  // Mullions.
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // A sprig of leaves on the sill.
  ctx.strokeStyle = PALETTE.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 96, cy + r + 4);
  ctx.quadraticCurveTo(cx + 130, cy + r - 22, cx + 158, cy + r - 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.leaf;
  ellipse(ctx, cx + 128, cy + r - 16, 10, 5);
  ellipse(ctx, cx + 146, cy + r - 12, 9, 5);
}

function drawShelf(ctx, flags) {
  // High shelf, right wall: books, jars, and the honey pot.
  ctx.fillStyle = '#2e1d13';
  ctx.fillRect(984, 268, 200, 12);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(992, 280, 8, 26);
  ctx.fillRect(1168, 280, 8, 26);
  // Books leaning.
  const bookCols = ['#7a2e35', '#2e6f6a', '#c99a4b', '#5d7a3a', '#8a5a8a'];
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = bookCols[i];
    ctx.save();
    ctx.translate(1000 + i * 17, 268);
    ctx.rotate(i === 4 ? -0.16 : 0);
    ctx.fillRect(0, -52, 14, 52);
    ctx.restore();
  }
  // Jars.
  ctx.fillStyle = 'rgba(242,211,138,0.75)';
  roundRect(ctx, 1108, 226, 26, 42, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(125,90,40,0.8)';
  roundRect(ctx, 1140, 232, 24, 36, 6);
  ctx.fill();
  // The honey pot, until Wren takes it.
  if (!flags.honey) {
    ctx.fillStyle = PALETTE.honey;
    roundRect(ctx, 1080, 196, 44, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#b97d12';
    ctx.fillRect(1076, 190, 52, 8);
    ctx.fillStyle = '#f7e3b0';
    ctx.fillRect(1096, 206, 12, 6);
    // Wooden dipper leaning on the pot.
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1128, 196);
    ctx.lineTo(1144, 168);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2f';
    ellipse(ctx, 1146, 166, 7, 5);
  }
}

function drawDrawer(ctx, flags) {
  // The oak drawer cabinet, left floor.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(84, 392, 224, 12);
  ctx.fillStyle = '#4a301f';
  ctx.fillRect(92, 404, 208, 164);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(92, 404, 208, 164);
  // Two drawer fronts.
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(104, 416, 184, 64);
  ctx.fillRect(104, 492, 184, 64);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.strokeRect(104, 416, 184, 64);
  ctx.strokeRect(104, 492, 184, 64);
  // Brass handles and keyhole.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(182, 442, 28, 8);
  ctx.fillRect(182, 518, 28, 8);
  ctx.fillStyle = '#1d130c';
  ctx.beginPath();
  ctx.arc(196, 458, 5, 0, Math.PI * 2);
  ctx.fill();
  // Open: the top drawer slides out and the oil can sits in it.
  if (flags.drawer) {
    ctx.fillStyle = '#6b4a30';
    ctx.fillRect(104, 380, 184, 44);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.strokeRect(104, 380, 184, 44);
    ctx.fillStyle = '#2e1d13';
    ctx.fillRect(112, 386, 168, 12);
    if (!flags.oil) drawOilCan(ctx, 176, 356, 0.9);
  }
}

function drawOilCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#8a6a2f';
  roundRect(ctx, 0, 6, 40, 30, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(40, 12);
  ctx.lineTo(58, 2);
  ctx.lineTo(58, 8);
  ctx.lineTo(40, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5233';
  ctx.fillRect(8, 0, 12, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(6, 12, 6, 16);
  ctx.restore();
}

function drawLantern(ctx, flags, time) {
  const cx = 640;
  const topY = 40;
  const bodyY = 118;
  // Chain.
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx, bodyY - 26);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  for (let y = topY + 8; y < bodyY - 26; y += 14) {
    ctx.beginPath();
    ctx.arc(cx, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const flicker = flags.lit ? 1 + Math.sin(time * 9) * 0.04 + Math.sin(time * 23) * 0.03 : 1;
  const w = 58 * flicker;
  // Glow behind the glass when lit.
  if (flags.lit) {
    const glow = ctx.createRadialGradient(cx, bodyY + 30, 8, cx, bodyY + 30, 210);
    glow.addColorStop(0, 'rgba(255,179,71,0.55)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, bodyY + 30, 210, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass cap and base.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 26, bodyY - 26);
  ctx.lineTo(cx + 26, bodyY - 26);
  ctx.lineTo(cx + 14, bodyY - 8);
  ctx.lineTo(cx - 14, bodyY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, bodyY - 28, 7, 0, Math.PI * 2);
  ctx.fill();
  // Glass.
  const glass = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  if (flags.lit) {
    glass.addColorStop(0, '#ffb347');
    glass.addColorStop(0.5, '#ffe9a8');
    glass.addColorStop(1, '#ffb347');
  } else {
    glass.addColorStop(0, 'rgba(190,200,210,0.28)');
    glass.addColorStop(0.5, 'rgba(220,230,238,0.42)');
    glass.addColorStop(1, 'rgba(190,200,210,0.28)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, bodyY - 8);
  ctx.lineTo(cx + w / 2, bodyY - 8);
  ctx.lineTo(cx + w / 2 - 8, bodyY + 66);
  ctx.lineTo(cx - w / 2 + 8, bodyY + 66);
  ctx.closePath();
  ctx.fill();
  // The wick and the flame.
  if (flags.wicked) {
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, bodyY + 66);
    ctx.lineTo(cx, bodyY + 44);
    ctx.stroke();
  }
  if (flags.lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(cx, bodyY + 18);
    ctx.quadraticCurveTo(cx + 11 * flicker, bodyY + 34, cx, bodyY + 48);
    ctx.quadraticCurveTo(cx - 11 * flicker, bodyY + 34, cx, bodyY + 18);
    ctx.fill();
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.moveTo(cx, bodyY + 30);
    ctx.quadraticCurveTo(cx + 6, bodyY + 40, cx, bodyY + 48);
    ctx.quadraticCurveTo(cx - 6, bodyY + 40, cx, bodyY + 30);
    ctx.fill();
  } else if (flags.oiled) {
    // A dark oil sheen at the bottom of the glass.
    ctx.fillStyle = 'rgba(122,90,32,0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, bodyY + 62, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass ribs and base.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, bodyY - 8);
  ctx.lineTo(cx - w / 2 + 8, bodyY + 66);
  ctx.moveTo(cx + w / 2, bodyY - 8);
  ctx.lineTo(cx + w / 2 - 8, bodyY + 66);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 30, bodyY + 66, 60, 10);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 6, bodyY + 76, 12, 8);
}

function drawCat(ctx, flags, time) {
  // Cushion first, then Bramble on it — or on the rug once fed.
  const cushionX = 1056;
  const cushionY = 560;
  ctx.fillStyle = '#7a5a8a';
  ctx.beginPath();
  ctx.ellipse(cushionX, cushionY, 92, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8f6aa8';
  ctx.beginPath();
  ctx.ellipse(cushionX, cushionY - 4, 92, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // The wick, revealed under the cushion once Bramble moves.
  if (flags.catFed && !flags.wick) {
    ctx.strokeStyle = PALETTE.wick;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cushionX - 26, cushionY - 22);
    ctx.quadraticCurveTo(cushionX, cushionY - 34, cushionX + 26, cushionY - 22);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242,211,138,0.9)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('something pale, folded neat', cushionX, cushionY - 40);
  }
  const onCushion = !flags.catFed;
  const cx = onCushion ? cushionX : 880;
  const cy = onCushion ? cushionY - 26 : 584;
  const breathe = 1 + Math.sin(time * 1.6) * 0.015;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(breathe, breathe);
  // Tail, curled round.
  ctx.strokeStyle = PALETTE.cat;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, 8);
  ctx.quadraticCurveTo(-72, 2, -64, -22 + Math.sin(time * 1.6) * 4);
  ctx.stroke();
  // Body: a loaf, grey with a pale belly.
  ctx.fillStyle = PALETTE.cat;
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.catBelly;
  ctx.beginPath();
  ctx.ellipse(6, 10, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with ears.
  ctx.fillStyle = PALETTE.cat;
  ctx.beginPath();
  ctx.moveTo(28, -18);
  ctx.lineTo(36, -44);
  ctx.lineTo(48, -22);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(52, -20);
  ctx.lineTo(62, -44);
  ctx.lineTo(70, -20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(48, -12, 24, 0, Math.PI * 2);
  ctx.fill();
  // Face: closed content eyes when fed, half-lidded guard eyes before.
  ctx.strokeStyle = PALETTE.catEye;
  ctx.lineWidth = 2;
  if (flags.catFed) {
    ctx.beginPath();
    ctx.arc(40, -14, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(56, -14, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.catEye;
    ellipse(ctx, 40, -14, 4, 5);
    ellipse(ctx, 56, -14, 4, 5);
    ctx.fillStyle = '#1d130c';
    ctx.fillRect(38, -16, 2, 5);
    ctx.fillRect(54, -16, 2, 5);
  }
  // Nose and whiskers.
  ctx.fillStyle = '#c97a8a';
  ctx.beginPath();
  ctx.moveTo(44, -6);
  ctx.lineTo(52, -6);
  ctx.lineTo(48, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,221,192,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(30, -8);
  ctx.lineTo(12, -12);
  ctx.moveTo(30, -4);
  ctx.lineTo(12, -2);
  ctx.moveTo(66, -8);
  ctx.lineTo(84, -12);
  ctx.moveTo(66, -4);
  ctx.lineTo(84, -2);
  ctx.stroke();
  ctx.restore();
}

function drawWren(ctx, wren, time) {
  const x = wren.x;
  const feetY = 600;
  const bob = wren.walking ? Math.abs(Math.sin(time * 11)) * 4 : Math.sin(time * 1.8) * 1.5;
  const lean = wren.walking ? (wren.facing === 1 ? 0.06 : -0.06) : 0;
  ctx.save();
  ctx.translate(x, feetY - bob);
  ctx.rotate(lean);
  ctx.scale(wren.facing, 1);
  // Boots.
  ctx.fillStyle = '#2e1d13';
  ctx.fillRect(-16, -16, 13, 16);
  ctx.fillRect(4, -16, 13, 16);
  // Coat: teal, flaring to the knees.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-24, -108);
  ctx.quadraticCurveTo(-30, -60, -26, -14);
  ctx.lineTo(26, -14);
  ctx.quadraticCurveTo(30, -60, 24, -108);
  ctx.quadraticCurveTo(0, -118, -24, -108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenCoatDark;
  ctx.fillRect(-4, -108, 8, 92);
  // Brass buttons.
  ctx.fillStyle = PALETTE.brassLight;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -92 + i * 16, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Belt.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-26, -52, 52, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-5, -52, 10, 8);
  // Arm reaching toward the lantern's side, holding nothing yet.
  ctx.strokeStyle = PALETTE.wrenCoat;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -96);
  ctx.quadraticCurveTo(34, -80, 30, -62);
  ctx.stroke();
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(30, -60, 6, 0, Math.PI * 2);
  ctx.fill();
  // Scarf: red, with a tail that flutters.
  ctx.fillStyle = PALETTE.wrenScarf;
  ctx.fillRect(-14, -122, 28, 12);
  const flutter = Math.sin(time * 3.2) * 4;
  ctx.beginPath();
  ctx.moveTo(-12, -114);
  ctx.quadraticCurveTo(-30, -100 + flutter, -34, -78 + flutter);
  ctx.lineTo(-22, -74 + flutter);
  ctx.quadraticCurveTo(-16, -96, -8, -112);
  ctx.closePath();
  ctx.fill();
  // Hair: dark brown, showing at the sides and in a bun behind the cap.
  ctx.fillStyle = PALETTE.wrenHair;
  ctx.beginPath();
  ctx.arc(-4, -156, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -140, 18.5, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(0, -140, 17, 0, Math.PI * 2);
  ctx.fill();
  // Brass cap, perched on top.
  ctx.fillStyle = PALETTE.wrenCap;
  ctx.beginPath();
  ctx.arc(0, -146, 15, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  ctx.fillRect(-15, -148, 30, 4);
  ctx.fillRect(2, -148, 18, 4);
  // Eye and a small determined smile.
  ctx.fillStyle = '#1d130c';
  ctx.beginPath();
  ctx.arc(8, -141, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(8, -132, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawMoths(ctx, moths, time) {
  ctx.fillStyle = PALETTE.moth;
  for (const m of moths) {
    const x = m.x + Math.sin(time * m.speed + m.phase) * 26;
    const y = m.y + Math.cos(time * m.speed * 0.8 + m.phase) * 16;
    const flap = Math.sin(time * 14 + m.phase) * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * m.speed + m.phase) * 0.4);
    ctx.beginPath();
    ctx.ellipse(-4, 0, 6, 3 + flap * 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(4, 0, 6, 3 - flap * 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHoverGlow(ctx, hoverId, time) {
  const h = hotspotById(hoverId);
  if (!h) return;
  const pulse = 0.5 + Math.sin(time * 4) * 0.18;
  ctx.save();
  ctx.strokeStyle = `rgba(242,211,138,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -time * 24;
  roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 14);
  ctx.stroke();
  ctx.restore();
}

/** Paint the whole scene for this frame. `world` holds flags, wren, moths, time, hover. */
export function drawScene(ctx, world) {
  const { flags, time } = world;
  drawWall(ctx);
  drawWindow(ctx, time, flags.lit);
  drawShelf(ctx, flags);
  drawDrawer(ctx, flags);
  drawCat(ctx, flags, time);
  drawLantern(ctx, flags, time);
  drawWren(ctx, world.wren, time);
  if (flags.lit) drawMoths(ctx, world.moths, time);
  // Dust motes drifting in the lantern light.
  ctx.fillStyle = flags.lit ? 'rgba(255,233,168,0.5)' : 'rgba(232,221,192,0.22)';
  for (const d of DUST) {
    const y = d.y + Math.sin(time * 0.4 + d.p) * 6;
    ctx.beginPath();
    ctx.arc(d.x, y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The warm wash of a lit lantern over the whole room.
  if (flags.lit) {
    const wash = ctx.createRadialGradient(640, 150, 40, 640, 300, 720);
    wash.addColorStop(0, 'rgba(255,179,71,0.20)');
    wash.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, FIELD.width, FIELD.sceneH);
  }
  // Vignette: the room's corners stay dusky.
  const vig = ctx.createRadialGradient(640, 300, 260, 640, 320, 760);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,12,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneH);
  if (world.hover) drawHoverGlow(ctx, world.hover, time);
}

/** One inventory icon, drawn in a square of `size` centred on (x, y). */
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 44;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -6, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(16, 4);
    ctx.moveTo(14, 14);
    ctx.lineTo(18, 10);
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-4, -12);
    ctx.lineTo(12, -8);
    ctx.lineTo(14, 10);
    ctx.lineTo(-2, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.lineTo(-4, -10);
    ctx.lineTo(4, -8);
    ctx.lineTo(-2, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(12, -12, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'oil') {
    drawOilCan(ctx, -22, -14, 1);
  } else if (id === 'honey') {
    ctx.fillStyle = PALETTE.honey;
    roundRect(ctx, -12, -8, 24, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#b97d12';
    ctx.fillRect(-14, -12, 28, 5);
    ctx.fillStyle = '#f7e3b0';
    ctx.fillRect(-6, -2, 7, 4);
  } else if (id === 'wick') {
    ctx.strokeStyle = PALETTE.wick;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.quadraticCurveTo(0, -14, 14, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, 12);
    ctx.quadraticCurveTo(0, -6, 10, 12);
    ctx.stroke();
  }
  ctx.restore();
}
