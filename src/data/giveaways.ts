import { readJson, writeJson } from "./store";

const FILE = "giveaways.json";

export interface Giveaway {
  messageId: string;
  channelId: string;
  guildId: string;
  prize: string;
  hostId: string;
  endsAt: number; // ms timestamp
  entrants: string[];
}

// Key: giveaway message ID. Only running giveaways are kept.
type Store = Record<string, Giveaway>;

function load(): Store {
  return readJson<Store>(FILE, {});
}

export function saveGiveaway(g: Giveaway): void {
  const store = load();
  store[g.messageId] = g;
  writeJson(FILE, store);
}

export function getGiveaway(messageId: string): Giveaway | undefined {
  return load()[messageId];
}

export function getAllGiveaways(): Giveaway[] {
  return Object.values(load());
}

export function deleteGiveaway(messageId: string): void {
  const store = load();
  delete store[messageId];
  writeJson(FILE, store);
}

/** Adds the user. Returns the new entry count, or null if they were already in. */
export function addEntrant(messageId: string, userId: string): number | null {
  const store = load();
  const g = store[messageId];
  if (!g) return null;
  if (g.entrants.includes(userId)) return null;
  g.entrants.push(userId);
  writeJson(FILE, store);
  return g.entrants.length;
}
