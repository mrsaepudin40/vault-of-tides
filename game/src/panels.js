// panels.js — HUD, inventory bar and the zoom panels a click opens:
// the chart up close, the keypad, the combination dial, win and lose.
import { ITEMS, has, rankFor, waterLevel } from "./state.js";
import { PALETTE, ROOM_BOTTOM, W, drawKeyIcon, plaque, rr, text } from "./room.js";

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function drawHud(ctx, state) {
  ctx.fillStyle = "#071c28";
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 44, W, 2);
  text(ctx, "THE VAULT OF TIDES", 18, 23, 21, PALETTE.gold, "left");
  text(ctx, "escape the flooded lighthouse", 252, 24, 13, "#9fc6cc", "left", "italic");
  // Rising-water timer: a tide gauge, not just a clock.
  const frac = waterLevel(state);
  ctx.fillStyle = "#0e3a47"; rr(ctx, 560, 12, 250, 22, 11); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.5; rr(ctx, 560, 12, 250, 22, 11); ctx.stroke();
  ctx.fillStyle = frac > 0.78 ? "#ff5a4a" : "#2b8a94";
  if (frac > 0.01) { rr(ctx, 563, 15, Math.max(14, 244 * frac), 16, 8); ctx.fill(); }
  text(ctx, `WATER ${formatClock(state.secondsLeft)}`, 685, 24, 14, PALETTE.cream);
  const locks = [
    ["SAFE", state.safeOpen], ["DIAL", state.dialOpen], ["HATCH", state.hatchOpen],
  ];
  locks.forEach(([label, open], i) => {
    const x = 836 + i * 96;
    ctx.fillStyle = open ? "#1d4d38" : "#33240e";
    rr(ctx, x, 10, 86, 26, 13); ctx.fill();
    ctx.strokeStyle = open ? "#7fe0a8" : PALETTE.brass; ctx.lineWidth = 1.5; rr(ctx, x, 10, 86, 26, 13); ctx.stroke();
    text(ctx, `${open ? "✓" : "✕"} ${label}`, x + 43, 24, 13, open ? "#7fe0a8" : PALETTE.parchment);
  });
  ctx.fillStyle = "#8a6a2f"; rr(ctx, 1136, 8, 126, 30, 15); ctx.fill();
  text(ctx, "HINT  [H]", 1199, 24, 15, "#fff7dd");
}

function drawItemIcon(ctx, id, cx, cy, lit) {
  ctx.save();
  if (!lit) ctx.globalAlpha = 0.32;
  if (id === "lantern") {
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30);
    glow.addColorStop(0, "rgba(255,205,110,0.9)"); glow.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd98a"; rr(ctx, cx - 9, cy - 14, 18, 26, 6); ctx.fill();
    ctx.strokeStyle = "#3a2a10"; ctx.lineWidth = 2.5; rr(ctx, cx - 9, cy - 14, 18, 26, 6); ctx.stroke();
    ctx.fillStyle = "#ff9d3c"; ctx.beginPath(); ctx.ellipse(cx, cy, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === "key") {
    drawKeyIcon(ctx, cx - 2, cy, 0.72);
  } else if (id === "log") {
    ctx.fillStyle = "#f4e8c8"; rr(ctx, cx - 15, cy - 18, 30, 36, 3); ctx.fill();
    ctx.strokeStyle = "#9a7a3c"; ctx.lineWidth = 2; rr(ctx, cx - 15, cy - 18, 30, 36, 3); ctx.stroke();
    ctx.strokeStyle = "#14606e"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const px = cx - 11 + i * 1.9, py = cy - 6 - Math.sin(i / 12 * Math.PI * 2) * 6;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    text(ctx, "06·12·40", cx, cy + 10, 10, "#7a1f14", "center", "bold", "monospace");
  } else if (id === "crank") {
    ctx.strokeStyle = "#c8d6dc"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx - 16, cy + 12); ctx.lineTo(cx + 2, cy - 6);
    ctx.lineTo(cx + 16, cy - 6); ctx.stroke();
    ctx.fillStyle = "#8a6a2f"; rr(ctx, cx + 12, cy - 16, 10, 20, 4); ctx.fill();
    ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.arc(cx - 16, cy + 12, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = "#071c28";
  ctx.fillRect(0, ROOM_BOTTOM, W, 480 - ROOM_BOTTOM);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, ROOM_BOTTOM, W, 2);
  text(ctx, "INVENTORY", 18, ROOM_BOTTOM + 18, 13, PALETTE.gold, "left");
  text(ctx, "what you have found", 18, ROOM_BOTTOM + 38, 11, "#9fc6cc", "left", "italic");
  ITEMS.forEach((item, i) => {
    const x = 150 + i * 128, y = ROOM_BOTTOM + 8, w = 116, h = 60;
    const found = has(state, item.id);
    const chosen = state.selected === item.id && found;
    ctx.fillStyle = found ? "#14384a" : "#0b2432";
    rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = chosen ? PALETTE.gold : found ? "#2b8a94" : "#1d3d4a";
    ctx.lineWidth = chosen ? 3 : 1.5;
    rr(ctx, x, y, w, h, 12); ctx.stroke();
    drawItemIcon(ctx, item.id, x + 24, y + 30, found);
    text(ctx, found ? item.name : "not found", x + 46, y + 24, 11.5,
      found ? PALETTE.cream : "#5e7d88", "left");
    text(ctx, found ? "click to hold" : "in the room", x + 46, y + 43, 10.5,
      found ? "#9fc6cc" : "#47626e", "left", "italic");
  });
  // Objective + last message, the room talking back at once.
  const ox = 682;
  text(ctx, "OBJECTIVE", ox, ROOM_BOTTOM + 16, 11, PALETTE.gold, "left");
  wrapText(ctx, state.objective, ox, ROOM_BOTTOM + 34, 578, 14, PALETTE.cream, 2);
}

