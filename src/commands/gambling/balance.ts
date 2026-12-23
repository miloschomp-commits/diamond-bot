import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";
import { getBalance } from "../../data/economy";
import { getPitStatus } from "../../data/pit";

export const balance = {
  data: new SlashCommandBuilder()
    .setName("balance")
    .setDescription("Check your Diamond balance")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Check another user's balance")
        .setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user") || interaction.user;
    const pit = getPitStatus(target.id);
    const isSelf = target.id === interaction.user.id;

    let description: string;
    let color: number;

    if (pit.banned) {
      const ts = Math.floor(pit.unbannedAt! / 1000);
      description = isSelf
        ? `🕳️ You fell in a pit! You'll be back <t:${ts}:R> with **15,000 Diamonds**.`
        : `🕳️ **${target.username}** fell in a pit! They'll be back <t:${ts}:R>.`;
      color = 0x2c2f33;
    } else {
      const bal = getBalance(target.id);
      description = `${isSelf ? "You have" : `${target.username} has`} **${bal.toLocaleString()} Diamonds**`;
      color = 0x00bfff;
    }

    const embed = new EmbedBuilder()
      .setTitle("Diamond Balance")
      .setDescription(description)
      .setColor(color)
      .setThumbnail(target.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
