import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "mineData.json");

// ── Upgrade Definitions ────────────────────────────────────────────────────

export const PICKAXE_UPGRADES = [
  { name: "Stone Pickaxe",     emoji: "🪨", perClick: 10,  upgradeCost: 0       },
  { name: "Iron Pickaxe",      emoji: "⚙️", perClick: 20,  upgradeCost: 5_000   },
  { name: "Gold Pickaxe",      emoji: "✨", perClick: 30,  upgradeCost: 15_000  },
  { name: "Diamond Pickaxe",   emoji: "💎", perClick: 50,  upgradeCost: 40_000  },
  { name: "Netherite Pickaxe", emoji: "🖤", perClick: 100, upgradeCost: 100_000 },
];

export const AUTO_MINER_UPGRADES = [
  { name: "No Auto-Miner",        emoji: "❌", autoClicks: 0,  upgradeCost: 0      },
  { name: "Basic Auto-Miner",     emoji: "🤖", autoClicks: 10, upgradeCost: 8_000  },
  { name: "Advanced Auto-Miner",  emoji: "⚡", autoClicks: 30, upgradeCost: 25_000 },
  { name: "Industrial Auto-Miner",emoji: "🏭", autoClicks: 75, upgradeCost: 60_000 },
];

export const FORTUNE_UPGRADES = [
  { name: "No Fortune",  emoji: "❌",      doubleChance: 0,    upgradeCost: 0      },
  { name: "Fortune I",   emoji: "🍀",      doubleChance: 0.10, upgradeCost: 12_000 },
  { name: "Fortune II",  emoji: "🍀🍀",    doubleChance: 0.20, upgradeCost: 35_000 },
  { name: "Fortune III", emoji: "🍀🍀🍀",  doubleChance: 0.35, upgradeCost: 90_000 },
];

// ── Data Types ─────────────────────────────────────────────────────────────

export interface UserMineData {
  userId: string;
  pickaxeTier: number;
  autoMinerTier: number;
  fortuneTier: number;
  totalSessions: number;
  totalClicks: number;
  totalDiamondsMined: number;
}

type Store = Record<string, UserMineData>;

// ── Persistence ────────────────────────────────────────────────────────────

function load(): Store {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf-8")) as Store;
  } catch {
    return {};
  }
}

function save(store: Store): void {
  fs.writeFileSync(FILE, JSON.stringify(store, null, 2));
}

// ── API ────────────────────────────────────────────────────────────────────

export function getMineData(userId: string): UserMineData {
  const store = load();
  if (!store[userId]) {
    store[userId] = {
      userId,
      pickaxeTier: 0,
      autoMinerTier: 0,
      fortuneTier: 0,
      totalSessions: 0,
      totalClicks: 0,
      totalDiamondsMined: 0,
    };
    save(store);
  }
  return store[userId];
}

export function upgradeMineData(
  userId: string,
  field: "pickaxeTier" | "autoMinerTier" | "fortuneTier"
): UserMineData {
  const store = load();
  const data = store[userId] ?? getMineData(userId);
  data[field] += 1;
  store[userId] = data;
  save(store);
  return data;
}

export function recordMineSession(
  userId: string,
  clicks: number,
  diamondsMined: number
): void {
  const store = load();
  const data = store[userId] ?? getMineData(userId);
  data.totalSessions += 1;
  data.totalClicks += clicks;
  data.totalDiamondsMined += diamondsMined;
  store[userId] = data;
  save(store);
}
