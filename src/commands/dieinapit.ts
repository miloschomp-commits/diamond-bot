import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { banUser, isAlreadyBanned } from "../data/pit";

export const dieInAPit = {
  data: new SlashCommandBuilder()
    .setName("dieinapit")
    .setDescription("Forfeit all your Diamonds and take a 24-hour break. You'll come back with 15,000 fresh Diamonds!"),

  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id;

    if (isAlreadyBanned(userId)) {
      await interaction.reply({
        content: "You're already in the pit... sit tight, you'll be back soon! 🕳️",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const unbannedAt = banUser(userId);
    const unbanTimestamp = Math.floor(unbannedAt / 1000);

    const embed = new EmbedBuilder()
      .setTitle("🕳️ You Dove Into The Pit")
      .setDescription(
        `Goodbye, ${interaction.user.displayName}! You have voluntarily yeeted yourself into the pit.\n\n` +
        `All Diamond commands are locked for you until <t:${unbanTimestamp}:F> (<t:${unbanTimestamp}:R>).\n\n` +
        `When you emerge, your balance will be reset to **15,000 💎** and you'll be ready to go again.\n\n` +
        `*See you on the other side... if you make it.* 🫡`
      )
      .setColor(0x2c2f33)
      .setFooter({ text: "No refunds. No early exits. You chose this." })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
