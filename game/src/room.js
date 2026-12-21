// room.js — the one room, drawn whole in a single frame: a flooded
// lighthouse observatory at dusk. Brass and teal, lantern light, storm
// sea in the porthole, and every lock visible at once so the room reads
// as an escape room in three seconds.
import { waterLevel } from "./state.js";

export const W = 1280;
export const H = 480;
export const ROOM_TOP = 46;
export const ROOM_BOTTOM = 404;

export const PALETTE = {
  ink: "#0b2231", deepTeal: "#0e3a47", teal: "#14606e", seaGlass: "#2b8a94",
  brass: "#c9973f", gold: "#f2c14e", parchment: "#e8d5a8", paper: "#f4e8c8",
  red: "#c0392b", cream: "#fdf6e0", slate: "#16303e",
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, value, x, y, size, color, align = "center", weight = "bold", font = "Georgia, serif") {
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function drawWalls(ctx, t) {
  ctx.fillStyle = gradient(ctx, 0, ROOM_TOP, 0, ROOM_BOTTOM,
    [[0, "#174b5c"], [0.55, "#0f3547"], [1, "#0a2735"]]);
  ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
  // Stone courses with a dusk-warm wash on the lantern side.
  ctx.strokeStyle = "rgba(6,24,33,0.55)";
  ctx.lineWidth = 2;
  for (let y = ROOM_TOP + 34; y < ROOM_BOTTOM; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = ((y / 34) % 2) * 60; x < W; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x, y); ctx.stroke();
    }
  }
  const glow = ctx.createRadialGradient(300, 210, 30, 300, 210, 560);
  glow.addColorStop(0, `rgba(255,190,90,${0.30 + Math.sin(t * 7) * 0.02})`);
  glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
  // Floorboards, already dark with water.
  ctx.fillStyle = gradient(ctx, 0, 356, 0, ROOM_BOTTOM, [[0, "#4a3520"], [1, "#2c1e11"]]);
  ctx.fillRect(0, 356, W, ROOM_BOTTOM - 356);
  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  for (let x = 0; x < W; x += 86) { ctx.beginPath(); ctx.moveTo(x, 356); ctx.lineTo(x - 26, ROOM_BOTTOM); ctx.stroke(); }
  ctx.fillStyle = "#6b4d26";
  ctx.fillRect(0, 350, W, 7);
}

function drawPorthole(ctx, t) {
  const cx = 128, cy = 168, r = 86;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = gradient(ctx, 0, cy - r, 0, cy + r,
    [[0, "#2a1e4f"], [0.45, "#7a3b5e"], [0.62, "#d97742"], [0.66, "#173f57"], [1, "#0a2c42"]]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = "#f7e3ac";
  ctx.beginPath(); ctx.arc(cx + 38, cy - 44, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(42,30,79,0.85)";
  ctx.beginPath(); ctx.arc(cx + 48, cy - 50, 15, 0, Math.PI * 2); ctx.fill();
  // Storm sea: layered wave crests sliding past the glass.
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = ["#1d5a74", "#14445e", "#0d3249"][layer];
    ctx.beginPath();
    const base = cy + 16 + layer * 22;
    ctx.moveTo(cx - r, cy + r);
    for (let x = -r; x <= r; x += 8) {
      ctx.lineTo(cx + x, base + Math.sin(x / 22 + t * (1.4 + layer * 0.5) + layer * 2) * 7);
    }
    ctx.lineTo(cx + r, cy + r);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "rgba(220,240,245,0.75)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const x = cx - 60 + i * 20 + Math.sin(t * 3 + i) * 3;
    ctx.beginPath(); ctx.moveTo(x, cy + 34 + (i % 3) * 18); ctx.lineTo(x + 12, cy + 30 + (i % 3) * 18); ctx.stroke();
  }
  ctx.restore();
  ctx.lineWidth = 13;
  ctx.strokeStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#7d5a20";
  ctx.beginPath(); ctx.arc(cx, cy, r + 11, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = "#5e4416";
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 4.5, 0, Math.PI * 2); ctx.fill();
  }
  plaque(ctx, cx, cy + r + 30, "STORM SEA · DUSK");
}

