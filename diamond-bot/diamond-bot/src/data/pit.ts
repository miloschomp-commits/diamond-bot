import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "pit.json");

const BAN_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours
export const RESET_BALANCE = 15_000;

interface PitStore {
  [userId: string]: {
    bannedAt: number;
    unbannedAt: number;
  };
}

function load(): PitStore {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf-8")) as PitStore;
  } catch {
    return {};
  }
}

function save(store: PitStore): void {
  fs.writeFileSync(FILE, JSON.stringify(store, null, 2));
}

export function banUser(userId: string): number {
  const store = load();
  const now = Date.now();
  const unbannedAt = now + BAN_DURATION_MS;
  store[userId] = { bannedAt: now, unbannedAt };
  save(store);
  return unbannedAt;
}

export function getPitStatus(userId: string): { banned: boolean; unbannedAt: number | null; expired: boolean } {
  const store = load();
  const entry = store[userId];
  if (!entry) return { banned: false, unbannedAt: null, expired: false };
  const now = Date.now();
  if (now >= entry.unbannedAt) {
    return { banned: false, unbannedAt: entry.unbannedAt, expired: true };
  }
  return { banned: true, unbannedAt: entry.unbannedAt, expired: false };
}

export function clearBan(userId: string): void {
  const store = load();
  delete store[userId];
  save(store);
}

export function isAlreadyBanned(userId: string): boolean {
  return getPitStatus(userId).banned;
}
