import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { getBalance, addBalance, removeBalance, canAfford } from "../../data/economy";

export const gift = {
  data: new SlashCommandBuilder()
    .setName("gift")
    .setDescription("Gift Diamonds to another player")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("Who to gift Diamonds to").setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt
        .setName("amount")
        .setDescription("How many Diamonds to gift")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const sender = interaction.user;
    const recipient = interaction.options.getUser("user", true);
    const amount = interaction.options.getInteger("amount", true);

    if (recipient.id === sender.id) {
      await interaction.reply({ content: "You can't gift Diamonds to yourself!", flags: MessageFlags.Ephemeral });
      return;
    }

    if (recipient.bot) {
      await interaction.reply({ content: "You can't gift Diamonds to a bot!", flags: MessageFlags.Ephemeral });
      return;
    }

    if (!canAfford(sender.id, amount)) {
      const bal = getBalance(sender.id);
      await interaction.reply({
        content: `You don't have enough Diamonds! Your balance is **${bal.toLocaleString()}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    removeBalance(sender.id, amount);
    addBalance(recipient.id, amount);

    const senderBalance = getBalance(sender.id);
    const recipientBalance = getBalance(recipient.id);

    const embed = new EmbedBuilder()
      .setTitle("💝 Diamond Gift")
      .setDescription(
        `${sender} gifted **${amount.toLocaleString()} Diamonds** to ${recipient}!`
      )
      .setColor(0xe91e8c)
      .addFields(
        { name: `${sender.username}'s Balance`, value: `${senderBalance.toLocaleString()} 💎`, inline: true },
        { name: `${recipient.username}'s Balance`, value: `${recipientBalance.toLocaleString()} 💎`, inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
