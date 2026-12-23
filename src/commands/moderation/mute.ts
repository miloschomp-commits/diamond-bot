import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";

export const mute = {
  data: new SlashCommandBuilder()
    .setName("mute")
    .setDescription("Timeout a member (prevents them from chatting)")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The member to mute")
        .setRequired(true)
    )
    .addIntegerOption((option) =>
      option
        .setName("duration")
        .setDescription("Duration in minutes")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(40320)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the mute")
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction: ChatInputCommandInteraction) {
    const user = interaction.options.getUser("user", true);
    const duration = interaction.options.getInteger("duration", true);
    const reason =
      interaction.options.getString("reason") || "No reason provided";
    const member = interaction.guild?.members.cache.get(user.id);

    if (!member) {
      await interaction.reply({
        content: "That user is not in this server.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (!member.moderatable) {
      await interaction.reply({
        content:
          "I cannot mute this user. They may have a higher role than me.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await member.timeout(duration * 60 * 1000, reason);

    const embed = new EmbedBuilder()
      .setTitle("Member Muted")
      .setColor(0xf39c12)
      .addFields(
        { name: "User", value: `${user.tag}`, inline: true },
        { name: "Duration", value: `${duration} minute(s)`, inline: true },
        { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
        { name: "Reason", value: reason }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
