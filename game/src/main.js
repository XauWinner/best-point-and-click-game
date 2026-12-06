// The Last Light of Gull Rock — boot and the frame loop.
// Wires the canvas, the input and the renderer together, and keeps one
// requestAnimationFrame ticking: walk Pip, age the sparks, repaint.

import { createGameState, refreshObjective } from './state.js';
import { drawFrame } from './render.js';
import { createUi, toStage, onPointerMove, onPointerDown, onKeyDown, updateWalking } from './input.js';
import { applyShot } from './shots.js';
import { MUTE_BUTTON, RESTART_BUTTON } from './scenes.js';
import { STAGE_W, STAGE_H } from './art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = createGameState();
let ui = createUi();
let lastTime = performance.now();

/** Start the night over from the title screen. */
function restartGame() {
  state = createGameState();
  ui = createUi();
  state.started = true;
  refreshObjective(state);
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  canvas.style.width = `${Math.floor(STAGE_W * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE_H * scale)}px`;
}

function announce(line) {
  if (statusEl) statusEl.textContent = line;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;
  updateWalking(state, ui, dt);
  drawFrame(ctx, state, ui, t);
  if (state.dialogue) announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointermove', (e) => {
  const p = toStage(canvas, e.clientX, e.clientY);
  onPointerMove(state, ui, p.x, p.y);
  updateCursor();
});

canvas.addEventListener('pointerdown', (e) => {
  const p = toStage(canvas, e.clientX, e.clientY);
  onPointerDown(state, ui, p.x, p.y, restartGame);
  updateCursor();
});

/** The cursor is a pointer only where a click answers back: a hotspot, an
 *  inventory item, a dialogue choice, the corner buttons, or the Begin
 *  button — default everywhere else, so it says what is clickable. */
function updateCursor() {
  const overHotspot = ui.hoverHotspot !== null;
  const overItem = ui.hoverSlot >= 0 && !!state.inventory[ui.hoverSlot];
  const overChoice = ui.hoverChoice >= 0;
  const overCorner = (ui.mouseX >= MUTE_BUTTON.x && ui.mouseX <= MUTE_BUTTON.x + MUTE_BUTTON.w && ui.mouseY >= MUTE_BUTTON.y && ui.mouseY <= MUTE_BUTTON.y + MUTE_BUTTON.h)
    || (ui.mouseX >= RESTART_BUTTON.x && ui.mouseX <= RESTART_BUTTON.x + RESTART_BUTTON.w && ui.mouseY >= RESTART_BUTTON.y && ui.mouseY <= RESTART_BUTTON.y + RESTART_BUTTON.h);
  const overDialogue = !!state.dialogue;
  const overBegin = !state.started && ui.mouseX >= 130 && ui.mouseX <= 350 && ui.mouseY >= 420 && ui.mouseY <= 472;
  canvas.style.cursor = (overHotspot || overItem || overChoice || overCorner || overDialogue || overBegin) ? 'pointer' : 'default';
}

window.addEventListener('keydown', (e) => {
  onKeyDown(state, ui, e.key, restartGame);
});

window.addEventListener('resize', fitCanvas);

// A ?shot= query jumps to a real game state for the maker's screenshots.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(state, shot);

fitCanvas();
refreshObjective(state);
requestAnimationFrame(frame);

// A handle for the maker's own play-tests: read-only state, nothing more.
window.__pip = {
  get state() { return state; },
  get ui() { return ui; },
};