export function wrapText(ctx, value, x, y, maxWidth, size, color, maxLines = 3) {
  ctx.font = `bold ${size}px Georgia, serif`;
  const words = value.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((entry, i) => {
    text(ctx, entry, x, y + i * (size + 4), size, color, "left");
  });
  return Math.min(lines.length, maxLines);
}

export function drawMessage(ctx, state) {
  if (!state.message) return;
  ctx.font = "italic bold 15px Georgia, serif";
  const w = Math.min(1120, ctx.measureText(state.message).width + 44);
  ctx.fillStyle = "rgba(5,22,31,0.92)";
  rr(ctx, (W - w) / 2, 56, w, 32, 16); ctx.fill();
  ctx.strokeStyle = "rgba(242,193,78,0.65)"; ctx.lineWidth = 1.5; rr(ctx, (W - w) / 2, 56, w, 32, 16); ctx.stroke();
  text(ctx, state.message, W / 2, 73, 15, PALETTE.cream, "center", "italic");
}

function dimRoom(ctx) {
  ctx.fillStyle = "rgba(3,14,20,0.62)";
  ctx.fillRect(0, 46, W, ROOM_BOTTOM - 46);
}

function panelShell(ctx, x, y, w, h, title) {
  ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#102e3d";
  rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 20); ctx.stroke();
  text(ctx, title, x + w / 2, y + 30, 22, PALETTE.gold);
  ctx.fillStyle = "#8a6a2f";
  ctx.beginPath(); ctx.arc(x + w - 26, y + 26, 14, 0, Math.PI * 2); ctx.fill();
  text(ctx, "✕", x + w - 26, y + 27, 15, "#fff7dd");
  text(ctx, "Esc to step back", x + w / 2, y + h - 18, 12, "#9fc6cc", "center", "italic");
}

export function drawChartPanel(ctx) {
  dimRoom(ctx);
  const x = 330, y = 62, w = 620, h = 330;
  panelShell(ctx, x, y, w, h, "THE TIDE CHART, UP CLOSE");
  ctx.fillStyle = "#f2e2b6"; rr(ctx, x + 36, y + 56, w - 72, 196, 8); ctx.fill();
  ctx.strokeStyle = "#9a7a3c"; ctx.lineWidth = 2; rr(ctx, x + 44, y + 64, w - 88, 180, 6); ctx.stroke();
  ctx.strokeStyle = "#14606e"; ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const px = x + 70 + (i / 60) * (w - 140);
    const py = y + 152 - Math.sin((i / 60) * Math.PI * 2.2) * 52;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  const circled = [["4", 0.10], ["1", 0.38], ["7", 0.65], ["9", 0.90]];
  circled.forEach(([digit, at], i) => {
    const px = x + 70 + at * (w - 140);
    const py = y + 152 - Math.sin(at * Math.PI * 2.2) * 52 + (i % 2 ? 34 : -34);
    ctx.strokeStyle = PALETTE.red; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(px, py, 24, 27, 0.2, 0, Math.PI * 2); ctx.stroke();
    text(ctx, digit, px, py + 1, 34, "#7a1f14");
  });
  text(ctx, "Four numbers circled in red ink, left to right. A keypad somewhere wants exactly four.",
    x + w / 2, y + 276, 16, PALETTE.cream, "center", "italic");
  text(ctx, "Below, in a careful hand:  high water 06 · 12 · 40",
    x + w / 2, y + 300, 16, PALETTE.gold);
}

