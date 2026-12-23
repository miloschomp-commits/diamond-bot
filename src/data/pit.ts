import { readJson, writeJson } from "./store";

const FILE = "pit.json";

const BAN_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours
export const RESET_BALANCE = 15_000;

interface PitStore {
  [userId: string]: {
    bannedAt: number;
    unbannedAt: number;
  };
}

function load(): PitStore {
  return readJson<PitStore>(FILE, {});
}

function save(store: PitStore): void {
  writeJson(FILE, store);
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
