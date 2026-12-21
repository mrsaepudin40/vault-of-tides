// main.js — input, sound and the frame loop. Clicks land with weight:
// every hotspot answers at once, locks clunk, the water keeps rising.
import {
  freshState, give, nextHint, pressKeypad, tryDial, tryDrawer, tryHatch, turnDial,
} from "./state.js";
import { H, W, drawRoom } from "./room.js";
import {
  drawChartPanel, drawDialPanel, drawEnd, drawHud, drawInventory,
  drawKeypadPanel, drawMessage, drawTitle,
} from "./panels.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let state = freshState();
let hover = null;
let lastStamp = performance.now();
let audio = null;

const HOTSPOTS = [
  { id: "chart", x: 246, y: 78, w: 224, h: 208 },
  { id: "drawer", x: 422, y: 294, w: 190, h: 68 },
  { id: "safe", x: 634, y: 122, w: 180, h: 208 },
  { id: "dial", x: 812, y: 104, w: 208, h: 224 },
  { id: "hatch", x: 1058, y: 112, w: 190, h: 250 },
];

function beep(freq, dur = 0.09, type = "sine", gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* sound is a garnish, never a gate */ }
}

function clunk() { beep(90, 0.22, "triangle", 0.12); beep(240, 0.1, "square", 0.03); }
function chime() { beep(880, 0.16); setTimeout(() => beep(1318, 0.22), 110); }
function buzz() { beep(140, 0.2, "sawtooth", 0.05); }

function say(message, objective) {
  state.message = message;
  if (objective) state.objective = objective;
}

function openHotspot(id) {
  if (id === "chart") {
    state.mode = "chart";
    beep(520, 0.07);
    say("Red ink, four numbers, pinned where anyone would see them. The keeper hid it in plain sight.");
  } else if (id === "safe") {
    state.mode = "keypad";
    beep(340, 0.07, "square", 0.03);
    if (!state.safeOpen) say("A keypad safe. Four digits, and the room is full of numbers.");
  } else if (id === "dial") {
    state.mode = "dial";
    beep(280, 0.09, "triangle", 0.06);
    if (!state.dialOpen) say("The combination dial that bolts the hatch. Three wheels, sixty marks each.");
  } else if (id === "drawer") {
    const result = tryDrawer(state);
    if (result === "unlocked") { clunk(); chime(); }
    else if (result === "locked") { buzz(); state.shake = 8; }
    else say("The drawer stands open, smelling of oilcloth and paper.");
  } else if (id === "hatch") {
    const result = tryHatch(state);
    if (result === "escaped") { clunk(); chime(); }
    else { buzz(); state.shake = 8; }
  }
}

function askHint() {
  if (state.mode === "title" || state.mode === "win" || state.mode === "lose") return;
  say(nextHint(state));
  beep(660, 0.1);
}

