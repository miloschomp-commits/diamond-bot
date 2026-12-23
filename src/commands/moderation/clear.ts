import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  TextChannel,
  MessageFlags,
} from "discord.js";

export const clear = {
  data: new SlashCommandBuilder()
    .setName("clear")
    .setDescription("Delete a number of messages from the channel")
    .addIntegerOption((option) =>
      option
        .setName("amount")
        .setDescription("Number of messages to delete (1-100)")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction: ChatInputCommandInteraction) {
    const amount = interaction.options.getInteger("amount", true);
    const channel = interaction.channel as TextChannel;

    const deleted = await channel.bulkDelete(amount, true);

    await interaction.reply({
      content: `Deleted ${deleted.size} message(s).`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
