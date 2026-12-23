import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
} from "discord.js";
import { addWarning } from "../../data/warnings";

export const warn = {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a member")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The member to warn")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the warning")
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction: ChatInputCommandInteraction) {
    const user = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason", true);

    // Saved to data/warnings.json so the count survives restarts
    const userWarnings = addWarning(interaction.guildId ?? "", user.id, {
      reason,
      date: new Date().toISOString(),
      moderatorId: interaction.user.id,
    });

    const embed = new EmbedBuilder()
      .setTitle("Member Warned")
      .setColor(0xf1c40f)
      .addFields(
        { name: "User", value: `${user.tag}`, inline: true },
        { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
        {
          name: "Total Warnings",
          value: `${userWarnings.length}`,
          inline: true,
        },
        { name: "Reason", value: reason }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    try {
      await user.send(
        `You have been warned in **${interaction.guild?.name}** for: ${reason}`
      );
    } catch {
      // User may have DMs disabled
    }
  },
};
