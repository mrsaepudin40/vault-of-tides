// The Vault of Tides — hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into /output (or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with
// the kit's vendored buildDossier, byte for byte as the gate rebuilds it.
// The game itself is plain static files: game/index.html plus its ES
// modules, no library, no network request, playable offline in Chrome.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps: dossier text, screenshot count/size, game file budget.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("vault-of-tides: game/, screenshots/ and dossier.json written to " + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error("vault-of-tides: no dossier.json written: " + err.message);
  process.exitCode = 1;
}
