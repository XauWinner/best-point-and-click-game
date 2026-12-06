// The Last Light of Gull Rock — game state.
// One plain object holds everything the story can change: which scene Pip is
// in, what Pip carries, what the world remembers, and what is on screen.
// Nothing here draws or listens; it only remembers.

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LANTERN = 'lantern';

export const ITEM_OIL = 'oil-can';
export const ITEM_KEY = 'brass-key';
export const ITEM_FLINT = 'flint-striker';

export const ITEM_NAMES = {
  [ITEM_OIL]: 'Oil Can',
  [ITEM_KEY]: 'Brass Key',
  [ITEM_FLINT]: 'Flint Striker',
};

export const ITEM_BLURBS = {
  [ITEM_OIL]: 'Half full. Smells of the workshop.',
  [ITEM_KEY]: 'Warm as a secret. Fits the lantern door.',
  [ITEM_FLINT]: 'Old Maro\u2019s striker. It has lit a thousand nights.',
};

/** A fresh game, exactly as Pip starts it: lamp dark, pockets empty. */
export function createGameState() {
  return {
    scene: SCENE_COTTAGE,
    // Pip's place on the floor (canvas pixels, 1280x800 stage).
    pipX: 640,
    pipY: 560,
    pipTargetX: 640,
    pipWalking: false,
    pipFacing: 1,
    // Story flags: the world's memory. Maro, the cat and the window all
    // read these, so what Pip did changes what they say.
    flags: {
      drawerOiled: false,
      drawerOpen: false,
      keyTaken: false,
      maroMet: false,
      maroHelped: false,
      flintTaken: false,
      doorUnlocked: false,
      lampLit: false,
      gameWon: false,
    },
    inventory: [],
    selectedItem: null,
    // Dialogue box: { speaker, text, choices? } or null when quiet.
    dialogue: null,
    // The one-line objective shown under the title bar.
    objective: 'Relight the great lamp before the ships reach the rocks.',
    started: false,
    // Seconds since the lamp was lit, for the ending beam sweep.
    litAt: 0,
    // Transient sparkle bursts: { x, y, t }.
    sparks: [],
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function takeItem(state, item) {
  const at = state.inventory.indexOf(item);
  if (at >= 0) state.inventory.splice(at, 1);
  if (state.selectedItem === item) state.selectedItem = null;
}

/** Short labels for the inventory strip, where a slot is only 62 px wide. */
export const ITEM_SHORT_NAMES = {
  [ITEM_OIL]: 'Oil Can',
  [ITEM_KEY]: 'Brass Key',
  [ITEM_FLINT]: 'Flint',
};

/** The objective line, rewritten as the story moves. */
export function refreshObjective(state) {
  const f = state.flags;
  if (f.gameWon) {
    state.objective = 'The light is back. The ships are turning home.';
  } else if (f.lampLit) {
    state.objective = 'The lamp burns. Go and see the sea.';
  } else if (state.scene === SCENE_LANTERN) {
    state.objective = 'Use the flint striker on the great lamp.';
  } else if (f.doorUnlocked) {
    state.objective = 'Climb to the lantern room and light the great lamp.';
  } else if (f.flintTaken) {
    state.objective = 'Unlock the lantern-room door with the brass key.';
  } else if (f.maroHelped) {
    state.objective = 'Maro gave you his flint. The door needs the brass key.';
  } else if (f.drawerOpen) {
    state.objective = 'Take the brass key — and tell old Maro the drawer is fixed.';
  } else if (hasItem(state, ITEM_OIL)) {
    state.objective = 'The drawer is swollen shut. Oil it.';
  } else {
    state.objective = 'Relight the great lamp before the ships reach the rocks.';
  }
}