export function plaque(ctx, cx, cy, label) {
  ctx.font = "bold 12px Georgia, serif";
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = "rgba(8,30,40,0.88)";
  rr(ctx, cx - w / 2, cy - 11, w, 22, 11); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, label, cx, cy + 1, 12, PALETTE.gold);
}

function drawTideChart(ctx, hover) {
  const x = 252, y = 84, w = 212, h = 196;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.018);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = gradient(ctx, 0, 0, 0, h, [[0, "#f2e2b6"], [1, "#dfc48c"]]);
  rr(ctx, 0, 0, w, h, 6); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#9a7a3c"; ctx.lineWidth = 2; rr(ctx, 5, 5, w - 10, h - 10, 4); ctx.stroke();
  text(ctx, "TIDE CHART", w / 2, 24, 19, "#4a3410");
  text(ctx, "of the Ninth Light", w / 2, 43, 12, "#7a5c22", "center", "italic");
  // Tide curve with the four circled numbers — the clue in plain sight.
  ctx.strokeStyle = "#14606e"; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const px = 18 + (i / 40) * (w - 36);
    const py = 108 - Math.sin((i / 40) * Math.PI * 2.2) * 34;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  const circled = [["4", 40, 76], ["1", 88, 132], ["7", 136, 70], ["9", 180, 126]];
  for (const [digit, px, py] of circled) {
    ctx.strokeStyle = PALETTE.red; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(px, py, 15, 17, 0.2, 0, Math.PI * 2); ctx.stroke();
    text(ctx, digit, px, py + 1, 21, "#7a1f14");
  }
  text(ctx, "high water 06 · 12 · 40", w / 2, 162, 14, "#4a3410");
  text(ctx, "mind the red ink", w / 2, 181, 12, PALETTE.red, "center", "italic");
  ctx.fillStyle = "#8a6a2f";
  ctx.beginPath(); ctx.arc(14, 14, 5, 0, Math.PI * 2); ctx.arc(w - 14, 14, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (hover) ring(ctx, x - 6, y - 6, w + 12, h + 12);
  plaque(ctx, x + w / 2, y + h + 22, "CLUE IN PLAIN SIGHT");
}

