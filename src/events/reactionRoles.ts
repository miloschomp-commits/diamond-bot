import { MessageReaction, User, PartialMessageReaction, PartialUser, GuildMember } from "discord.js";
import { getVerifyMessage } from "../data/verify";

// Reacting ✅ on the /send-verify rules message gives "member" and removes "newbie".
// Removing the ✅ does the opposite.

const CHECKMARK = "✅";
const MEMBER_ROLE_NAME = "member";
const NEWBIE_ROLE_NAME = "newbie";

async function getVerifyMember(
  reaction: MessageReaction | PartialMessageReaction,
  user: User | PartialUser
): Promise<GuildMember | null> {
  if (user.bot) return null;
  if (reaction.emoji.name !== CHECKMARK) return null;

  // Fetch partial data if needed
  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch {
      return null;
    }
  }

  const message = reaction.message;
  const saved = getVerifyMessage();
  // Only fire on the rules message the bot posted with /send-verify
  if (!saved.messageId || message.id !== saved.messageId) return null;
  if (saved.guildId && message.guildId !== saved.guildId) return null;

  const guild = message.guild;
  if (!guild) return null;
  try {
    return await guild.members.fetch(user.id);
  } catch {
    return null;
  }
}

function findRoles(member: GuildMember) {
  const roles = member.guild.roles.cache;
  const memberRole = roles.find((r) => r.name.toLowerCase() === MEMBER_ROLE_NAME);
  const newbieRole = roles.find((r) => r.name.toLowerCase() === NEWBIE_ROLE_NAME);
  if (!memberRole) console.warn(`[ReactionRoles] Could not find role named "${MEMBER_ROLE_NAME}"`);
  return { memberRole, newbieRole };
}

export async function handleReactionRoleAdd(
  reaction: MessageReaction | PartialMessageReaction,
  user: User | PartialUser
): Promise<void> {
  const member = await getVerifyMember(reaction, user);
  if (!member) return;
  const { memberRole, newbieRole } = findRoles(member);
  if (!memberRole) return;

  try {
    if (!member.roles.cache.has(memberRole.id)) {
      await member.roles.add(memberRole, "Reacted ✅ to verification message");
    }
    if (newbieRole && member.roles.cache.has(newbieRole.id)) {
      await member.roles.remove(newbieRole, "Reacted ✅ to verification message");
    }
    console.log(`[ReactionRoles] ✅ Promoted ${member.user.tag} → Member`);
  } catch (err) {
    console.error("[ReactionRoles] Failed to update roles:", err);
  }
}

export async function handleReactionRoleRemove(
  reaction: MessageReaction | PartialMessageReaction,
  user: User | PartialUser
): Promise<void> {
  const member = await getVerifyMember(reaction, user);
  if (!member) return;
  const { memberRole, newbieRole } = findRoles(member);
  if (!memberRole) return;

  try {
    if (member.roles.cache.has(memberRole.id)) {
      await member.roles.remove(memberRole, "Removed ✅ from verification message");
    }
    if (newbieRole && !member.roles.cache.has(newbieRole.id)) {
      await member.roles.add(newbieRole, "Removed ✅ from verification message");
    }
    console.log(`[ReactionRoles] Removed Member from ${member.user.tag} (un-reacted)`);
  } catch (err) {
    console.error("[ReactionRoles] Failed to update roles:", err);
  }
}
