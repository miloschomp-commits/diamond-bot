import { readJson, writeJson } from "./store";

const FILE = "economy.json";
const STARTING_BALANCE = 15000;

interface EconomyData {
  balances: Record<string, number>;
  lastDaily: Record<string, string>;
}

function loadData(): EconomyData {
  return readJson<EconomyData>(FILE, { balances: {}, lastDaily: {} });
}

function saveData(data: EconomyData): void {
  writeJson(FILE, data);
}

export function getBalance(userId: string): number {
  const data = loadData();
  if (!(userId in data.balances)) {
    data.balances[userId] = STARTING_BALANCE;
    saveData(data);
  }
  return data.balances[userId];
}

export function setBalance(userId: string, amount: number): void {
  const data = loadData();
  data.balances[userId] = Math.max(0, amount);
  saveData(data);
}

export function addBalance(userId: string, amount: number): number {
  const current = getBalance(userId);
  const newBalance = current + amount;
  setBalance(userId, newBalance);
  return newBalance;
}

export function removeBalance(userId: string, amount: number): number {
  const current = getBalance(userId);
  const newBalance = Math.max(0, current - amount);
  setBalance(userId, newBalance);
  return newBalance;
}

export function canAfford(userId: string, amount: number): boolean {
  return getBalance(userId) >= amount;
}

export function claimDaily(userId: string): { success: boolean; hoursLeft?: number } {
  const data = loadData();
  const now = new Date();
  const lastClaim = data.lastDaily[userId]
    ? new Date(data.lastDaily[userId])
    : null;

  if (lastClaim) {
    const diffMs = now.getTime() - lastClaim.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    if (diffHours < 24) {
      return { success: false, hoursLeft: 24 - diffHours };
    }
  }

  data.lastDaily[userId] = now.toISOString();
  if (!(userId in data.balances)) {
    data.balances[userId] = STARTING_BALANCE;
  }
  data.balances[userId] += 1000;
  saveData(data);
  return { success: true };
}

export function getLeaderboard(): { userId: string; balance: number }[] {
  const data = loadData();
  return Object.entries(data.balances)
    .map(([userId, balance]) => ({ userId, balance }))
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 10);
}
