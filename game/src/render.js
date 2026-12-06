// The Last Light of Gull Rock — everything on screen.
// One frame: the scene's painted background, its characters, the hotspot
// sparkles and hover label, Pip walking, then the top bar, the dialogue
// box, the inventory strip and the ending. The stage is 1280x800 and the
// canvas is scaled to fit the window, so screenshots read the same anywhere.

import { STAGE_W, STAGE_H, rr, ellipse, drawCottage, drawLanternRoom, drawPip, drawMaro, drawMiso, ITEM_ICONS } from './art.js';
import { SCENE_COTTAGE, SCENE_LANTERN, ITEM_NAMES, ITEM_SHORT_NAMES, ITEM_BLURBS } from './state.js';
import { SCENES, INVENTORY_SLOTS, MUTE_BUTTON, RESTART_BUTTON } from './scenes.js';
import { INTRO, endingLines } from './story.js';

const FONT_TITLE = 'bold 44px Georgia, serif';
const FONT_BODY = '19px Georgia, serif';
const FONT_SMALL = '15px Georgia, serif';
const FONT_LABEL = 'bold 15px Georgia, serif';

export function drawFrame(ctx, state, ui, t) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  if (!state.started) {
    drawTitleScreen(ctx, t);
    return;
  }
  if (state.scene === SCENE_COTTAGE) drawCottage(ctx, t, state.flags);
  else drawLanternRoom(ctx, t, state.flags);
  drawCharacters(ctx, state, t);
  drawHotspotHints(ctx, state, ui, t);
  drawTopBar(ctx, state);
  if (state.dialogue) drawDialogue(ctx, state, ui);
  drawInventoryStrip(ctx, state, ui);
  if (ui.hoverLabel) drawHoverLabel(ctx, ui);
  if (state.flags.gameWon && state.scene === SCENE_LANTERN && !state.dialogue) {
    drawEnding(ctx, state, t);
  }
}

// ---- title ----------------------------------------------------------------

function drawTitleScreen(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, '#0d1c2e');
  sky.addColorStop(0.55, '#1b354e');
  sky.addColorStop(1, '#0a1624');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Stars and sea.
  ctx.fillStyle = 'rgba(220,235,255,0.8)';
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.2 + ((i * 13) % 10) / 16;
    ctx.fillRect((i * 173) % STAGE_W, (i * 97) % 360, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#10283e';
  ctx.fillRect(0, 560, STAGE_W, 240);
  // The lighthouse, big on the right — the game's silhouette.
  ctx.fillStyle = '#050d16';
  ctx.beginPath();
  ctx.moveTo(880, 560);
  ctx.lineTo(920, 560);
  ctx.lineTo(940, 180);
  ctx.lineTo(980, 180);
  ctx.lineTo(1000, 560);
  ctx.lineTo(1040, 560);
  ctx.lineTo(1040, 640);
  ctx.lineTo(880, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#050d16';
  ctx.fillRect(920, 140, 80, 44);
  // Its dark lamp, waiting.
  ctx.fillStyle = '#22384e';
  ellipse(ctx, 960, 162, 12, 12);
  ctx.fill();
  // The beam, faint and searching, because the lamp is dark.
  ctx.save();
  ctx.globalAlpha = 0.1 + Math.sin(t * 0.6) * 0.04;
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.moveTo(960, 162);
  ctx.lineTo(220, 60);
  ctx.lineTo(220, 260);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Title card.
  ctx.fillStyle = 'rgba(8,16,28,0.72)';
  rr(ctx, 90, 130, 700, 330, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  rr(ctx, 90, 130, 700, 330, 14);
  ctx.stroke();
  ctx.fillStyle = '#f4e2ae';
  ctx.font = FONT_TITLE;
  ctx.textAlign = 'left';
  ctx.fillText('The Last Light', 130, 205);
  ctx.fillText('of Gull Rock', 130, 258);
  ctx.fillStyle = '#cfe0ee';
  ctx.font = FONT_BODY;
  ctx.fillText('Gull Rock Lighthouse. The lamp has gone dark', 130, 312);
  ctx.fillText('on the stormiest night of the year.', 130, 340);
  ctx.fillText('Pip, the new keeper, must relight it before', 130, 368);
  ctx.fillText('the ships reach the rocks.', 130, 396);
  // Begin button.
  ctx.fillStyle = '#d9a441';
  rr(ctx, 130, 420, 220, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#33200f';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(INTRO.button, 240, 454);
  ctx.fillStyle = '#8fa8bf';
  ctx.font = FONT_SMALL;
  ctx.fillText('A point-and-click tale  ·  click to walk, talk and use  ·  Esc closes a conversation', 640, 700);
  ctx.textAlign = 'left';
}

// ---- scene ----------------------------------------------------------------

function drawCharacters(ctx, state, t) {
  const scene = SCENES[state.scene];
  if (state.scene === SCENE_COTTAGE) {
    if (scene.maroAt) drawMaro(ctx, scene.maroAt.x, scene.maroAt.y, t);
    if (scene.misoAt) drawMiso(ctx, scene.misoAt.x, scene.misoAt.y, t);
  }
  drawPip(ctx, state.pipX, state.pipY, state.pipFacing, state.pipWalking, t);
}

/** The little sparkles that mark hotspots as usable, plus the hover ring. */
function drawHotspotHints(ctx, state, ui, t) {
  const scene = SCENES[state.scene];
  for (const hs of scene.hotspots) {
    // Skip the oil can once Pip has oiled the drawer (it is gone).
    if (hs.id === 'oil-can' && state.flags.drawerOiled) continue;
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + hs.h / 2;
    const pulse = 0.55 + Math.sin(t * 2.4 + hs.x) * 0.3;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a8';
    const sx = cx + Math.sin(t * 1.3 + hs.y) * 4;
    const sy = cy + Math.cos(t * 1.7 + hs.x) * 4;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 9);
    ctx.quadraticCurveTo(sx, sy, sx + 9, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + 9);
    ctx.quadraticCurveTo(sx, sy, sx - 9, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - 9);
    ctx.fill();
    ctx.restore();
    if (ui.hoverHotspot === hs) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,168,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, hs.x - 6, hs.y - 6, hs.w + 12, hs.h + 12, 10);
      ctx.stroke();
      ctx.restore();
    }
    // Always-on label chips for the puzzle hotspots, so the scene reads as
    // a point-and-click game even before the mouse moves: the cover shows
    // three usable-looking hotspots at a glance.
    const tag = HOTSPOT_TAGS[hs.id];
    if (tag) drawHotspotTag(ctx, hs, tag);
  }
}

