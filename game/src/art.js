// The Last Light of Gull Rock — all the art, drawn in code.
// No image is borrowed: every wall, character and prop is painted here with
// canvas paths, in one warm dusk palette. Characters read by silhouette:
// Pip is small, yellow and round-hatted; Maro is tall, bearded and navy;
// Miso is a curled orange comma on the rug.

export const STAGE_W = 1280;
export const STAGE_H = 800;

// ---- small helpers -------------------------------------------------------

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function brush(ctx, x, y, w, h, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// ---- the cottage ---------------------------------------------------------

/** Paint the keeper's cottage: warm walls, a round storm window as the
 *  focal point, wooden floor, rug, workbench, drawer cabinet and door. */
export function drawCottage(ctx, t, flags) {
  // Walls: warm amber dusk.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#7a4a28');
  wall.addColorStop(0.55, '#8a5a30');
  wall.addColorStop(1, '#6b3f22');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_W, 560);

  // Painterly wall strokes.
  for (let i = 0; i < 26; i++) {
    const y = 30 + ((i * 67) % 480);
    brush(ctx, (i * 173) % 1200, y, 90 + ((i * 37) % 80), 7, i % 2 ? '#a06a38' : '#5d3620', 0.16);
  }

  // Timber beams.
  ctx.fillStyle = '#4a2c16';
  ctx.fillRect(0, 96, STAGE_W, 14);
  ctx.fillRect(0, 300, STAGE_W, 10);
  ctx.fillRect(210, 0, 16, 560);
  ctx.fillRect(1050, 0, 16, 560);

  drawStormWindow(ctx, t, flags.lampLit);

  // Floor: wide planks.
  const floor = ctx.createLinearGradient(0, 560, 0, STAGE_H);
  floor.addColorStop(0, '#5b3a20');
  floor.addColorStop(1, '#3d2716');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, STAGE_W, 240);
  ctx.strokeStyle = 'rgba(30,18,8,0.55)';
  ctx.lineWidth = 3;
  for (let y = 596; y < STAGE_H; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_W, y);
    ctx.stroke();
  }

  // Rug under the cat: deep red oval with a gold ring.
  ctx.fillStyle = '#8e2f26';
  ellipse(ctx, 470, 668, 190, 52);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ellipse(ctx, 470, 668, 168, 42);
  ctx.stroke();

  drawDrawerCabinet(ctx, flags);
  drawWorkbench(ctx, flags);
  drawLanternDoor(ctx, flags);
  drawFireplace(ctx, t);
}

/** The round window: the scene's focal point. Storm sea, a lighthouse on
 *  the rocks, and — once the lamp burns — a gold beam sweeping the water. */
