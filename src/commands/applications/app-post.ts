import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  TextChannel,
  MessageFlags,
} from "discord.js";
import { getApplications, getApplication } from "../../data/applications";

export const appPost = {
  data: new SlashCommandBuilder()
    .setName("app-post")
    .setDescription("Post an application embed with an Apply button (admin only)")
    .addStringOption((opt) =>
      opt
        .setName("id")
        .setDescription("Application ID — use /app-list to find it")
        .setRequired(true)
    )
    .addChannelOption((opt) =>
      opt
        .setName("channel")
        .setDescription("Channel to post in (defaults to current channel)")
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    const { guild } = interaction;
    if (!guild) return;

    const id = interaction.options.getString("id", true);
    const app = getApplication(id);

    if (!app || app.guildId !== guild.id) {
      await interaction.reply({
        content: `No application found with ID \`${id}\`. Use \`/app-list\` to see all IDs.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const targetChannel =
      (interaction.options.getChannel("channel") as TextChannel | null) ??
      (interaction.channel as TextChannel);

    const embed = new EmbedBuilder()
      .setTitle(`📋 ${app.name}`)
      .setDescription(app.description)
      .setColor(0x5865f2)
      .addFields(
        {
          name: "Questions",
          value: app.questions.map((q, i) => `**${i + 1}.** ${q}`).join("\n"),
        },
        {
          name: "How to apply",
          value: "Click the button below to fill out your application!",
        }
      )
      .setFooter({ text: `Application ID: ${app.id}` });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId(`apply_${app.id}`)
        .setLabel("📝 Apply Now")
        .setStyle(ButtonStyle.Primary)
    );

    await targetChannel.send({ embeds: [embed], components: [row] });

    await interaction.reply({
      content: `✅ Application **${app.name}** posted in ${targetChannel}!`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
