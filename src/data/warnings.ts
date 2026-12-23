import { readJson, writeJson } from "./store";

const FILE = "warnings.json";

export interface Warning {
  reason: string;
  date: string; // ISO date
  moderatorId: string;
}

// Key: "<guildId>-<userId>"
type Store = Record<string, Warning[]>;

export function addWarning(guildId: string, userId: string, w: Warning): Warning[] {
  const store = readJson<Store>(FILE, {});
  const key = `${guildId}-${userId}`;
  const list = store[key] ?? [];
  list.push(w);
  store[key] = list;
  writeJson(FILE, store);
  return list;
}
