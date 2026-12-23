import fs from "fs";
import path from "path";

// All saved data lives in one folder. On the host this folder must survive
// restarts (bot-hosting.net keeps it; it is in .gitignore so updates never touch it).
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");

export function dataFile(name: string): string {
  return path.join(DATA_DIR, name);
}

export function readJson<T>(name: string, fallback: T): T {
  const file = dataFile(name);
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, "utf-8")) as T;
    }
  } catch (err) {
    console.error(`[store] Could not read ${name}, using defaults:`, err);
  }
  return fallback;
}

// Write to a temp file first, then swap it in, so a crash mid-save
// can never leave a half-written (corrupt) file behind.
export function writeJson(name: string, value: unknown): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const file = dataFile(name);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
}