/** Short labels for the puzzle hotspots, drawn as persistent chips. */
const HOTSPOT_TAGS = {
  drawer: 'Drawer',
  maro: 'Old Maro',
  door: 'Lantern door',
  lamp: 'Great lamp',
  ships: 'Ships',
  stairs: 'Stairs down',
};

function drawHotspotTag(ctx, hs, label) {
  ctx.save();
  ctx.font = 'bold 12px Georgia, serif';
  const w = ctx.measureText(label).width + 16;
  const cx = hs.x + hs.w / 2;
  const x = Math.min(Math.max(cx - w / 2, 8), STAGE_W - w - 8);
  const y = hs.y - 28;
  ctx.fillStyle = 'rgba(10,18,30,0.85)';
  rr(ctx, x, y, w, 20, 6);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, 20, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 14);
  ctx.textAlign = 'left';
  ctx.restore();
}

// ---- chrome ---------------------------------------------------------------

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(10,18,30,0.82)';
  ctx.fillRect(0, 0, STAGE_W, 58);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, 58, STAGE_W, 3);
  const scene = SCENES[state.scene];
  ctx.fillStyle = '#f4e2ae';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Last Light of Gull Rock', 24, 37);
  ctx.fillStyle = '#cfe0ee';
  ctx.font = FONT_BODY;
  ctx.fillText(`${scene.name}  —  ${state.objective}`, 400, 37);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fa8bf';
  ctx.font = FONT_SMALL;
  ctx.fillText(state.flags.lampLit ? 'The lamp burns' : 'The lamp is dark', STAGE_W - 24, 37);
  ctx.textAlign = 'left';
}

function drawHoverLabel(ctx, ui) {
  const label = ui.hoverLabel;
  ctx.font = FONT_LABEL;
  const w = ctx.measureText(label).width + 24;
  const x = Math.min(Math.max(ui.mouseX + 18, 8), STAGE_W - w - 8);
  const y = Math.min(ui.mouseY - 14, STAGE_H - 40);
  ctx.fillStyle = 'rgba(10,18,30,0.9)';
  rr(ctx, x, y - 22, w, 30, 6);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.5;
  rr(ctx, x, y - 22, w, 30, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x + 12, y);
}