function drawTelescopeAndDrawer(ctx, state, hover) {
  // Brass telescope on a tripod, aimed at the porthole sky.
  ctx.save();
  ctx.translate(516, 196); ctx.rotate(-0.5);
  ctx.fillStyle = gradient(ctx, 0, -13, 0, 13, [[0, "#e8bc62"], [0.5, "#b07f2e"], [1, "#7d5a20"]]);
  rr(ctx, -86, -12, 172, 24, 11); ctx.fill();
  ctx.fillStyle = "#5e4416"; rr(ctx, 62, -15, 26, 30, 6); ctx.fill();
  ctx.fillStyle = "#2b8a94"; ctx.beginPath(); ctx.ellipse(88, 0, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 7; ctx.lineCap = "round";
  for (const dx of [-44, 0, 46]) {
    ctx.beginPath(); ctx.moveTo(516, 214); ctx.lineTo(516 + dx, 300); ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(516, 210, 11, 0, Math.PI * 2); ctx.fill();
  // Chart drawer under it — lock number two's keyhole.
  const x = 428, y = 300, w = 178, h = 56;
  ctx.fillStyle = gradient(ctx, 0, y, 0, y + h, [[0, "#6e4c24"], [1, "#4a3013"]]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = "#2e1d0a"; ctx.lineWidth = 3; rr(ctx, x + 6, y + 6, w - 12, h - 12, 6); ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = "#f4e8c8"; rr(ctx, x + 16, y + 10, w - 32, 22, 4); ctx.fill();
    text(ctx, "TIDE LOG + CRANK TAKEN", x + w / 2, y + 21, 12, "#4a3410");
  } else {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 24, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w / 2 - 3, y + 24, 6, 13);
    text(ctx, "~ wave stamp ~", x + w / 2, y + 46, 11, PALETTE.parchment, "center", "italic");
  }
  if (hover) ring(ctx, x - 5, y - 5, w + 10, h + 10);
  plaque(ctx, x + w / 2, y - 16, state.drawerOpen ? "DRAWER OPEN" : "LOCKED DRAWER");
}

function drawSafe(ctx, state, hover, t) {
  const x = 640, y = 128, w = 168, h = 196;
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
  ctx.fillStyle = gradient(ctx, x, y, x + w, y + h, [[0, "#2c4a55"], [0.5, "#1b3542"], [1, "#122832"]]);
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; rr(ctx, x + 7, y + 7, w - 14, h - 14, 10); ctx.stroke();
  for (const [bx, by] of [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]]) {
    ctx.fillStyle = "#0c1e28"; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (state.safeOpen) {
    ctx.fillStyle = "#08161f"; rr(ctx, x + 22, y + 34, w - 44, 96, 8); ctx.fill();
    ctx.fillStyle = "#f4e8c8"; rr(ctx, x + 34, y + 96, w - 68, 24, 3); ctx.fill();
    drawKeyIcon(ctx, x + w / 2, y + 72, 1.5);
    text(ctx, "SAFE OPEN", x + w / 2, y + 152, 16, "#7fe0a8");
    text(ctx, "brass key taken", x + w / 2, y + 172, 12, PALETTE.parchment, "center", "italic");
  } else {
    // Keypad face: display + 3x4 keys, readable from across the room.
    ctx.fillStyle = "#07131b"; rr(ctx, x + 30, y + 26, w - 60, 34, 7); ctx.fill();
    ctx.strokeStyle = "#2b8a94"; ctx.lineWidth = 2; rr(ctx, x + 30, y + 26, w - 60, 34, 7); ctx.stroke();
    const shown = (state.keypadEntry + "····").slice(0, 4).split("").join(" ");
    text(ctx, shown, x + w / 2, y + 44, 21, "#8ef2d2", "center", "bold", "monospace");
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"];
    keys.forEach((key, i) => {
      const kx = x + 34 + (i % 3) * 38, ky = y + 72 + Math.floor(i / 3) * 30;
      ctx.fillStyle = key === "↵" ? "#8a6a2f" : "#28424f";
      rr(ctx, kx, ky, 32, 24, 6); ctx.fill();
      ctx.strokeStyle = "rgba(242,193,78,0.5)"; ctx.lineWidth = 1; ctx.stroke();
      text(ctx, key, kx + 16, ky + 13, 14, PALETTE.cream);
    });
    const blink = Math.sin(t * 4) > 0 ? "#ff5a4a" : "#7a2018";
    ctx.fillStyle = blink; ctx.beginPath(); ctx.arc(x + w - 26, y + 26, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (hover) ring(ctx, x - 6, y - 6, w + 12, h + 12);
  plaque(ctx, x + w / 2, y - 18, "LOCK 1 · KEYPAD SAFE");
}

function drawVaultDial(ctx, state, hover) {
  const cx = 916, cy = 216, r = 96;
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.fillStyle = gradient(ctx, cx - r, cy - r, cx + r, cy + r,
    [[0, "#33565f"], [0.55, "#1d3d4a"], [1, "#122b38"]]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 5; ctx.strokeStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = "rgba(242,193,78,0.45)";
  ctx.beginPath(); ctx.arc(cx, cy, r - 20, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = "#0c1e28";
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12), 5, 0, Math.PI * 2); ctx.fill();
  }
  // Three combination wheels across the hub.
  state.dials.forEach((value, i) => {
    const wx = cx - 52 + i * 52;
    ctx.fillStyle = state.dialOpen ? "#1d4d38" : "#0a1f2b";
    rr(ctx, wx - 21, cy - 30, 42, 60, 9); ctx.fill();
    ctx.strokeStyle = state.dialOpen ? "#7fe0a8" : PALETTE.gold; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, String((value + 59) % 60).padStart(2, "0"), wx, cy - 19, 13, "rgba(253,246,224,0.45)", "center", "bold", "monospace");
    text(ctx, String(value).padStart(2, "0"), wx, cy + 1, 24, state.dialOpen ? "#7fe0a8" : PALETTE.cream, "center", "bold", "monospace");
    text(ctx, String((value + 1) % 60).padStart(2, "0"), wx, cy + 21, 13, "rgba(253,246,224,0.45)", "center", "bold", "monospace");
  });
  text(ctx, state.dialOpen ? "BOLTS DRAWN" : "SET BY THE TIDE LOG", cx, cy + 58, 15,
    state.dialOpen ? "#7fe0a8" : PALETTE.parchment);
  // Spokes of the great wheel behind the dials.
  ctx.strokeStyle = "rgba(201,151,63,0.55)"; ctx.lineWidth = 7; ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
    ctx.lineTo(cx + Math.cos(a) * 84, cy + Math.sin(a) * 84);
    ctx.stroke();
  }
  if (hover) { ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  plaque(ctx, cx, cy - r - 20, "LOCK 2 · COMBINATION DIAL");
}

function drawHatch(ctx, state, hover, t) {
  const x = 1064, y = 118, w = 178, h = 238;
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
  ctx.fillStyle = gradient(ctx, x, y, x + w, y + h,
    state.hatchOpen ? [[0, "#ffe9b0"], [1, "#d97742"]] : [[0, "#5a3d1e"], [0.5, "#43300f"], [1, "#2e2008"]]);
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 4; rr(ctx, x + 6, y + 6, w - 12, h - 12, 12); ctx.stroke();
  if (state.hatchOpen) {
    text(ctx, "STAIRS UP", x + w / 2, y + 70, 22, "#5e3410");
    text(ctx, "dry air, gulls,", x + w / 2, y + 104, 15, "#7a4a16", "center", "italic");
    text(ctx, "morning coming", x + w / 2, y + 126, 15, "#7a4a16", "center", "italic");
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = "rgba(94,52,16,0.5)";
      ctx.fillRect(x + 22 + i * 6, y + h - 34 - i * 22, w - 44 - i * 12, 10);
    }
  } else {
    ctx.strokeStyle = "rgba(20,12,4,0.65)"; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y + 10); ctx.lineTo(x + (w / 4) * i, y + h - 10); ctx.stroke(); }
    // Chain + padlock across the hatch.
    ctx.strokeStyle = "#9fb4bc"; ctx.lineWidth = 6; ctx.setLineDash([10, 5]);
    ctx.beginPath(); ctx.moveTo(x + 8, y + 62); ctx.quadraticCurveTo(x + w / 2, y + 104, x + w - 8, y + 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, y + 150); ctx.quadraticCurveTo(x + w / 2, y + 112, x + w - 8, y + 150); ctx.stroke();
    ctx.setLineDash([]);
    const px = x + w / 2, py = y + 108;
    ctx.strokeStyle = "#c8d6dc"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(px, py - 16, 17, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = gradient(ctx, px - 26, py, px + 26, py + 48, [[0, "#e8bc62"], [1, "#9a7024"]]);
    rr(ctx, px - 27, py - 14, 54, 50, 10); ctx.fill();
    ctx.strokeStyle = "#5e4416"; ctx.lineWidth = 2.5; rr(ctx, px - 27, py - 14, 54, 50, 10); ctx.stroke();
    ctx.fillStyle = "#2e2008";
    ctx.beginPath(); ctx.arc(px, py + 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 3.5, py + 6, 7, 14);
    // Crank wheel socket below the padlock.
    const wy = y + 196;
    ctx.strokeStyle = state.dialOpen ? PALETTE.gold : "#8a97a0"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(px, wy, 27, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + t * (state.dialOpen ? 0.6 : 0);
      ctx.beginPath(); ctx.moveTo(px, wy);
      ctx.lineTo(px + Math.cos(a) * 27, wy + Math.sin(a) * 27); ctx.stroke();
    }
    text(ctx, state.dialOpen ? "FIT CRANK · TURN" : "BOLTED SHUT", px, y + h - 16, 13,
      state.dialOpen ? PALETTE.gold : "#c8b490");
  }
  if (hover) ring(ctx, x - 6, y - 6, w + 12, h + 12);
  plaque(ctx, x + w / 2, y - 20, "LOCK 3 · PADLOCKED HATCH");
}

