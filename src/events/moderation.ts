import { Message } from "discord.js";

const bannedWords = ["spam", "scam"];

const messageCounts = new Map<string, { count: number; timer: NodeJS.Timeout }>();

const SPAM_THRESHOLD = 5;
const SPAM_WINDOW = 5000;

export async function handleModeration(message: Message) {
  if (message.author.bot) return;
  if (!message.inGuild()) return; // ignore DMs

  const content = message.content.toLowerCase();
  for (const word of bannedWords) {
    if (content.includes(word)) {
      await message.delete().catch(() => {});
      const warning = await message.channel
        .send(`${message.author}, that word is not allowed here.`)
        .catch(() => null);
      if (warning) setTimeout(() => warning.delete().catch(() => {}), 5000);
      return;
    }
  }

  const userId = message.author.id;
  const existing = messageCounts.get(userId);

  if (existing) {
    existing.count++;
    if (existing.count >= SPAM_THRESHOLD) {
      const member = message.guild?.members.cache.get(userId);
      if (member && member.moderatable) {
        try {
          await member.timeout(60000, "Auto-moderation: spam detected");
          await message.channel.send(
            `${message.author} has been muted for 1 minute for spamming.`
          );
        } catch (err) {
          console.error("[moderation] Could not auto-mute:", err);
        }
      }
      clearTimeout(existing.timer);
      messageCounts.delete(userId);
      return;
    }
  } else {
    const timer = setTimeout(() => {
      messageCounts.delete(userId);
    }, SPAM_WINDOW);
    messageCounts.set(userId, { count: 1, timer });
  }
}
