import { readJson, writeJson } from "./store";

const FILE = "verify.json";

// Where the /send-verify rules message is. Saved so the ✅ reaction keeps
// working after a restart, and so no server/channel IDs are typed into the code.
export interface VerifyMessage {
  guildId: string | null;
  channelId: string | null;
  messageId: string | null;
}

function load(): VerifyMessage {
  return readJson<VerifyMessage>(FILE, { guildId: null, channelId: null, messageId: null });
}

export function getVerifyMessage(): VerifyMessage {
  const v = load();
  // Files saved by the old version only had messageId
  return { guildId: v.guildId ?? null, channelId: v.channelId ?? null, messageId: v.messageId ?? null };
}

export function setVerifyMessage(guildId: string, channelId: string, messageId: string): void {
  writeJson(FILE, { guildId, channelId, messageId });
}