export function drawKeypadPanel(ctx, state) {
  dimRoom(ctx);
  const x = 440, y = 58, w = 400, h = 338;
  panelShell(ctx, x, y, w, h, state.safeOpen ? "THE SAFE, OPEN" : "LOCK 1 · KEYPAD SAFE");
  if (state.safeOpen) {
    drawKeyIcon(ctx, x + w / 2, y + 140, 2.6);
    text(ctx, "The brass key is yours.", x + w / 2, y + 210, 19, "#7fe0a8");
    text(ctx, "Its bow is stamped with a little wave.", x + w / 2, y + 240, 15, PALETTE.cream, "center", "italic");
    return;
  }
  ctx.fillStyle = "#07131b"; rr(ctx, x + 70, y + 56, w - 140, 48, 10); ctx.fill();
  ctx.strokeStyle = "#2b8a94"; ctx.lineWidth = 2.5; rr(ctx, x + 70, y + 56, w - 140, 48, 10); ctx.stroke();
  const shown = (state.keypadEntry + "····").slice(0, 4).split("").join("  ");
  text(ctx, shown, x + w / 2, y + 81, 32, "#8ef2d2", "center", "bold", "monospace");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  keys.forEach((key, i) => {
    const kx = x + 82 + (i % 3) * 82, ky = y + 114 + Math.floor(i / 3) * 44;
    ctx.fillStyle = "#28424f"; rr(ctx, kx, ky, 72, 38, 10); ctx.fill();
    ctx.strokeStyle = "rgba(242,193,78,0.55)"; ctx.lineWidth = 1.5; rr(ctx, kx, ky, 72, 38, 10); ctx.stroke();
    text(ctx, key, kx + 36, ky + 20, 20, PALETTE.cream);
  });
  text(ctx, "Type the four circled numbers. Keyboard works too.",
    x + w / 2, y + h - 42, 14, "#9fc6cc", "center", "italic");
}

export function drawDialPanel(ctx, state) {
  dimRoom(ctx);
  const x = 350, y = 58, w = 580, h = 338;
  panelShell(ctx, x, y, w, h, state.dialOpen ? "THE DIAL, TURNED TRUE" : "LOCK 2 · COMBINATION DIAL");
  state.dials.forEach((value, i) => {
    const cx = x + 130 + i * 160, cy = y + 158;
    const focused = state.dialFocus === i;
    ctx.fillStyle = state.dialOpen ? "#1d4d38" : "#0a1f2b";
    rr(ctx, cx - 52, cy - 72, 104, 144, 16); ctx.fill();
    ctx.strokeStyle = focused ? PALETTE.gold : "#2b8a94";
    ctx.lineWidth = focused ? 4 : 2;
    rr(ctx, cx - 52, cy - 72, 104, 144, 16); ctx.stroke();
    text(ctx, "▲", cx, cy - 92, 20, focused ? PALETTE.gold : "#5e7d88");
    text(ctx, "▼", cx, cy + 94, 20, focused ? PALETTE.gold : "#5e7d88");
    text(ctx, String((value + 59) % 60).padStart(2, "0"), cx, cy - 42, 24, "rgba(253,246,224,0.4)", "center", "bold", "monospace");
    text(ctx, String(value).padStart(2, "0"), cx, cy + 2, 52,
      state.dialOpen ? "#7fe0a8" : PALETTE.cream, "center", "bold", "monospace");
    text(ctx, String((value + 1) % 60).padStart(2, "0"), cx, cy + 46, 24, "rgba(253,246,224,0.4)", "center", "bold", "monospace");
    if (i < 2) text(ctx, "·", cx + 80, cy + 2, 40, PALETTE.gold);
  });
  if (state.dialOpen) {
    text(ctx, "Bolts drawn. The hatch chain hangs slack — fit the crank.",
      x + w / 2, y + h - 44, 16, "#7fe0a8", "center", "italic");
  } else {
    ctx.fillStyle = "#8a6a2f"; rr(ctx, x + w / 2 - 110, y + h - 66, 220, 38, 19); ctx.fill();
    text(ctx, "TRY THE DIAL  [Enter]", x + w / 2, y + h - 46, 16, "#fff7dd");
    text(ctx, "Click ▲▼ or use ↑ ↓ · ← → chooses a wheel",
      x + w / 2, y + 66, 13, "#9fc6cc", "center", "italic");
  }
}

