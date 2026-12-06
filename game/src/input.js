// The Last Light of Gull Rock — mouse, keyboard and the cursor's voice.
// Clicking a hotspot walks Pip there at once and then acts; hovering a
// hotspot or an inventory item tells the player what the click will do,
// so the cursor always answers back. Clicking the dialogue box advances it.

import { hotspotAt, inventorySlotAt, INVENTORY_SLOTS, MUTE_BUTTON, RESTART_BUTTON } from './scenes.js';
import { clickHotspot, useItemOn, takeKeyFromDrawer } from './story.js';
import { ITEM_BLURBS, ITEM_NAMES } from './state.js';
import { sfx, toggleMute } from './audio.js';
import { STAGE_W, STAGE_H } from './art.js';

/** The UI's own state: mouse position, what is hovered, what is chosen. */
export function createUi() {
  return {
    mouseX: 0,
    mouseY: 0,
    hoverHotspot: null,
    hoverSlot: -1,
    hoverChoice: -1,
    hoverLabel: null,
    muted: false,
    // Restart needs a second click to confirm, so a misclick can't wipe progress.
    restartArmed: false,
    restartArmedAt: 0,
    // Where Pip is walking to, and what to do when he arrives.
    pendingAction: null,
  };
}

/** Convert a pointer event's client pixels to stage pixels. */
export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * STAGE_W,
    y: ((clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function describeHover(state, ui) {
  ui.hoverHotspot = null;
  ui.hoverSlot = -1;
  ui.hoverChoice = -1;
  ui.hoverLabel = null;
  if (!state.started) return;
  // Dialogue choices first.
  if (state.dialogue && state.dialogue.choices) {
    for (let i = 0; i < state.dialogue.choices.length; i++) {
      const c = state.dialogue.choices[i];
      if (c._x !== undefined && ui.mouseX >= c._x && ui.mouseX <= c._x + c._w && ui.mouseY >= c._y && ui.mouseY <= c._y + c._h) {
        ui.hoverChoice = i;
        ui.hoverLabel = c.label;
        return;
      }
    }
  }
  // Inventory slots.
  const slot = inventorySlotAt(ui.mouseX, ui.mouseY);
  if (slot >= 0) {
    ui.hoverSlot = slot;
    const item = state.inventory[slot];
    if (item) {
      ui.hoverLabel = state.selectedItem === item ? `${ITEM_BLURBS[item]} (click to put away)` : `${ITEM_BLURBS[item]} — click to use`;
      return;
    }
  }
  // The sound / restart corner: two separate buttons, each with its own label.
  if (ui.mouseX >= MUTE_BUTTON.x && ui.mouseX <= MUTE_BUTTON.x + MUTE_BUTTON.w && ui.mouseY >= MUTE_BUTTON.y && ui.mouseY <= MUTE_BUTTON.y + MUTE_BUTTON.h) {
    ui.hoverLabel = ui.muted ? 'Sound is off — click to turn it on' : 'Sound is on — click to mute';
    return;
  }
  if (ui.mouseX >= RESTART_BUTTON.x && ui.mouseX <= RESTART_BUTTON.x + RESTART_BUTTON.w && ui.mouseY >= RESTART_BUTTON.y && ui.mouseY <= RESTART_BUTTON.y + RESTART_BUTTON.h) {
    ui.hoverLabel = ui.restartArmed ? 'Click again to confirm restart' : 'Restart the night';
    return;
  }
  // Hotspots, while no dialogue is open.
  if (!state.dialogue) {
    const hs = hotspotAt(state.scene, ui.mouseX, ui.mouseY);
    if (hs) {
      ui.hoverHotspot = hs;
      if (state.selectedItem) {
        ui.hoverLabel = `Use ${ITEM_NAMES[state.selectedItem]} on ${hs.label}`;
      } else if (hs.kind === 'talk') {
        ui.hoverLabel = `Talk to ${hs.label}`;
      } else if (hs.kind === 'pickup') {
        ui.hoverLabel = `Take the ${hs.label}`;
      } else {
        // The labels carry their own "The" ("The ships", "The great lamp"), so
        // strip it before adding the template's article — never "the The".
        // A proper name ("Miso the cat") takes no article at all.
        const name = hs.label.replace(/^The /, '');
        ui.hoverLabel = name.startsWith('Miso') ? `Look at ${name}` : `Look at the ${name}`;
      }
      return;
    }
  }
  if (state.dialogue) ui.hoverLabel = 'Click to continue';
}

export function onPointerMove(state, ui, x, y) {
  ui.mouseX = x;
  ui.mouseY = y;
  const before = ui.hoverHotspot;
  describeHover(state, ui);
  if (ui.hoverHotspot && ui.hoverHotspot !== before) sfx.hover();
}

export function onPointerDown(state, ui, x, y, restartGame) {
  onPointerDownInner(state, ui, x, y, restartGame);
  // A click can open a dialogue, change the scene, or move Pip — re-read
  // what is under the mouse so no stale label or hover ring survives it.
  describeHover(state, ui);
}

function onPointerDownInner(state, ui, x, y, restartGame) {
  ui.mouseX = x;
  ui.mouseY = y;
  if (!state.started) {
    // Title screen: the Begin button.
    if (x >= 130 && x <= 350 && y >= 420 && y <= 472) {
      state.started = true;
      sfx.click();
    }
    return;
  }
  // The ending: any click restarts.
  if (state.flags.gameWon && state.scene === 'lantern' && !state.dialogue) {
    restartGame();
    return;
  }
  // Sound / restart corner: two separate buttons.
  if (x >= MUTE_BUTTON.x && x <= MUTE_BUTTON.x + MUTE_BUTTON.w && y >= MUTE_BUTTON.y && y <= MUTE_BUTTON.y + MUTE_BUTTON.h) {
    ui.muted = toggleMute();
    sfx.click();
    return;
  }
  if (x >= RESTART_BUTTON.x && x <= RESTART_BUTTON.x + RESTART_BUTTON.w && y >= RESTART_BUTTON.y && y <= RESTART_BUTTON.y + RESTART_BUTTON.h) {
    // Restart asks twice: the first click arms "Sure?", the second confirms.
    // Arming expires after 3 s, so a stray old click can't wipe progress.
    const now = Date.now();
    if (ui.restartArmed && now - ui.restartArmedAt <= 3000) {
      ui.restartArmed = false;
      restartGame();
    } else {
      ui.restartArmed = true;
      ui.restartArmedAt = now;
      sfx.click();
    }
    return;
  }
  // A dialogue line is showing: choices, or click to continue.
  if (state.dialogue) {
    const d = state.dialogue;
    if (d.choices) {
      for (let i = 0; i < d.choices.length; i++) {
        const c = d.choices[i];
        if (c._x !== undefined && x >= c._x && x <= c._x + c._w && y >= c._y && y <= c._y + c._h) {
          sfx.click();
          const next = c.run(state);
          state.dialogue = next;
          return;
        }
      }
      return; // Clicking outside a choice does nothing.
    }
    sfx.click();
    state.dialogue = null;
    return;
  }
  // Inventory slots: select / deselect an item.
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      sfx.click();
    }
    return;
  }
  // A hotspot: walk there at once, then act on arrival.
  const hs = hotspotAt(state.scene, x, y);
  if (hs) {
    if (hs.id === 'oil-can' && state.flags.drawerOiled) return;
    state.pipTargetX = hs.standX;
    state.pipWalking = true;
    state.pipFacing = hs.standX >= state.pipX ? 1 : -1;
    sfx.click();
    ui.pendingAction = () => {
      if (hs.id === 'drawer' && state.flags.drawerOpen && !state.flags.keyTaken) {
        state.dialogue = takeKeyFromDrawer(state);
        return;
      }
      if (state.selectedItem) {
        const item = state.selectedItem;
        state.selectedItem = null;
        state.dialogue = useItemOn(state, item, hs.id);
      } else {
        state.dialogue = clickHotspot(state, hs);
      }
    };
    return;
  }
  // Bare floor: just walk there — and drop any action Pip was walking to,
  // so changing your mind mid-walk can't fire the old hotspot's dialogue.
  ui.pendingAction = null;
  state.pipTargetX = Math.max(60, Math.min(STAGE_W - 60, x));
  state.pipWalking = true;
  state.pipFacing = state.pipTargetX >= state.pipX ? 1 : -1;
  sfx.click();
}