export function drawStormWindow(ctx, t, lampLit) {
  const cx = 640;
  const cy = 210;
  const r = 128;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#1d3247');
  sky.addColorStop(0.6, '#2c4a63');
  sky.addColorStop(1, '#0e1e2e');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Rain streaks.
  ctx.strokeStyle = 'rgba(180,210,235,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = cx - r + ((i * 41 + t * 90) % (r * 2));
    const y = cy - r + ((i * 53) % (r * 2));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
  // Sea.
  ctx.fillStyle = '#16324a';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 40);
  for (let x = -r; x <= r; x += 16) {
    ctx.lineTo(cx + x, cy + 44 + Math.sin(x * 0.09 + t * 2.2) * 7);
  }
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - r, cy + r);
  ctx.closePath();
  ctx.fill();
  // The lighthouse on its rock, far across the water.
  ctx.fillStyle = '#0a141f';
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + 96);
  ctx.lineTo(cx - 44, cy + 96);
  ctx.lineTo(cx - 40, cy + 18);
  ctx.lineTo(cx - 30, cy + 18);
  ctx.lineTo(cx - 26, cy + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a141f';
  ctx.fillRect(cx - 46, cy + 8, 22, 12);
  if (lampLit) {
    // The lit lamp throws a beam across the window's sea.
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#ffd977';
    ctx.beginPath();
    ctx.moveTo(cx - 35, cy + 12);
    ctx.lineTo(cx + r, cy - 30 + Math.sin(t * 0.7) * 26);
    ctx.lineTo(cx + r, cy + 60 + Math.sin(t * 0.7) * 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ellipse(ctx, cx - 35, cy + 12, 9, 9);
    ctx.fill();
  } else {
    ctx.fillStyle = '#22384e';
    ellipse(ctx, cx - 35, cy + 12, 7, 7);
    ctx.fill();
  }
  // Three little ships waiting on the light.
  ctx.fillStyle = lampLit ? '#d8b25e' : '#0c1826';
  for (let i = 0; i < 3; i++) {
    const sx = cx - 96 + i * 78 + Math.sin(t * 0.8 + i * 2) * 5;
    const sy = cy + 78 + Math.cos(t * 1.1 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(sx - 12, sy);
    ctx.lineTo(sx + 12, sy);
    ctx.lineTo(sx + 7, sy + 8);
    ctx.lineTo(sx - 7, sy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 2, sy - 12, 3, 12);
  }
  ctx.restore();
  // Window frame and crossbars.
  ctx.strokeStyle = '#3a2110';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // Warm glow spilling from the room onto the glass when lit.
  if (lampLit) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawDrawerCabinet(ctx, flags) {
  // Tall cabinet, left wall.
  ctx.fillStyle = '#4e2f18';
  rr(ctx, 60, 300, 150, 260, 10);
  ctx.fill();
  ctx.fillStyle = '#5f3a1e';
  rr(ctx, 70, 310, 130, 240, 8);
  ctx.fill();
  // Three drawers; the top one is the stuck one.
  for (let i = 0; i < 3; i++) {
    const y = 322 + i * 74;
    ctx.fillStyle = i === 0 && flags.drawerOpen ? '#7d4f28' : '#6b4423';
    rr(ctx, 82, y, 106, 60, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,4,0.5)';
    ctx.lineWidth = 2;
    rr(ctx, 82, y, 106, 60, 6);
    ctx.stroke();
    // Knob.
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, 135, y + 30, 8, 8);
    ctx.fill();
  }
  if (flags.drawerOpen) {
    // Open drawer: dark inside, brass key glinting — until taken.
    ctx.fillStyle = '#2c1a0c';
    rr(ctx, 82, 322, 106, 60, 6);
    ctx.fill();
    if (!flags.keyTaken) {
      ctx.save();
      ctx.translate(135, 352);
      ctx.rotate(-0.5);
      drawBrassKeyIcon(ctx, 0, 0, 1.4);
      ctx.restore();
    }
  }
}

function drawWorkbench(ctx, flags) {
  // Workbench along the right wall, with the oil can on it.
  ctx.fillStyle = '#54341c';
  ctx.fillRect(1066, 470, 214, 18);
  ctx.fillStyle = '#402812';
  ctx.fillRect(1078, 488, 14, 72);
  ctx.fillRect(1254, 488, 14, 72);
  // Tools and jars on the bench.
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(1090, 442, 60, 28);
  ctx.fillStyle = '#3f6d5e';
  ellipse(ctx, 1180, 452, 16, 18);
  ctx.fill();
  ctx.fillStyle = '#8a6a3a';
  ellipse(ctx, 1228, 450, 14, 20);
  ctx.fill();
  if (!flags.drawerOiled) {
    drawOilCanIcon(ctx, 1130, 428, 1.15);
  }
}

function drawLanternDoor(ctx, flags) {
  // The tall door to the lantern room, far right.
  const open = flags.doorUnlocked;
  ctx.fillStyle = '#33200f';
  rr(ctx, 940, 180, 110, 380, 8);
  ctx.fill();
  ctx.fillStyle = open ? '#5a3a1c' : '#4a2c14';
  rr(ctx, 950, 190, 90, 360, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,4,0.6)';
  ctx.lineWidth = 3;
  rr(ctx, 950, 190, 90, 360, 6);
  ctx.stroke();
  // Panels.
  ctx.strokeStyle = 'rgba(20,10,4,0.45)';
  ctx.strokeRect(966, 210, 58, 120);
  ctx.strokeRect(966, 350, 58, 120);
  // Brass keyhole and knob.
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 1022, 380, 7, 7);
  ctx.fill();
  ctx.fillRect(1019, 380, 6, 12);
  ellipse(ctx, 962, 380, 9, 9);
  ctx.fill();
  // A small sign above the door.
  ctx.fillStyle = '#e8d9b0';
  rr(ctx, 934, 152, 122, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#33200f';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN ROOM', 995, 167);
  if (open) {
    // Warm light spills from the open doorway.
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffd977';
    ctx.beginPath();
    ctx.moveTo(950, 190);
    ctx.lineTo(1040, 190);
    ctx.lineTo(1080, 560);
    ctx.lineTo(920, 560);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawFireplace(ctx, t) {
  // Small hearth, far left, with a sleepy fire.
  ctx.fillStyle = '#3a2110';
  rr(ctx, 236, 420, 90, 140, 8);
  ctx.fill();
  ctx.fillStyle = '#1c0f06';
  rr(ctx, 252, 470, 58, 90, 6);
  ctx.fill();
  const flick = 0.75 + Math.sin(t * 7) * 0.12 + Math.sin(t * 13) * 0.08;
  ctx.save();
  ctx.globalAlpha = flick;
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(281, 552);
  ctx.quadraticCurveTo(262, 512, 281, 492);
  ctx.quadraticCurveTo(300, 512, 281, 552);
  ctx.fill();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.moveTo(281, 552);
  ctx.quadraticCurveTo(270, 528, 281, 514);
  ctx.quadraticCurveTo(292, 528, 281, 552);
  ctx.fill();
  ctx.restore();
}

// ---- the lantern room ----------------------------------------------------

/** Paint the top of the lighthouse: the great lamp under a glass dome,
 *  the sea all around, and the beam when the lamp burns. */
export function drawLanternRoom(ctx, t, flags) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, '#0d1c2e');
  sky.addColorStop(0.6, '#1b354e');
  sky.addColorStop(1, '#0a1624');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Stars.
  ctx.fillStyle = 'rgba(220,235,255,0.8)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % STAGE_W;
    const y = (i * 97) % 300;
    ctx.globalAlpha = 0.25 + ((i * 13) % 10) / 16;
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
  // Sea horizon.
  ctx.fillStyle = '#10283e';
  ctx.fillRect(0, 470, STAGE_W, 330);
  ctx.strokeStyle = 'rgba(140,190,230,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 500 + i * 46;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_W; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 1.4 + i) * 5);
    }
    ctx.stroke();
  }
  // The three ships, turning home once the lamp burns.
  for (let i = 0; i < 3; i++) {
    const sx = 180 + i * 420 + (flags.lampLit ? Math.sin(t * 0.5 + i) * 14 : 0);
    const sy = 540 + i * 44;
    ctx.fillStyle = flags.lampLit ? '#e8c97a' : '#0a141f';
    ctx.beginPath();
    ctx.moveTo(sx - 26, sy);
    ctx.lineTo(sx + 26, sy);
    ctx.lineTo(sx + 16, sy + 14);
    ctx.lineTo(sx - 16, sy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 3, sy - 26, 5, 26);
    ctx.fillStyle = flags.lampLit ? '#f4e2ae' : '#0a141f';
    ctx.beginPath();
    ctx.moveTo(sx + 2, sy - 26);
    ctx.lineTo(sx + 24, sy - 6);
    ctx.lineTo(sx + 2, sy - 6);
    ctx.closePath();
    ctx.fill();
  }
  // The lamp platform.
  ctx.fillStyle = '#23384e';
  ctx.fillRect(430, 640, 420, 30);
  ctx.fillStyle = '#1a2c3e';
  ctx.fillRect(400, 670, 480, 130);
  // Brass railing posts.
  ctx.fillStyle = '#8a6a2f';
  for (let x = 420; x <= 860; x += 55) ctx.fillRect(x, 600, 8, 42);
  ctx.fillRect(412, 596, 456, 8);

  drawStaircase(ctx);

  drawGreatLamp(ctx, t, flags.lampLit);
}

