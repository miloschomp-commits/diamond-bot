import { readJson, writeJson } from "./store";

// Settings from /security-setup are saved to data/security.json so they
// survive restarts. Recent joins (for raid detection) and the "is locked"
// flag are kept in memory only, on purpose.

const FILE = "security.json";

export type RaidMode = "lock" | "alert" | "off";
export const DEFAULT_RAID_MODE: RaidMode = "alert";
export const DEFAULT_RAID_THRESHOLD = 10;

interface SavedSettings {
  alertChannelId?: string;
  verifyChannelId?: string;
  verifyRoleId?: string;
  logChannelId?: string;
  raidMode?: RaidMode;
  raidThreshold?: number;
}

type SavedStore = Record<string, SavedSettings>;

interface LiveState {
  recentJoins: { userId: string; at: number }[];
  raidLocked: boolean;
}

const live = new Map<string, LiveState>();

function getLive(guildId: string): LiveState {
  let s = live.get(guildId);
  if (!s) {
    s = { recentJoins: [], raidLocked: false };
    live.set(guildId, s);
  }
  return s;
}

function getSaved(guildId: string): SavedSettings {
  return readJson<SavedStore>(FILE, {})[guildId] ?? {};
}

function updateSaved(guildId: string, changes: Partial<SavedSettings>): void {
  const store = readJson<SavedStore>(FILE, {});
  store[guildId] = { ...(store[guildId] ?? {}), ...changes };
  writeJson(FILE, store);
}

export function recordJoin(guildId: string, userId: string): void {
  const gs = getLive(guildId);
  const now = Date.now();
  gs.recentJoins.push({ userId, at: now });
  // Keep only last 60 seconds
  gs.recentJoins = gs.recentJoins.filter((j) => now - j.at < 60_000);
}

export function getRecentJoinCount(guildId: string): number {
  const now = Date.now();
  return getLive(guildId).recentJoins.filter((j) => now - j.at < 10_000).length;
}

export function setRaidLocked(guildId: string, locked: boolean): void {
  getLive(guildId).raidLocked = locked;
}

export function isRaidLocked(guildId: string): boolean {
  return getLive(guildId).raidLocked;
}

export function setAlertChannel(guildId: string, channelId: string): void {
  updateSaved(guildId, { alertChannelId: channelId });
}

export function getAlertChannel(guildId: string): string | undefined {
  return getSaved(guildId).alertChannelId;
}

export function setVerifyConfig(guildId: string, channelId: string, roleId: string): void {
  updateSaved(guildId, { verifyChannelId: channelId, verifyRoleId: roleId });
}

export function getVerifyConfig(guildId: string): { channelId?: string; roleId?: string } {
  const s = getSaved(guildId);
  return { channelId: s.verifyChannelId, roleId: s.verifyRoleId };
}

export function setLogChannel(guildId: string, channelId: string): void {
  updateSaved(guildId, { logChannelId: channelId });
}

export function getLogChannel(guildId: string): string | undefined {
  return getSaved(guildId).logChannelId;
}

export function setRaidSettings(guildId: string, mode: RaidMode, threshold?: number): void {
  updateSaved(guildId, threshold ? { raidMode: mode, raidThreshold: threshold } : { raidMode: mode });
}

export function getRaidSettings(guildId: string): { mode: RaidMode; threshold: number } {
  const s = getSaved(guildId);
  return {
    mode: s.raidMode ?? DEFAULT_RAID_MODE,
    threshold: s.raidThreshold ?? DEFAULT_RAID_THRESHOLD,
  };
}