function restart() {
  state = freshState();
  state.mode = "room";
  say("A new tide, the same three locks. The chart is pinned in plain sight, as always.",
    "Search the room. Start with what is pinned in plain sight.");
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function inside(point, box) {
  return point.x >= box.x && point.x <= box.x + box.w &&
         point.y >= box.y && point.y <= box.y + box.h;
}

function onClick(event) {
  canvas.focus();
  const p = canvasPoint(event);
  if (state.mode === "title") {
    if (inside(p, { x: W / 2 - 160, y: 84 + 186, w: 320, h: 62 })) {
      state.mode = "room";
      clunk();
      say("Water at the floorboards, six minutes on the tide gauge. Three locks, one room.");
    }
    return;
  }
  if (state.mode === "win" || state.mode === "lose") {
    if (inside(p, { x: W / 2 - 150, y: 76 + 296 - 72, w: 300, h: 58 })) restart();
    return;
  }
  if (inside(p, { x: 1130, y: 4, w: 138, h: 38 })) { askHint(); return; }
  // Inventory slots: hold an item to read it.
  for (let i = 0; i < 4; i++) {
    const box = { x: 150 + i * 128, y: 412, w: 116, h: 60 };
    if (inside(p, box)) {
      const ids = ["lantern", "key", "log", "crank"];
      const id = ids[i];
      if (state.inventory.includes(id)) {
        state.selected = id;
        const blurbs = {
          lantern: "The storm lantern. Lit, and determined to stay that way.",
          key: "Brass key, wave-stamped. The chart drawer wears the same stamp.",
          log: "Tide log: high water 06 · 12 · 40, underlined twice. Three numbers, three dial wheels.",
          crank: "Iron crank. The hatch wheel is missing exactly this handle.",
        };
        say(blurbs[id]);
        beep(740, 0.06);
      } else {
        say("An empty place in your pockets. Something in the room belongs there.");
      }
      return;
    }
  }
  if (state.mode === "chart") { state.mode = "room"; return; }
  if (state.mode === "keypad") { clickKeypad(p); return; }
  if (state.mode === "dial") { clickDial(p); return; }
  const spot = HOTSPOTS.find((entry) => inside(p, entry));
  if (spot) openHotspot(spot.id);
  else {
    beep(200, 0.05, "triangle", 0.03);
    say("Stone, brass and rising water. The locks are the way out: chart, safe, dial, hatch.");
  }
}

function clickKeypad(p) {
  const x = 440, y = 58, w = 400;
  if (inside(p, { x: x + w - 44, y: y + 8, w: 36, h: 36 })) { state.mode = "room"; return; }
  if (state.safeOpen) { state.mode = "room"; return; }
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  keys.forEach((key, i) => {
    const box = { x: x + 82 + (i % 3) * 82, y: y + 114 + Math.floor(i / 3) * 44, w: 72, h: 38 };
    if (inside(p, box)) enterKey(key);
  });
}

function enterKey(key) {
  if (key === "⌫") {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    beep(420, 0.05);
    return;
  }
  const result = pressKeypad(state, key);
  if (result === "unlocked") { clunk(); chime(); }
  else if (result === "wrong") { buzz(); say("Four digits, a red blink, nothing. The circled numbers, left to right."); }
  else beep(560 + Number(key || 0) * 30, 0.06, "square", 0.025);
}

function clickDial(p) {
  const x = 350, y = 58, w = 580, h = 338;
  if (inside(p, { x: x + w - 44, y: y + 8, w: 36, h: 36 })) { state.mode = "room"; return; }
  if (!state.dialOpen && inside(p, { x: x + w / 2 - 110, y: y + h - 66, w: 220, h: 38 })) {
    submitDial();
    return;
  }
  for (let i = 0; i < 3; i++) {
    const cx = x + 130 + i * 160, cy = y + 158;
    if (inside(p, { x: cx - 52, y: cy - 116, w: 104, h: 44 })) {
      state.dialFocus = i; turnDial(state, i, 1); beep(300 + i * 60, 0.05, "triangle", 0.05);
    } else if (inside(p, { x: cx - 52, y: cy + 72, w: 104, h: 44 })) {
      state.dialFocus = i; turnDial(state, i, -1); beep(260 + i * 60, 0.05, "triangle", 0.05);
    } else if (inside(p, { x: cx - 52, y: cy - 72, w: 104, h: 144 })) {
      state.dialFocus = i; beep(480, 0.05);
    }
  }
}

function submitDial() {
  const result = tryDial(state);
  if (result === "unlocked") { clunk(); chime(); }
  else buzz();
}

function onKey(event) {
  const key = event.key;
  if (key === "h" || key === "H") { askHint(); return; }
  if (key === "r" || key === "R") {
    if (state.mode === "win" || state.mode === "lose" || state.mode === "room") restart();
    return;
  }
  if (state.mode === "title" && (key === "Enter" || key === " ")) {
    state.mode = "room";
    say("Water at the floorboards, six minutes on the tide gauge. Three locks, one room.");
    return;
  }
  if (key === "Escape") {
    if (["chart", "keypad", "dial"].includes(state.mode)) state.mode = "room";
    return;
  }
  if (state.mode === "keypad" && !state.safeOpen) {
    if (/^[0-9]$/.test(key)) enterKey(key);
    else if (key === "Backspace") enterKey("⌫");
    else if (key === "c" || key === "C") enterKey("C");
    return;
  }
  if (state.mode === "dial" && !state.dialOpen) {
    if (key === "ArrowUp") { turnDial(state, state.dialFocus, 1); beep(340, 0.05, "triangle", 0.05); }
    else if (key === "ArrowDown") { turnDial(state, state.dialFocus, -1); beep(300, 0.05, "triangle", 0.05); }
    else if (key === "ArrowLeft") state.dialFocus = (state.dialFocus + 2) % 3;
    else if (key === "ArrowRight") state.dialFocus = (state.dialFocus + 1) % 3;
    else if (key === "Enter") submitDial();
    if (key.startsWith("Arrow")) event.preventDefault();
    return;
  }
  if (state.mode === "room") {
    const byKey = { 1: "chart", 2: "safe", 3: "drawer", 4: "dial", 5: "hatch" };
    if (byKey[key]) openHotspot(byKey[key]);
  }
}

function onMove(event) {
  const p = canvasPoint(event);
  const spot = state.mode === "room" ? HOTSPOTS.find((entry) => inside(p, entry)) : null;
  hover = spot ? spot.id : null;
  canvas.style.cursor = hover || state.mode !== "room" ? "pointer" : "default";
}

// Deterministic screenshot scenes: ?shot=cover|keypad|dial|win
function applyShot(name) {
  state = freshState();
  state.mode = "room";
  state.secondsLeft = 288;
  state.sinceProgress = 50;
  if (name === "cover") {
    state.safeOpen = true;
    give(state, "key");
    state.keypadEntry = "";
    say("Safe open, brass key in hand. Two locks to go.",
      "The wave-stamped key fits the chart drawer under the telescope.");
  } else if (name === "keypad") {
    state.mode = "keypad";
    state.keypadEntry = "417";
    state.secondsLeft = 318;
    say("Four circled numbers on the chart. Three are in — the last one is the keeper's joke.",
      "Enter the circled numbers, left to right, on the keypad.");
  } else if (name === "dial") {
    state.safeOpen = true;
    state.drawerOpen = true;
    give(state, "key"); give(state, "log"); give(state, "crank");
    state.selected = "log";
    state.dials = [6, 12, 39];
    state.dialFocus = 2;
    state.mode = "dial";
    state.secondsLeft = 198;
    say("High water 06 · 12 · 40, underlined twice. One wheel left to turn true.",
      "Set the dial to the log's underlined times, then try it.");
  } else if (name === "win") {
    state.safeOpen = true;
    state.drawerOpen = true;
    state.dialOpen = true;
    state.hatchOpen = true;
    give(state, "key"); give(state, "log"); give(state, "crank");
    state.secondsLeft = 154;
    state.wonAt = 154;
    state.hintsUsed = 1;
    state.mode = "win";
    say("The hatch winds open on dry stairs and gull-song.",
      "Escaped with the tide still below the chart drawer.");
  }
  return ["cover", "keypad", "dial", "win"].includes(name);
}

const shotName = new URLSearchParams(location.search).get("shot");
const frozen = shotName ? applyShot(shotName) : false;

function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!frozen && ["room", "chart", "keypad", "dial"].includes(state.mode)) {
    state.secondsLeft -= dt;
    state.elapsed += dt;
    state.sinceProgress += dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.mode = "lose";
      buzz();
    }
  }
  if (state.shake > 0) state.shake -= 1;
  const t = frozen ? 2.35 : stamp / 1000;
  ctx.save();
  if (state.shake > 0) ctx.translate(Math.sin(stamp / 18) * state.shake * 0.35, 0);
  drawRoom(ctx, state, t, hover);
  if (state.mode === "chart") drawChartPanel(ctx);
  if (state.mode === "keypad") drawKeypadPanel(ctx, state);
  if (state.mode === "dial") drawDialPanel(ctx, state);
  if (state.mode === "title") drawTitle(ctx, state, t);
  if (state.mode === "win") drawEnd(ctx, state, true);
  if (state.mode === "lose") drawEnd(ctx, state, false);
  ctx.restore();
  drawHud(ctx, state);
  drawInventory(ctx, state);
  if (state.mode === "room") drawMessage(ctx, state);
  requestAnimationFrame(frame);
}

canvas.addEventListener("click", onClick);
canvas.addEventListener("mousemove", onMove);
window.addEventListener("keydown", onKey);
canvas.focus();
requestAnimationFrame(frame);