/** The stairs back down: six wooden treads descending to the tower's right
 *  edge, with a brass rail — the way back to the cottage, drawn, not hidden. */
export function drawStaircase(ctx) {
  // A dark slot in the floor where the stairs drop away.
  ctx.fillStyle = '#0a1624';
  ctx.beginPath();
  ctx.moveTo(1112, 560);
  ctx.lineTo(1248, 560);
  ctx.lineTo(1248, 716);
  ctx.lineTo(1112, 700);
  ctx.closePath();
  ctx.fill();
  // Six treads, each a plank stepping down to the right.
  for (let i = 0; i < 6; i++) {
    const x = 1120 + i * 20;
    const y = 562 + i * 23;
    const w = 120 - i * 20;
    ctx.fillStyle = i % 2 ? '#5a3a1c' : '#6b4a28';
    ctx.fillRect(x, y, w, 11);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x, y, w, 2);
  }
  // Brass handrail, following the steps down.
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1122, 548);
  ctx.lineTo(1240, 664);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(1120 + i * 20, 556 + i * 23, 4, 16);
  }
  // A small sign over the stairwell.
  ctx.fillStyle = '#e8d9b0';
  rr(ctx, 1130, 508, 84, 20, 4);
  ctx.fill();
  ctx.fillStyle = '#33200f';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN', 1172, 523);
  ctx.textAlign = 'left';
}