export function onKeyDown(state, ui, key, restartGame) {
  if (key === 'Escape') {
    if (state.dialogue && !state.dialogue.choices) state.dialogue = null;
    else state.selectedItem = null;
    describeHover(state, ui);
    return;
  }
  if (!state.started) {
    if (key === 'Enter' || key === ' ') state.started = true;
    describeHover(state, ui);
    return;
  }
  const n = parseInt(key, 10);
  if (n >= 1 && n <= 4) {
    const item = state.inventory[n - 1];
    if (item) state.selectedItem = state.selectedItem === item ? null : item;
  }
  if (key === 'm' || key === 'M') ui.muted = toggleMute();
  if (key === 'r' || key === 'R') restartGame();
  describeHover(state, ui);
}

/** Advance Pip toward his target; run the pending action on arrival. */
export function updateWalking(state, ui, dt) {
  if (!state.pipWalking) return;
  const speed = 420; // px per second: brisk, never a wait.
  const dx = state.pipTargetX - state.pipX;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    state.pipX = state.pipTargetX;
    state.pipWalking = false;
    if (ui.pendingAction) {
      const act = ui.pendingAction;
      ui.pendingAction = null;
      act();
      // Arriving can open a dialogue or change the scene — re-read what is
      // under the mouse, or the old hover label survives the arrival.
      describeHover(state, ui);
    }
    return;
  }
  state.pipX += Math.sign(dx) * step;
}
