// The Last Light of Gull Rock — screenshot states.
// ?shot=start | talk | lantern | ending jumps the game to a real, reachable
// state so its maker can photograph it: the same states a player reaches
// by playing. No state here is one the game cannot reach on its own.

import { SCENE_COTTAGE, SCENE_LANTERN, ITEM_OIL, ITEM_KEY, ITEM_FLINT, giveItem, refreshObjective } from './state.js';

/** Apply a ?shot= state to a fresh game state. Returns true when applied. */
export function applyShot(state, shot) {
  state.started = true;
  switch (shot) {
    case 'start': {
      // Fresh night: Pip has the oil can, the drawer is still stuck.
      giveItem(state, ITEM_OIL);
      state.dialogue = {
        speaker: 'Pip',
        text: 'The drawer won\u2019t budge. The wood has swollen shut \u2014 it needs oil.',
        choices: null,
      };
      refreshObjective(state);
      return true;
    }
    case 'talk': {
      // The drawer is fixed, the key is pocketed, and Maro has handed over
      // the flint after Pip asked about the lamp; talking to him again shows
      // the two choices this beat offers, with Key + Flint in the pockets.
      state.flags.drawerOiled = true;
      state.flags.drawerOpen = true;
      state.flags.keyTaken = true;
      giveItem(state, ITEM_KEY);
      state.flags.maroHelped = true;
      state.flags.flintTaken = true;
      giveItem(state, ITEM_FLINT);
      state.dialogue = {
        speaker: 'Maro',
        text: 'The flint\u2019s in good hands. Now the door, Pip \u2014 the brass key opens it. The lamp won\u2019t light itself.',
        choices: [
          { label: 'Ask about the storm', run: () => ({ speaker: 'Maro', text: 'Worst in thirty years. Three ships out there, and only our light between them and the rocks. Go, Pip \u2014 go!', choices: null }) },
          { label: 'Leave him to his pipe', run: () => null },
        ],
      };
      state.pipX = 430;
      state.pipTargetX = 430;
      refreshObjective(state);
      return true;
    }
    case 'lantern': {
      // Up in the lantern room, lamp still dark, key and flint in hand.
      state.scene = SCENE_LANTERN;
      state.flags.drawerOiled = true;
      state.flags.drawerOpen = true;
      state.flags.keyTaken = true;
      state.flags.maroHelped = true;
      state.flags.flintTaken = true;
      state.flags.doorUnlocked = true;
      giveItem(state, ITEM_KEY);
      giveItem(state, ITEM_FLINT);
      state.pipX = 640;
      state.pipY = 640;
      state.pipTargetX = 640;
      state.dialogue = {
        speaker: 'Pip',
        text: 'The great lamp, cold and dark. It needs a spark.',
        choices: null,
      };
      refreshObjective(state);
      return true;
    }
    case 'ending': {
      // The lamp burns; the ships turn home.
      state.scene = SCENE_LANTERN;
      state.flags.drawerOiled = true;
      state.flags.drawerOpen = true;
      state.flags.keyTaken = true;
      state.flags.maroHelped = true;
      state.flags.flintTaken = true;
      state.flags.doorUnlocked = true;
      state.flags.lampLit = true;
      state.flags.gameWon = true;
      state.litAt = 0;
      // The key and the flint stay in Pip's pockets at the ending — the
      // tools are not consumed when they are used.
      giveItem(state, ITEM_KEY);
      giveItem(state, ITEM_FLINT);
      state.pipX = 640;
      state.pipY = 640;
      state.pipTargetX = 640;
      state.dialogue = null;
      refreshObjective(state);
      return true;
    }
    default:
      return false;
  }
}
