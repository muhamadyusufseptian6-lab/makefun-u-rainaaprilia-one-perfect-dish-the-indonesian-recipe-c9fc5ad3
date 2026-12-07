// test-entry.mjs — TDD-lite checks for the One Perfect Dish entry.
// Run: node test-entry.mjs
// Checks (one per kit requirement):
//  1. Gate: /output/entry.txt is UTF-8 text of 1-1000 characters, not only whitespace.
//  2. Determinism: main.ts run twice produces byte-identical output.
//  3. Stdlib-only: main.ts imports nothing outside node: builtins.
//  4. No trailing newline: the written text is exactly the recipe (char count is exact).
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const main = join(dir, "main.ts");
const outDir = join(dir, "output");
const outFile = join(outDir, "entry.txt");

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

// main.ts must exist before any run can pass.
check("main.ts exists", existsSync(main));
if (!existsSync(main)) {
  console.log(`${failures} failure(s)`);
  process.exit(1);
}

// Stdlib-only: only node: imports allowed.
const src = readFileSync(main, "utf8");
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
const requires = [...src.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
const bad = [...imports, ...requires].filter((m) => !m.startsWith("node:"));
check("stdlib-only imports", bad.length === 0, bad.length ? `non-stdlib: ${bad.join(", ")}` : "only node: builtins");

// Determinism: run twice, byte-identical.
function runOnce() {
  execFileSync("node", [main], { cwd: dir, stdio: "pipe" });
  return readFileSync(outFile);
}
const first = runOnce();
const second = runOnce();
check("deterministic (two runs byte-identical)", first.equals(second), `${first.length} bytes`);

// Gate: 1-1000 characters, UTF-8, not only whitespace.
const text = first.toString("utf8");
const chars = [...text].length;
check("gate: 1-1000 characters", chars >= 1 && chars <= 1000, `${chars} chars`);
check("gate: not only whitespace", text.trim().length > 0);
check("no trailing newline", !text.endsWith("\n"), `ends with ${JSON.stringify(text.slice(-12))}`);

// Recipe content: one dish, amounts + steps present.
check("names the dish (RAWON)", text.startsWith("RAWON"));
check("has numbered steps", /1\.\s/.test(text) && /5\.\s/.test(text));
check("has amounts (grams + minutes)", /500g/.test(text) && /2 hours/.test(text));

console.log(failures === 0 ? "ALL CHECKS PASSED" : `${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