function drawDialogue(ctx, state, ui) {
  const d = state.dialogue;
  const boxX = 140;
  // In the lantern room Pip stands at y 640, so a box at the usual height
  // (560) would hide him almost entirely; up here it hangs in the open sky
  // and both Pip and the lamp stay visible.
  const boxY = state.scene === SCENE_LANTERN ? 90 : 560;
  const boxW = 1000;
  const boxH = d.choices ? 150 : 118;
  ctx.fillStyle = 'rgba(16,12,6,0.92)';
  rr(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  rr(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.stroke();
  // Speaker tag.
  ctx.fillStyle = '#d9a441';
  rr(ctx, boxX + 18, boxY - 16, 110, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#33200f';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(d.speaker, boxX + 73, boxY + 6);
  ctx.textAlign = 'left';
  // Wrapped text.
  ctx.fillStyle = '#f4ead2';
  ctx.font = FONT_BODY;
  const lines = wrapText(ctx, d.text, boxW - 48);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, boxX + 24, boxY + 42 + i * 26));
  if (!d.choices) {
    ctx.fillStyle = '#8fa8bf';
    ctx.font = FONT_SMALL;
    ctx.textAlign = 'right';
    ctx.fillText('click to continue  ·  Esc', boxX + boxW - 18, boxY + boxH - 12);
    ctx.textAlign = 'left';
  } else {
    // Choice buttons.
    let cx = boxX + 24;
    const cy = boxY + 92;
    d.choices.forEach((choice, i) => {
      ctx.font = 'bold 16px Georgia, serif';
      const w = ctx.measureText(choice.label).width + 28;
      const hovered = ui.hoverChoice === i;
      ctx.fillStyle = hovered ? '#e8bc55' : '#3a2c14';
      rr(ctx, cx, cy, w, 38, 8);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.5;
      rr(ctx, cx, cy, w, 38, 8);
      ctx.stroke();
      ctx.fillStyle = hovered ? '#33200f' : '#ffe9a8';
      ctx.fillText(choice.label, cx + 14, cy + 24);
      choice._x = cx;
      choice._y = cy;
      choice._w = w;
      choice._h = 38;
      cx += w + 12;
    });
  }
}

function drawInventoryStrip(ctx, state, ui) {
  ctx.fillStyle = 'rgba(10,18,30,0.88)';
  ctx.fillRect(0, 716, STAGE_W, 84);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, 716, STAGE_W, 2);
  ctx.fillStyle = '#cfe0ee';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', 24, 742);
  ctx.font = FONT_SMALL;
  ctx.fillStyle = '#8fa8bf';
  ctx.fillText(state.selectedItem ? `Using: ${ITEM_NAMES[state.selectedItem]} — click a thing in the scene` : 'Click an object to pick it up, then click where to use it', 24, 766);
  INVENTORY_SLOTS.forEach((slot, i) => {
    const item = state.inventory[i];
    const selected = item && state.selectedItem === item;
    const hovered = ui.hoverSlot === i;
    ctx.fillStyle = selected ? '#5a4318' : hovered ? '#22344a' : '#16222f';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd977' : '#4a5a6a';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    if (item) {
      ITEM_ICONS[item](ctx, slot.x + slot.w / 2, slot.y + slot.h / 2, 1.15);
      ctx.fillStyle = '#cfe0ee';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_SHORT_NAMES[item], slot.x + slot.w / 2, slot.y + slot.h - 6);
      ctx.textAlign = 'left';
    }
  });
  // Mute + restart: two visibly separate buttons with a gap between them.
  // Restart shows "Sure?" while armed — the second click confirms.
  const overMute = ui.mouseX >= MUTE_BUTTON.x && ui.mouseX <= MUTE_BUTTON.x + MUTE_BUTTON.w && ui.mouseY >= MUTE_BUTTON.y && ui.mouseY <= MUTE_BUTTON.y + MUTE_BUTTON.h;
  const overRestart = ui.mouseX >= RESTART_BUTTON.x && ui.mouseX <= RESTART_BUTTON.x + RESTART_BUTTON.w && ui.mouseY >= RESTART_BUTTON.y && ui.mouseY <= RESTART_BUTTON.y + RESTART_BUTTON.h;
  drawCornerButton(ctx, MUTE_BUTTON, ui.muted ? 'Muted' : 'Sound', overMute, false);
  drawCornerButton(ctx, RESTART_BUTTON, ui.restartArmed ? 'Sure?' : 'Restart', overRestart, ui.restartArmed);
}

function drawCornerButton(ctx, rect, label, hovered, armed) {
  ctx.fillStyle = armed ? '#5a2a1a' : hovered ? '#22344a' : '#16222f';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.strokeStyle = armed ? '#e07840' : '#4a5a6a';
  ctx.lineWidth = armed ? 2.5 : 1.5;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.stroke();
  ctx.fillStyle = armed ? '#ffb08a' : '#cfe0ee';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
  ctx.textAlign = 'left';
}

function drawEnding(ctx, state, t) {
  const e = endingLines(state);
  const a = Math.min(1, (t - state.litAt) * 0.4 + 0.25);
  ctx.save();
  ctx.globalAlpha = Math.min(0.58, a);
  ctx.fillStyle = '#08101c';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = Math.min(1, a);
  ctx.fillStyle = '#f4e2ae';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(e.title, STAGE_W / 2, 300);
  ctx.fillStyle = '#cfe0ee';
  ctx.font = '23px Georgia, serif';
  ctx.fillText('Out on the water, three ships turn for home.', STAGE_W / 2, 360);
  ctx.fillText('From below, Maro calls up the stairs: \u201cThat\u2019s my Pip!\u201d', STAGE_W / 2, 394);
  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(e.foot, STAGE_W / 2, 470);
  ctx.fillStyle = '#8fa8bf';
  ctx.font = FONT_SMALL;
  ctx.fillText('Click anywhere to play again', STAGE_W / 2, 540);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}
