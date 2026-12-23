import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { getApplications } from "../../data/applications";

export const appList = {
  data: new SlashCommandBuilder()
    .setName("app-list")
    .setDescription("List all active applications (admin only)")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    const { guild } = interaction;
    if (!guild) return;

    const apps = getApplications(guild.id);

    if (apps.length === 0) {
      await interaction.reply({ content: "No applications have been created yet. Use `/app-create` to make one.", flags: MessageFlags.Ephemeral });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle("📋 Active Applications")
      .setColor(0x5865f2)
      .setDescription(
        apps.map((a, i) => [
          `**${i + 1}. ${a.name}**`,
          `> ${a.description}`,
          `> **Questions:** ${a.questions.length}`,
          `> **Review channel:** <#${a.reviewChannelId}>`,
          `> **ID:** \`${a.id}\``,
        ].join("\n")).join("\n\n")
      );

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
