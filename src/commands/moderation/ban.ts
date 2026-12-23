import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";

export const ban = {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from the server")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The member to ban")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the ban")
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction: ChatInputCommandInteraction) {
    const user = interaction.options.getUser("user", true);
    const reason =
      interaction.options.getString("reason") || "No reason provided";
    const member = interaction.guild?.members.cache.get(user.id);

    if (member && !member.bannable) {
      await interaction.reply({
        content:
          "I cannot ban this user. They may have a higher role than me.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.guild?.members.ban(user, { reason });

    const embed = new EmbedBuilder()
      .setTitle("Member Banned")
      .setColor(0xe74c3c)
      .addFields(
        { name: "User", value: `${user.tag}`, inline: true },
        { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
        { name: "Reason", value: reason }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