function drawLantern(ctx, t) {
  const x = 602, y = 92 + Math.sin(t * 1.6) * 3;
  ctx.strokeStyle = "#2e2008"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, ROOM_TOP); ctx.lineTo(x, y - 26); ctx.stroke();
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 92);
  glow.addColorStop(0, "rgba(255,205,110,0.85)");
  glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 92, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2a10"; rr(ctx, x - 15, y - 27, 30, 8, 3); ctx.fill();
  ctx.fillStyle = "#ffd98a"; rr(ctx, x - 12, y - 19, 24, 34, 7); ctx.fill();
  ctx.fillStyle = "#ff9d3c";
  ctx.beginPath(); ctx.ellipse(x, y + 2, 5.5, 10 + Math.sin(t * 9) * 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3a2a10"; ctx.lineWidth = 3; rr(ctx, x - 12, y - 19, 24, 34, 7); ctx.stroke();
  ctx.fillStyle = "#3a2a10"; rr(ctx, x - 15, y + 15, 30, 8, 3); ctx.fill();
}

function drawShelf(ctx) {
  const x = 40, y = 288;
  ctx.fillStyle = "#4a3013"; rr(ctx, x, y + 44, 196, 10, 4); ctx.fill();
  const books = ["#7a2e2e", "#14606e", "#8a6a2f", "#3d5a2e", "#5e3a6e", "#a34a24"];
  books.forEach((color, i) => {
    ctx.fillStyle = color;
    rr(ctx, x + 8 + i * 17, y + 44 - 34 - (i % 3) * 4, 14, 34 + (i % 3) * 4, 2); ctx.fill();
    ctx.fillStyle = "rgba(242,193,78,0.8)"; ctx.fillRect(x + 10 + i * 17, y + 18, 10, 3);
  });
  // Bottles and a ship in a bottle.
  for (let i = 0; i < 3; i++) {
    const bx = x + 122 + i * 24;
    ctx.fillStyle = ["#2b8a94", "#7fe0a8", "#d97742"][i];
    rr(ctx, bx, y + 16, 15, 28, 5); ctx.fill();
    ctx.fillRect(bx + 4, y + 6, 7, 12);
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(bx + 3, y + 20, 3, 18);
  }
  
}