export function drawTitle(ctx, state, t) {
  ctx.fillStyle = "rgba(3,14,20,0.45)";
  ctx.fillRect(0, 46, W, ROOM_BOTTOM - 46);
  const x = 290, y = 84, w = 700, h = 272;
  ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = "rgba(10,38,52,0.94)";
  rr(ctx, x, y, w, h, 24); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 24); ctx.stroke();
  text(ctx, "THE VAULT OF TIDES", W / 2, y + 52, 44, PALETTE.gold);
  text(ctx, "an escape room in one flooded lighthouse room", W / 2, y + 88, 17, "#cfe6e8", "center", "italic");
  wrapText(ctx,
    "The keeper locked the stairs behind three locks and the tide is already at the floorboards. " +
    "Read the room: a clue in plain sight, a keypad safe, a combination dial, a padlocked hatch.",
    x + 60, y + 124, w - 120, 16, PALETTE.cream, 3);
  const pulse = 1 + Math.sin(t * 3.4) * 0.02;
  ctx.save();
  ctx.translate(W / 2, y + 216); ctx.scale(pulse, pulse);
  ctx.fillStyle = "#b97f22"; rr(ctx, -150, -26, 300, 52, 26); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2.5; rr(ctx, -150, -26, 300, 52, 26); ctx.stroke();
  text(ctx, "BEGIN THE ESCAPE", 0, 1, 20, "#fff7dd");
  ctx.restore();
  text(ctx, "click objects to inspect · keyboard + mouse · 6 minutes before the water wins",
    W / 2, y + h - 20, 13, "#9fc6cc", "center", "italic");
}

export function drawEnd(ctx, state, won) {
  ctx.fillStyle = won ? "rgba(30,20,4,0.55)" : "rgba(3,18,30,0.72)";
  ctx.fillRect(0, 46, W, ROOM_BOTTOM - 46);
  const x = 330, y = 76, w = 620, h = 296;
  ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = won ? "rgba(46,32,10,0.96)" : "rgba(8,34,50,0.96)";
  rr(ctx, x, y, w, h, 24); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = won ? PALETTE.gold : "#2b8a94"; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 24); ctx.stroke();
  if (won) {
    text(ctx, "YOU ESCAPED THE VAULT", W / 2, y + 54, 36, PALETTE.gold);
    text(ctx, "up the stairs, into dry air and gull-song", W / 2, y + 90, 16, "#f2e2b6", "center", "italic");
    text(ctx, `Time to spare   ${formatClock(state.wonAt)}`, W / 2, y + 136, 21, PALETTE.cream);
    text(ctx, `Hints used   ${state.hintsUsed}`, W / 2, y + 168, 18, PALETTE.cream);
    plaque(ctx, W / 2, y + 212, `RANK · ${rankFor(state.wonAt, state.hintsUsed).toUpperCase()}`);
  } else {
    text(ctx, "THE TIDE TAKES THE ROOM", W / 2, y + 54, 36, "#8ef2d2");
    text(ctx, "the lantern gutters, the chart floats free…", W / 2, y + 90, 16, "#cfe6e8", "center", "italic");
    const done = [state.safeOpen, state.dialOpen, state.hatchOpen].filter(Boolean).length;
    text(ctx, `Locks opened   ${done} of 3`, W / 2, y + 140, 21, PALETTE.cream);
    text(ctx, "The keeper's clues were all in plain sight. One more tide?",
      W / 2, y + 176, 15, "#9fc6cc", "center", "italic");
  }
  ctx.fillStyle = "#b97f22"; rr(ctx, W / 2 - 140, y + h - 66, 280, 48, 24); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2.5; rr(ctx, W / 2 - 140, y + h - 66, 280, 48, 24); ctx.stroke();
  text(ctx, won ? "ESCAPE AGAIN  [R]" : "TRY THE NEXT TIDE  [R]", W / 2, y + h - 41, 18, "#fff7dd");
}
