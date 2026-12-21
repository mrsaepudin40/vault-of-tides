// state.js — puzzle chain, inventory and timer for The Vault of Tides.
// Three locks chain in one order a player can work out from the room:
//   1. the tide chart circles four numbers in plain sight -> keypad safe
//   2. the safe holds a brass key -> unlocks the chart drawer (crank + log)
//   3. the tide log's high-water times -> combination dial -> hatch crank

export const KEYPAD_CODE = "4179";
export const DIAL_CODE = [6, 12, 40];
export const ESCAPE_SECONDS = 360;

export const ITEMS = [
  { id: "lantern", name: "Storm Lantern", blurb: "Lit. It keeps the dark polite." },
  { id: "key", name: "Brass Key", blurb: "Stamped with a wave. Fits the chart drawer." },
  { id: "log", name: "Tide Log", blurb: "High water 06 · 12 · 40. Someone underlined it twice." },
  { id: "crank", name: "Iron Crank", blurb: "Heavy. The hatch wheel is missing exactly this." },
];

export function freshState() {
  return {
    mode: "title",            // title | room | chart | keypad | dial | drawer | win | lose
    secondsLeft: ESCAPE_SECONDS,
    elapsed: 0,
    inventory: ["lantern"],
    selected: "lantern",
    safeOpen: false,
    drawerOpen: false,
    dialOpen: false,
    hatchOpen: false,
    keypadEntry: "",
    dials: [0, 0, 0],
    dialFocus: 0,
    message: "The tide is coming in through the floor seams. Three locks stand between you and the stairs.",
    objective: "Search the room. Start with what is pinned in plain sight.",
    hintsUsed: 0,
    sinceProgress: 0,
    shake: 0,
    flash: 0,
    wonAt: 0,
  };
}

export function has(state, id) { return state.inventory.includes(id); }

export function give(state, id) {
  if (!has(state, id)) state.inventory.push(id);
  state.selected = id;
  state.sinceProgress = 0;
}

export function waterLevel(state) {
  // 0 at the floorboards, 1 when the room is full.
  return Math.min(1, Math.max(0, 1 - state.secondsLeft / ESCAPE_SECONDS));
}

export function rankFor(secondsLeft, hintsUsed) {
  const score = secondsLeft - hintsUsed * 20;
  if (score >= 270) return "Keeper of the Light";
  if (score >= 200) return "Tide Reader";
  if (score >= 120) return "Brass Diver";
  if (score >= 50) return "Wet Boots, Dry Wit";
  return "Escaped by a Barnacle";
}

const HINTS = [
  "The tide chart is not decoration. Four numbers on it are circled in red ink.",
  "Circled numbers, left to right, are a keypad code: 4 · 1 · 7 · 9.",
  "The brass key from the safe fits the locked chart drawer under the telescope.",
  "The tide log underlines the high-water times. Those three numbers turn the vault dial.",
  "Dial set to 06 · 12 · 40, then fit the iron crank to the hatch wheel and turn.",
];

export function nextHint(state) {
  // A hint is offered only once the room has stalled, never up front.
  if (state.sinceProgress < 40 && state.hintsUsed === 0) {
    return "The lantern flickers. Give the room a little longer — a hint will come if you stall.";
  }
  const stage = !state.safeOpen ? (state.hintsUsed > 0 ? 1 : 0)
    : !state.drawerOpen ? 2
    : !state.dialOpen ? 3 : 4;
  state.hintsUsed += 1;
  state.sinceProgress = 0;
  return HINTS[Math.min(stage, HINTS.length - 1)];
}

export function pressKeypad(state, digit) {
  if (state.safeOpen) return "open";
  if (digit === "C") { state.keypadEntry = ""; return "clear"; }
  if (state.keypadEntry.length >= 4) return "full";
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 4) return "typing";
  if (state.keypadEntry === KEYPAD_CODE) {
    state.safeOpen = true;
    give(state, "key");
    state.message = "The safe sighs open. Inside: a brass key on a bed of dry charts.";
    state.objective = "A brass key. What in this room is locked with a wave stamp?";
    return "unlocked";
  }
  state.keypadEntry = "";
  state.shake = 14;
  return "wrong";
}

export function turnDial(state, index, delta) {
  const next = (state.dials[index] + delta + 60) % 60;
  state.dials[index] = next;
  return next;
}

export function dialMatches(state) {
  return state.dials.every((value, i) => value === DIAL_CODE[i]);
}

export function tryDial(state) {
  if (!has(state, "log")) {
    state.message = "Three brass wheels, sixty marks each. Guessing would take until the next tide.";
    return "clueless";
  }
  if (!dialMatches(state)) {
    state.shake = 14;
    state.message = "The dial clicks, thinks, and refuses. The log's underlined times are the order.";
    return "wrong";
  }
  state.dialOpen = true;
  state.sinceProgress = 0;
  state.message = "Deep in the wall, bolts draw back. The hatch chain goes slack.";
  state.objective = "The hatch is unbolted. Fit the crank and wind it open.";
  return "unlocked";
}

export function tryDrawer(state) {
  if (state.drawerOpen) return "open";
  if (!has(state, "key")) {
    state.message = "The chart drawer is locked. Its keyhole is stamped with a little wave.";
    return "locked";
  }
  state.drawerOpen = true;
  give(state, "log");
  give(state, "crank");
  state.selected = "log";
  state.message = "The drawer slides out: a tide log, and an iron crank wrapped in oilcloth.";
  state.objective = "Read the log. Its underlined times belong to the vault dial.";
  return "unlocked";
}

export function tryHatch(state) {
  if (!state.dialOpen) {
    state.message = "The hatch is chained and bolted from inside the wall. The vault dial controls the bolts.";
    return "bolted";
  }
  if (!has(state, "crank")) {
    state.message = "The hatch wheel spins free — its crank handle is missing.";
    return "nocrank";
  }
  state.hatchOpen = true;
  state.wonAt = state.secondsLeft;
  state.mode = "win";
  return "escaped";
}
