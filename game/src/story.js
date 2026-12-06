// The Last Light of Gull Rock — the story.
// Every line Pip hears and every puzzle's rule lives here: what a click
// does, what Maro remembers, and how the chain of four puzzles opens the
// ending. Nothing here draws; it returns dialogue for the renderer to show.

import {
  SCENE_COTTAGE,
  SCENE_LANTERN,
  ITEM_OIL,
  ITEM_KEY,
  ITEM_FLINT,
  hasItem,
  giveItem,
  takeItem,
  refreshObjective,
} from './state.js';
import { HOTSPOT_WANTS } from './scenes.js';
import { sfx } from './audio.js';

function say(speaker, text, choices) {
  return { speaker, text, choices: choices || null };
}

export const INTRO = {
  title: 'The Last Light of Gull Rock',
  lines: [
    'Gull Rock Lighthouse. The lamp has gone dark on the stormiest night of the year.',
    'Pip, the new keeper, must relight it before the ships reach the rocks.',
  ],
  button: 'Begin the night',
};

/** Maro's talk: his lines change with what Pip has done — he remembers. */
export function talkToMaro(state) {
  const f = state.flags;
  state.flags.maroMet = true;
  sfx.talk();
  if (f.gameWon || f.lampLit) {
    return say('Maro', 'That\u2019s my Pip! The ships are turning home, every one of them. You kept the light — and you fixed my drawer, too. A keeper, through and through.');
  }
  if (f.flintTaken) {
    return say('Maro', 'The flint\u2019s in good hands. Now the door, Pip — the brass key opens it. The lamp won\u2019t light itself.', [
      { label: 'Ask about the storm', run: () => say('Maro', 'Worst in thirty years. Three ships out there, and only our light between them and the rocks. Go, Pip — go!') },
      { label: 'Leave him to his pipe', run: () => null },
    ]);
  }
  if (f.drawerOpen && !f.flintTaken) {
    // The drawer is fixed, but the flint is not a prize for the drawer alone:
    // Maro hands it over only once Pip asks about the lamp — the player has
    // to connect the lamp to the flint, not just be handed the next tool.
    return say('Maro', 'Ha! You fixed my drawer! You\u2019re a good egg, Pip. Now — what is it you need from an old keeper?', [
      { label: 'Ask about the lamp', run: () => {
        f.maroHelped = true;
        f.flintTaken = true;
        giveItem(state, ITEM_FLINT);
        sfx.pickup();
        refreshObjective(state);
        return say('Maro', 'The great lamp? One spark from the flint and she blooms like a sunrise. Take my flint striker \u2014 the lamp needs a steady hand tonight.', [
          { label: 'Ask about the storm', run: () => say('Maro', 'Worst in thirty years. Three ships out there, and only our light between them and the rocks. Go, Pip \u2014 go!') },
          { label: 'Thank him', run: () => null },
        ]);
      } },
      { label: 'Ask about the storm', run: () => say('Maro', 'Worst in thirty years. Three ships out there, and only our light between them and the rocks.') },
      { label: 'Thank him', run: () => null },
    ]);
  }
  return say('Maro', 'The lamp\u2019s dark and my drawer sticks something awful. Fix that first, Pip — then we\u2019ll talk flint.', [
    { label: 'Ask about the lamp', run: () => say('Maro', 'The great lamp? She\u2019s cold as a stone till the flint kisses her. But first, that drawer — it\u2019s been stuck since the spring gales.') },
    { label: 'Ask about the storm', run: () => say('Maro', 'Worst in thirty years. Three ships out there, and only our light between them and the rocks.') },
    { label: 'Leave him be', run: () => null },
  ]);
}

function examine(state, id) {
  const f = state.flags;
  switch (id) {
    case 'cat':
      return f.lampLit
        ? say('Pip', 'Miso purrs in her sleep. Somewhere out at sea, a ship\u2019s horn answers.')
        : say('Pip', 'Miso the cat, asleep on the rug. She has earned it — she caught three mice this week.');
    case 'window':
      return f.lampLit
        ? say('Pip', 'The beam finds the ships, one by one. They turn for home, safe in the gold.')
        : say('Pip', 'The sea heaves under the storm. Three ships out there, waiting on our light.');
    case 'fireplace':
      return say('Pip', 'The hearth mutters to itself. It will keep the cottage warm — the lamp must keep the sea safe.');
    case 'sea':
      return f.lampLit
        ? say('Pip', 'The beam rolls over the waves. The ships are turning — they see us!')
        : say('Pip', 'Black water, white caps. The ships are out there somewhere, blind in the storm.');
    case 'ships':
      return f.lampLit
        ? say('Pip', 'Three ships, turning for home. That\u2019s what the light is for.')
        : say('Pip', 'Three ships, waiting on our light. They can\u2019t see the rocks — only we can warn them.');
    default:
      return say('Pip', 'Nothing more to see here.');
  }
}