function drawWater(ctx, state, t) {
  const level = waterLevel(state);
  const depth = 10 + level * 150;
  const top = ROOM_BOTTOM - depth;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP); ctx.clip();
  ctx.fillStyle = gradient(ctx, 0, top, 0, ROOM_BOTTOM,
    [[0, "rgba(43,138,148,0.55)"], [0.25, "rgba(20,96,110,0.78)"], [1, "rgba(8,44,62,0.94)"]]);
  ctx.beginPath();
  ctx.moveTo(0, ROOM_BOTTOM);
  for (let x = 0; x <= W; x += 10) {
    ctx.lineTo(x, top + Math.sin(x / 46 + t * 2.2) * 4 + Math.sin(x / 19 - t * 3.1) * 2);
  }
  ctx.lineTo(W, ROOM_BOTTOM);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(190,240,240,0.8)"; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 10) {
    const y = top + Math.sin(x / 46 + t * 2.2) * 4 + Math.sin(x / 19 - t * 3.1) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Lantern light shimmering on the flood.
  ctx.fillStyle = "rgba(255,205,110,0.30)";
  for (let i = 0; i < 9; i++) {
    const sx = 240 + Math.sin(t * 2 + i * 1.7) * 46 + i * 7;
    ctx.fillRect(sx, top + 8 + i * (depth / 10), 34 - i * 2, 3);
  }
  ctx.restore();
  return top;
}

export function ring(ctx, x, y, w, h) {
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 6]);
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.setLineDash([]);
}

export function drawKeyIcon(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.rotate(-0.5);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-14, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(26, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.moveTo(26, 0); ctx.lineTo(26, 13); ctx.stroke();
  ctx.restore();
}

export function drawRoom(ctx, state, t, hover) {
  drawWalls(ctx, t);
  drawPorthole(ctx, t);
  drawShelf(ctx);
  drawTideChart(ctx, hover === "chart");
  drawTelescopeAndDrawer(ctx, state, hover === "drawer");
  drawSafe(ctx, state, hover === "safe", t);
  drawVaultDial(ctx, state, hover === "dial");
  drawHatch(ctx, state, hover === "hatch", t);
  drawLantern(ctx, t);
  drawWater(ctx, state, t);
  // Vignette for unease at the edges.
  const v = ctx.createRadialGradient(W / 2, 225, 340, W / 2, 225, 820);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(2,10,16,0.5)");
  ctx.fillStyle = v;
  ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
}
