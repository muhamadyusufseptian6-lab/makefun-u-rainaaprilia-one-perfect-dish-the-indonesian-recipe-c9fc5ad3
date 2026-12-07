// main.ts — One Perfect Dish: The Indonesian Recipe Bounty.
// Writes ONE concrete Indonesian recipe (Rawon, East Java) to /output/entry.txt.
// Node 22, stdlib only. No network, no randomness, no clock: byte-identical
// on every run. A runtime guard refuses to write outside the kit's
// 1-1000 character gate.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RECIPE = [
  "RAWON — East Java Black Beef Soup",
  "Serves 4 · 30 min active · 2.5hr total",
  "Beef shin 500g, 3cm cubes. Keluak 4, flesh scooped. Shallots 6, garlic 4, candlenuts 3, turmeric, ginger, galangal 2cm each, coriander 1 tsp, chillies 2. Lemongrass 1, bruised. Lime 4 leaves, bay 2. Tamarind 1 tbsp, salt, sugar 1 tsp each. Water 1.5L, oil 2 tbsp.",
  "1. Pound shallots, garlic, candlenuts, turmeric, ginger, galangal, coriander, chillies and keluak to a dark paste, 5 min.",
  "2. Fry the paste over medium heat until fragrant and the oil separates, 8 min.",
  "3. Add beef, lemongrass and leaves; stir 2 min until the meat turns black.",
  "4. Add water and tamarind; simmer low 2 hours until the beef is fork-tender, the broth glossy black.",
  "5. Stir in salt and sugar; rest 10 min.",
  "Serve over rice with bean sprouts, salted egg, sambal, krupuk that shatters over the black broth. The broth smells of keluak and lime leaf, earthy, smoky; one spoonful is dark, deep, gone too soon — ladle seconds before the rice cools.",
].join("\n");

// Kit gate: /output/entry.txt must be UTF-8 text of 1 to 1000 characters,
// not only white space.
const chars = [...RECIPE].length;
if (chars < 1 || chars > 1000) {
  throw new Error(`recipe is ${chars} characters, outside the 1-1000 gate`);
}
if (RECIPE.trim().length === 0) {
  throw new Error("recipe is only white space, outside the gate");
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? process.env.MAKEFUN_OUTPUT_DIR
  : join(here, "output");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), RECIPE, "utf8");
console.log(`wrote ${chars} characters to ${join(outDir, "entry.txt")}`);
