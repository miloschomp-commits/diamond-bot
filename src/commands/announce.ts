import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ChannelType,
  TextChannel,
  MessageFlags,
} from "discord.js";

export const announce = {
  data: new SlashCommandBuilder()
    .setName("announce")
    .setDescription("Send an announcement to a channel")
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription("The channel to send the announcement to")
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("title")
        .setDescription("The announcement title")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("message")
        .setDescription("The announcement message")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("color")
        .setDescription("Embed color (e.g. Red, Blue, Green, Gold)")
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction: ChatInputCommandInteraction) {
    const channel = interaction.options.getChannel("channel") as TextChannel;
    const title = interaction.options.getString("title", true);
    const message = interaction.options.getString("message", true);
    const colorInput = interaction.options.getString("color") || "Blue";

    const colorMap: Record<string, number> = {
      red: 0xff0000,
      blue: 0x3498db,
      green: 0x2ecc71,
      gold: 0xf1c40f,
      purple: 0x9b59b6,
      orange: 0xe67e22,
      pink: 0xe91e63,
    };

    const color = colorMap[colorInput.toLowerCase()] || 0x3498db;

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(message)
      .setColor(color)
      .setTimestamp()
      .setFooter({
        text: `Announced by ${interaction.user.tag}`,
        iconURL: interaction.user.displayAvatarURL(),
      });

    await channel.send({ embeds: [embed] });

    await interaction.reply({
      content: `Announcement sent to ${channel}!`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