/** Use an inventory item on a hotspot. Returns a dialogue line, or null. */
export function useItemOn(state, item, hotspotId) {
  const f = state.flags;
  const wanted = HOTSPOT_WANTS[hotspotId];
  if (wanted === item) {
    if (hotspotId === 'drawer') {
      f.drawerOiled = true;
      f.drawerOpen = true;
      takeItem(state, ITEM_OIL);
      sfx.drawer();
      refreshObjective(state);
      return say('Pip', 'A few drops, a wiggle — the drawer sighs open. Something brass glints inside.');
    }
    if (hotspotId === 'door') {
      f.doorUnlocked = true;
      // The key stays in Pip's pockets — it is his now, and the ending
      // should show it beside the flint.
      sfx.door();
      refreshObjective(state);
      return say('Pip', 'The key turns like it was waiting. The lantern-room stairs spiral up into the dark.', [
        { label: 'Climb up', run: () => { goToLanternRoom(state); return null; } },
        { label: 'Not yet', run: () => null },
      ]);
    }
    if (hotspotId === 'lamp') {
      f.lampLit = true;
      f.gameWon = true;
      state.litAt = performance.now() / 1000;
      // The flint stays in Pip's pockets — the ending shows what he carried.
      sfx.flint();
      sfx.lamp();
      refreshObjective(state);
      return say('Pip', 'The flint catches — the lamp blooms gold, and the beam sweeps out over the sea.');
    }
  }
  sfx.wrong();
  if (hotspotId === 'drawer') {
    return say('Pip', 'That won\u2019t open the drawer. The wood is swollen shut — it needs oil, not force.');
  }
  if (hotspotId === 'door') {
    return say('Pip', 'Locked tight. The brass keyhole glints — the door wants its key.');
  }
  if (hotspotId === 'lamp') {
    return say('Pip', 'The lamp is cold and dark. It needs a spark — a flint striker would do it.');
  }
  return say('Pip', 'That doesn\u2019t work here.');
}

/** Click a hotspot with no item selected: walk there, then do its thing. */
export function clickHotspot(state, hs) {
  const f = state.flags;
  switch (hs.kind) {
    case 'pickup': {
      if (hs.id === 'oil-can' && !f.drawerOiled) {
        giveItem(state, ITEM_OIL);
        sfx.pickup();
        refreshObjective(state);
        return say('Pip', 'Pip pockets the oil can. It sloshes, half full.');
      }
      return null;
    }
    case 'talk':
      return talkToMaro(state);
    case 'drawer': {
      if (f.drawerOpen) {
        return f.keyTaken
          ? say('Pip', 'The drawer stands open, empty now. It slides like a dream.')
          : takeKeyFromDrawer(state);
      }
      return say('Pip', 'The drawer won\u2019t budge. The wood has swollen shut — it needs oil.');
    }
    case 'door': {
      if (f.doorUnlocked) {
        goToLanternRoom(state);
        return say('Pip', 'Up the spiral stairs, into the lantern room.');
      }
      return say('Pip', 'Locked. The brass keyhole glints in the lamplight.');
    }
    case 'lamp': {
      if (f.lampLit) {
        return say('Pip', 'The great lamp burns steady and gold. The beam turns, and turns, and turns.');
      }
      return say('Pip', 'The great lamp, cold and dark. It needs a spark.');
    }
    case 'stairs': {
      state.scene = SCENE_COTTAGE;
      state.pipX = 900;
      state.pipY = 560;
      state.pipTargetX = 900;
      sfx.door();
      return say('Pip', 'Back down in the cottage. The fire mutters, the cat sleeps.');
    }
    default:
      return examine(state, hs.id);
  }
}

/** Take the brass key out of the open drawer. */
export function takeKeyFromDrawer(state) {
  const f = state.flags;
  if (f.drawerOpen && !f.keyTaken) {
    f.keyTaken = true;
    giveItem(state, ITEM_KEY);
    sfx.key();
    refreshObjective(state);
    return say('Pip', 'The brass key, warm as a secret. It must open the lantern-room door.');
  }
  return null;
}

export function goToLanternRoom(state) {
  state.scene = SCENE_LANTERN;
  state.pipX = 640;
  state.pipY = 640;
  state.pipTargetX = 640;
  state.pipWalking = false;
  sfx.door();
  refreshObjective(state);
}

/** The ending screen's lines, shown once the lamp burns. */
export function endingLines(state) {
  return {
    title: 'The light is back.',
    body: 'Out on the water, three ships turn for home. From below, Maro calls up the stairs: \u201cThat\u2019s my Pip!\u201d',
    foot: 'THE END — thanks for keeping the light.',
  };
}
