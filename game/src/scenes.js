// The Last Light of Gull Rock — where things are.
// Each scene lists its hotspots: the rect the mouse can hit, where Pip
// stands to use it, the hover label, and what the story does with a click.
// Coordinates are stage pixels (1280x800).

import { SCENE_COTTAGE, SCENE_LANTERN, ITEM_OIL, ITEM_KEY, ITEM_FLINT } from './state.js';

/** A hotspot the player can click. */
function hotspot(id, x, y, w, h, standX, standY, label, kind) {
  return { id, x, y, w, h, standX, standY, label, kind };
}

export const SCENES = {
  [SCENE_COTTAGE]: {
    name: 'The Keeper\u2019s Cottage',
    hotspots: [
      // The stuck drawer — puzzle 1's target.
      hotspot('drawer', 60, 300, 150, 260, 250, 560, 'Stuck drawer', 'drawer'),
      // The oil can on the workbench — puzzle 1's tool.
      hotspot('oil-can', 1104, 396, 56, 64, 1080, 560, 'Oil can', 'pickup'),
      // Old Maro, the keeper — the NPC who remembers.
      hotspot('maro', 300, 380, 110, 180, 430, 560, 'Old Maro', 'talk'),
      // Miso the cat, asleep on the rug.
      hotspot('cat', 420, 620, 110, 70, 560, 560, 'Miso the cat', 'examine'),
      // The round storm window — the scene's focal point.
      hotspot('window', 512, 82, 256, 256, 640, 560, 'Storm window', 'examine'),
      // The door to the lantern room — puzzle 3's target.
      hotspot('door', 940, 150, 110, 410, 900, 560, 'Lantern-room door', 'door'),
      // The hearth, for flavour.
      hotspot('fireplace', 236, 420, 59, 140, 330, 560, 'The hearth', 'examine'),
    ],
    // Where each character stands.
    maroAt: { x: 355, y: 560 },
    misoAt: { x: 470, y: 668 },
    pipStart: { x: 640, y: 560 },
  },
  [SCENE_LANTERN]: {
    name: 'The Lantern Room',
    hotspots: [
      // The great lamp — the final puzzle's target.
      hotspot('lamp', 570, 340, 140, 220, 640, 640, 'The great lamp', 'lamp'),
      // The sea and the ships, seen from the top of the tower.
      hotspot('sea', 60, 470, 300, 200, 300, 640, 'The sea', 'examine'),
      hotspot('ships', 900, 470, 200, 200, 900, 640, 'The ships', 'examine'),
      // The stairs back down.
      hotspot('stairs', 1120, 560, 120, 140, 1150, 640, 'Stairs down', 'stairs'),
    ],
    maroAt: null,
    misoAt: null,
    pipStart: { x: 640, y: 640 },
  },
};

export function hotspotAt(sceneId, px, py) {
  const scene = SCENES[sceneId];
  if (!scene) return null;
  for (const hs of scene.hotspots) {
    if (px >= hs.x && px <= hs.x + hs.w && py >= hs.y && py <= hs.y + hs.h) return hs;
  }
  return null;
}

/** Which item, if any, a hotspot wants — the story's one right tool. */
export const HOTSPOT_WANTS = {
  drawer: ITEM_OIL,
  door: ITEM_KEY,
  lamp: ITEM_FLINT,
};

/** Inventory slot rects on the 1280x800 stage (4 slots, bottom strip). */
export const INVENTORY_SLOTS = [0, 1, 2, 3].map((i) => ({
  x: 500 + i * 72,
  y: 726,
  w: 62,
  h: 62,
}));

/** The sound and restart buttons, far right of the inventory strip: two
 *  visibly separate buttons with a gap between them, never one shared rect. */
export const MUTE_BUTTON = { x: 1142, y: 730, w: 52, h: 54 };
export const RESTART_BUTTON = { x: 1202, y: 730, w: 52, h: 54 };

export function inventorySlotAt(px, py) {
  for (let i = 0; i < INVENTORY_SLOTS.length; i++) {
    const s = INVENTORY_SLOTS[i];
    if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) return i;
  }
  return -1;
}