/** The great lamp itself: brass base, glass lens, and the beam. */
export function drawGreatLamp(ctx, t, lit) {
  const cx = 640;
  const cy = 470;
  if (lit) {
    // The beam sweeps the sky, slowly.
    const ang = Math.sin(t * 0.45) * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255,220,130,0.85)');
    beam.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(640, -120);
    ctx.lineTo(640, 120);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Warm halo around the lens.
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 220);
    halo.addColorStop(0, 'rgba(255,214,120,0.5)');
    halo.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = halo;
    ellipse(ctx, cx, cy, 220, 220);
    ctx.fill();
  }
  // Brass base.
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, cx - 70, cy + 90, 140, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#a8843c';
  rr(ctx, cx - 52, cy + 62, 104, 34, 8);
  ctx.fill();
  // Glass lens: a tall faceted dome.
  const glass = ctx.createLinearGradient(cx - 60, 0, cx + 60, 0);
  if (lit) {
    glass.addColorStop(0, 'rgba(255,236,170,0.95)');
    glass.addColorStop(0.5, 'rgba(255,214,120,0.98)');
    glass.addColorStop(1, 'rgba(255,236,170,0.95)');
  } else {
    glass.addColorStop(0, 'rgba(120,150,180,0.5)');
    glass.addColorStop(0.5, 'rgba(170,195,220,0.65)');
    glass.addColorStop(1, 'rgba(120,150,180,0.5)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + 62);
  ctx.quadraticCurveTo(cx - 66, cy - 60, cx, cy - 96);
  ctx.quadraticCurveTo(cx + 66, cy - 60, cx + 58, cy + 62);
  ctx.closePath();
  ctx.fill();
  // Lens ribs.
  ctx.strokeStyle = lit ? 'rgba(160,110,30,0.7)' : 'rgba(40,60,80,0.7)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 22, cy + 62);
    ctx.quadraticCurveTo(cx + i * 26, cy - 50, cx + i * 6, cy - 92);
    ctx.stroke();
  }
  // Brass cap and finial.
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, cx - 34, cy - 112, 68, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, cx, cy - 118, 8, 10);
  ctx.fill();
  // The wick flame when lit.
  if (lit) {
    const fl = 1 + Math.sin(t * 9) * 0.12;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 40);
    ctx.quadraticCurveTo(cx - 14 * fl, cy + 8, cx, cy - 22 * fl);
    ctx.quadraticCurveTo(cx + 14 * fl, cy + 8, cx, cy + 40);
    ctx.fill();
  }
}

