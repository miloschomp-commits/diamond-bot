// In-memory security state (resets on restart — intentional for raid detection)

interface GuildSecurity {
  // Raid detection: track recent joins
  recentJoins: { userId: string; at: number }[];
  raidLocked: boolean;
  alertChannelId?: string;
  verifyChannelId?: string;
  verifyRoleId?: string;
  logChannelId?: string;
}

const state = new Map<string, GuildSecurity>();

function getGuild(guildId: string): GuildSecurity {
  if (!state.has(guildId)) {
    state.set(guildId, { recentJoins: [], raidLocked: false });
  }
  return state.get(guildId)!;
}

export function recordJoin(guildId: string, userId: string): GuildSecurity {
  const gs = getGuild(guildId);
  const now = Date.now();
  gs.recentJoins.push({ userId, at: now });
  // Keep only last 60 seconds
  gs.recentJoins = gs.recentJoins.filter((j) => now - j.at < 60_000);
  return gs;
}

export function getRecentJoinCount(guildId: string): number {
  const gs = getGuild(guildId);
  const now = Date.now();
  return gs.recentJoins.filter((j) => now - j.at < 10_000).length;
}

export function setRaidLocked(guildId: string, locked: boolean): void {
  getGuild(guildId).raidLocked = locked;
}

export function isRaidLocked(guildId: string): boolean {
  return getGuild(guildId).raidLocked;
}

export function setAlertChannel(guildId: string, channelId: string): void {
  getGuild(guildId).alertChannelId = channelId;
}

export function getAlertChannel(guildId: string): string | undefined {
  return getGuild(guildId).alertChannelId;
}

export function setVerifyConfig(guildId: string, channelId: string, roleId: string): void {
  const gs = getGuild(guildId);
  gs.verifyChannelId = channelId;
  gs.verifyRoleId = roleId;
}

export function getVerifyConfig(guildId: string): { channelId?: string; roleId?: string } {
  const gs = getGuild(guildId);
  return { channelId: gs.verifyChannelId, roleId: gs.verifyRoleId };
}

export function setLogChannel(guildId: string, channelId: string): void {
  getGuild(guildId).logChannelId = channelId;
}

export function getLogChannel(guildId: string): string | undefined {
  return getGuild(guildId).logChannelId;
}
