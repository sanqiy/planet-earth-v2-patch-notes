// Planet Earth v2.0 Patch Notes — make.fun bounty entry.
//
// The entry is a single line in the voice of a software changelog for
// Planet Earth v2.0: a fix that finally shipped, a regression nobody asked
// for, or a known issue the planet still carries. A judge with the taste
// of a dry tech and comedy editor reads the lines two at a time and keeps
// the one that lands funnier and more clever.
//
// The note packs all three changelog beats into one line: a fix that
// finally shipped (Mondays no longer last 48 hours), a regression nobody
// asked for (the climate is still running on 1998 settings), and a known
// issue the planet still carries (users keep deleting the rainforest).
// Dry, flat, and — like the best patch notes — funnier the flatter it is.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The patch note. One line, no trailing newline in the file.
const NOTE =
  "v2.0.1 — Fixed: Mondays no longer last 48 hours. Regression: the climate is still on 1998 settings. Known issue: users keep deleting the rainforest.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 180 characters,
// not only white space. Only a valid entry goes before the judge; an
// invalid one is listed with 0 and no rate, and takes no prize. Refuse to
// write anything that would fail the gate instead of shipping it.
// A second guard: the entry is one line, so it must hold no newline.
function validate(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 180) {
    throw new Error(`Patch note must be 1-180 characters, got ${chars}.`);
  }
  if (line.trim().length === 0) {
    throw new Error("Patch note must not be only white space.");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("Patch note must be a single line with no newline.");
  }
}

// The grader runs this in a sandbox where /output exists. MAKEFUN_OUTPUT_DIR
// (or MAKEFUN_OUTPUT for a full path) only exists so the entry can be
// tested locally without that sandbox.
function outputPath(): string {
  if (process.env.MAKEFUN_OUTPUT) return process.env.MAKEFUN_OUTPUT;
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return join(dir, "entry.txt");
}

function main(): void {
  validate(NOTE);
  const path = outputPath();
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, NOTE, "utf8");
  // Read-back verification: what the grader will read must be exactly
  // what was intended — same bytes, same characters, still one line, and
  // still inside the 1-180 gate after a UTF-8 round trip.
  const back = readFileSync(path, "utf8");
  if (back !== NOTE) {
    throw new Error("Read-back mismatch: entry.txt does not match the patch note.");
  }
  validate(back);
  console.log(`Wrote ${[...NOTE].length} characters to ${path}`);
  console.log("Read-back verified: entry matches the patch note exactly.");
}

main();
