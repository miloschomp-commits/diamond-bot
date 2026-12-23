import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { claimDaily, getBalance } from "../../data/economy";

export const daily = {
  data: new SlashCommandBuilder()
    .setName("daily")
    .setDescription("Claim your daily 1,000 Diamonds"),

  async execute(interaction: ChatInputCommandInteraction) {
    const result = claimDaily(interaction.user.id);

    if (!result.success) {
      const hours = Math.floor(result.hoursLeft!);
      const minutes = Math.floor((result.hoursLeft! - hours) * 60);

      const embed = new EmbedBuilder()
        .setTitle("Already Claimed")
        .setDescription(
          `You already claimed your daily reward! Come back in **${hours}h ${minutes}m**.`
        )
        .setColor(0xe74c3c);

      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      return;
    }

    const newBalance = getBalance(interaction.user.id);

    const embed = new EmbedBuilder()
      .setTitle("Daily Reward Claimed!")
      .setDescription(
        `You received **1,000 Diamonds**!\nNew balance: **${newBalance.toLocaleString()} Diamonds**`
      )
      .setColor(0x2ecc71)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