// ---- characters ----------------------------------------------------------

/** Pip: small, yellow raincoat, red scarf, round hat. Walks with a bob. */
export function drawPip(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t * 14) * 3 : Math.sin(t * 2) * 1;
  const legSwing = walking ? Math.sin(t * 14) * 7 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // Legs and boots.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-12 + legSwing, -26, 9, 26);
  ctx.fillRect(3 - legSwing, -26, 9, 26);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-14 + legSwing, -6, 13, 7);
  ctx.fillRect(1 - legSwing, -6, 13, 7);
  // Yellow raincoat.
  ctx.fillStyle = '#f2c531';
  ctx.beginPath();
  ctx.moveTo(-20, -78);
  ctx.quadraticCurveTo(-26, -40, -20, -24);
  ctx.lineTo(20, -24);
  ctx.quadraticCurveTo(26, -40, 20, -78);
  ctx.quadraticCurveTo(0, -88, -20, -78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c89a1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -80);
  ctx.lineTo(0, -26);
  ctx.stroke();
  // Buttons.
  ctx.fillStyle = '#8a6a10';
  ellipse(ctx, 0, -62, 3, 3);
  ctx.fill();
  ellipse(ctx, 0, -46, 3, 3);
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-12, -84, 24, 9);
  ctx.beginPath();
  ctx.moveTo(10, -82);
  ctx.quadraticCurveTo(30, -78 + Math.sin(t * 5) * 4, 34, -70);
  ctx.lineTo(30, -64);
  ctx.quadraticCurveTo(16, -72, 8, -74);
  ctx.closePath();
  ctx.fill();
  // Head and round hat.
  ctx.fillStyle = '#f2c9a0';
  ellipse(ctx, 0, -96, 15, 15);
  ctx.fill();
  ctx.fillStyle = '#f2c531';
  ctx.beginPath();
  ctx.arc(0, -104, 17, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-22, -106, 44, 5);
  // Eyes.
  ctx.fillStyle = '#222';
  ellipse(ctx, -5, -97, 2, 3);
  ctx.fill();
  ellipse(ctx, 6, -97, 2, 3);
  ctx.fill();
  ctx.restore();
}

/** Maro: tall, navy coat, long white beard, a lantern in one hand. */
export function drawMaro(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // Boots and long navy coat.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-16, -8, 14, 8);
  ctx.fillRect(4, -8, 14, 8);
  ctx.fillStyle = '#274060';
  ctx.beginPath();
  ctx.moveTo(-30, -128);
  ctx.quadraticCurveTo(-36, -50, -28, -8);
  ctx.lineTo(28, -8);
  ctx.quadraticCurveTo(36, -50, 30, -128);
  ctx.quadraticCurveTo(0, -140, -30, -128);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and belt.
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 0, -104, 4, 4);
  ctx.fill();
  ellipse(ctx, 0, -82, 4, 4);
  ctx.fill();
  ctx.fillRect(-28, -58, 56, 8);
  // Arms: one holds a lantern.
  ctx.strokeStyle = '#274060';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -118);
  ctx.lineTo(-44, -84);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, -118);
  ctx.lineTo(46, -92);
  ctx.stroke();
  // The lantern, glowing warm.
  ctx.save();
  ctx.translate(50, -78);
  ctx.fillStyle = 'rgba(255,200,100,0.35)';
  ellipse(ctx, 0, 0, 26, 26);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(-9, -16, 18, 26);
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(-6, -12, 12, 18);
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(-11, -20, 22, 5);
  ctx.fillRect(-11, 10, 22, 4);
  ctx.restore();
  // Head, white beard, flat cap.
  ctx.fillStyle = '#eec39a';
  ellipse(ctx, 0, -146, 17, 17);
  ctx.fill();
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath();
  ctx.moveTo(-15, -138);
  ctx.quadraticCurveTo(-18, -104, 0, -98);
  ctx.quadraticCurveTo(18, -104, 15, -138);
  ctx.quadraticCurveTo(8, -130, 0, -130);
  ctx.quadraticCurveTo(-8, -130, -15, -138);
  ctx.closePath();
  ctx.fill();
  // Moustache and eyes.
  ctx.fillStyle = '#f4f1e8';
  ellipse(ctx, 0, -136, 10, 4);
  ctx.fill();
  ctx.fillStyle = '#222';
  ellipse(ctx, -6, -148, 2, 3);
  ctx.fill();
  ellipse(ctx, 6, -148, 2, 3);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#1d2f45';
  ctx.beginPath();
  ctx.arc(0, -158, 18, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-20, -160, 40, 4);
  ctx.restore();
}

