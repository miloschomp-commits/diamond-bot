import { MessageReaction, User, PartialMessageReaction, PartialUser } from "discord.js";
import { getVerifyMessageId } from "../data/verify";

const GUILD_ID = "1393729710906933499";
const CHECKMARK = "✅";

const MEMBER_ROLE_NAME = "member";
const NEWBIE_ROLE_NAME = "newbie";

export async function handleReactionRoleAdd(
  reaction: MessageReaction | PartialMessageReaction,
  user: User | PartialUser
): Promise<void> {
  if (user.bot) return;

  // Only handle ✅ reactions
  if (reaction.emoji.name !== CHECKMARK) return;

  // Fetch partial data if needed
  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch {
      return;
    }
  }

  const message = reaction.message;
  if (message.guildId !== GUILD_ID) return;

  // Only fire on the specific verify message the bot posted
  const savedMessageId = getVerifyMessageId();
  if (!savedMessageId || message.id !== savedMessageId) return;

  const guild = reaction.client.guilds.cache.get(GUILD_ID);
  if (!guild) return;

  let member;
  try {
    member = await guild.members.fetch(user.id);
  } catch {
    return;
  }

  const memberRole = guild.roles.cache.find(
    (r) => r.name.toLowerCase() === MEMBER_ROLE_NAME
  );
  const newbieRole = guild.roles.cache.find(
    (r) => r.name.toLowerCase() === NEWBIE_ROLE_NAME
  );

  if (!memberRole) {
    console.warn(`[ReactionRoles] Could not find role named "${MEMBER_ROLE_NAME}"`);
    return;
  }

  try {
    if (!member.roles.cache.has(memberRole.id)) {
      await member.roles.add(memberRole, "Reacted ✅ to verification message");
    }
    if (newbieRole && member.roles.cache.has(newbieRole.id)) {
      await member.roles.remove(newbieRole, "Reacted ✅ to verification message");
    }
    console.log(`[ReactionRoles] ✅ Promoted ${user.tag ?? user.id} → Member`);
  } catch (err) {
    console.error("[ReactionRoles] Failed to update roles:", err);
  }
}
