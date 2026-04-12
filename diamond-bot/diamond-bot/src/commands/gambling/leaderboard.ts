import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";
import { getLeaderboard } from "../../data/economy";
import { getPitStatus } from "../../data/pit";

export const leaderboard = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Show the top 10 richest players"),

  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    const top = getLeaderboard();

    if (top.length === 0) {
      await interaction.editReply("No players found yet!");
      return;
    }

    const medals = ["🥇", "🥈", "🥉"];

    const lines = await Promise.all(
      top.map(async (entry, i) => {
        let name = `User ${entry.userId}`;
        try {
          const user = await interaction.client.users.fetch(entry.userId);
          name = user.username;
        } catch {
          // user may have left
        }
        const medal = medals[i] || `**#${i + 1}**`;
        const pit = getPitStatus(entry.userId);
        const balText = pit.banned
          ? `🕳️ *fell in a pit*`
          : `**${entry.balance.toLocaleString()} Diamonds**`;
        return `${medal} ${name} — ${balText}`;
      })
    );

    const embed = new EmbedBuilder()
      .setTitle("Diamond Leaderboard — Top 10")
      .setDescription(lines.join("\n"))
      .setColor(0xf1c40f)
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