/** Miso: a curled orange cat, asleep on the rug. */
export function drawMiso(ctx, x, y, t) {
  const breathe = Math.sin(t * 1.6) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // Tail curled around the body.
  ctx.strokeStyle = '#d97b2f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0.4, Math.PI * 1.6);
  ctx.stroke();
  // Body: a curled comma.
  ctx.fillStyle = '#e08a3a';
  ellipse(ctx, 0, -2 + breathe * 0.4, 34, 20);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#b35f1e';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 12 - 4, -18);
    ctx.lineTo(i * 12 + 2, -8);
    ctx.stroke();
  }
  // Head resting on paws.
  ctx.fillStyle = '#e08a3a';
  ellipse(ctx, 30, -8, 16, 13);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(20, -18);
  ctx.lineTo(24, -28);
  ctx.lineTo(30, -19);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(34, -20);
  ctx.lineTo(40, -28);
  ctx.lineTo(43, -18);
  ctx.closePath();
  ctx.fill();
  // Closed eye and nose.
  ctx.strokeStyle = '#5a3210';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(32, -8, 3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#c65a6e';
  ellipse(ctx, 44, -6, 3, 2);
  ctx.fill();
  ctx.restore();
}

// ---- inventory icons -----------------------------------------------------

/** Oil can: small red can with a spout. Drawn at (x, y), scaled by s. */
export function drawOilCanIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#b03a2e';
  rr(ctx, -14, -12, 26, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#8e2a20';
  ctx.fillRect(-14, 4, 26, 8);
  // Spout.
  ctx.strokeStyle = '#7a7d84';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.lineTo(24, -20);
  ctx.stroke();
  // Handle and cap.
  ctx.strokeStyle = '#7a7d84';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-2, -14, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 2, -12, 4, 3);
  ctx.fill();
  ctx.restore();
}

/** Brass key: bow, shaft, teeth. */
export function drawBrassKeyIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-12, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 8);
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 8);
  ctx.stroke();
  ctx.fillStyle = '#f4d488';
  ellipse(ctx, -12, 0, 3, 3);
  ctx.fill();
  ctx.restore();
}

/** Flint striker: a grey flint shard and a steel striker, crossed. */
export function drawFlintIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6b7280';
  ctx.beginPath();
  ctx.moveTo(-14, 8);
  ctx.lineTo(-4, -12);
  ctx.lineTo(10, -8);
  ctx.lineTo(12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c8ccd2';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(14, 10);
  ctx.stroke();
  // A spark.
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(19, -12);
  ctx.lineTo(21, -5);
  ctx.lineTo(26, -8);
  ctx.lineTo(22, -2);
  ctx.lineTo(24, 4);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const ITEM_ICONS = {
  'oil-can': drawOilCanIcon,
  'brass-key': drawBrassKeyIcon,
  'flint-striker': drawFlintIcon,
};
