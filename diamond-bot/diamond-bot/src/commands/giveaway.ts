import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  TextChannel,
  ChannelType,
} from "discord.js";

export const giveaway = {
  data: new SlashCommandBuilder()
    .setName("giveaway")
    .setDescription("Start a giveaway (admin only)")
    .addStringOption((opt) =>
      opt.setName("prize").setDescription("What are you giving away?").setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt
        .setName("duration")
        .setDescription("How long in minutes")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(10080)
    )
    .addChannelOption((opt) =>
      opt
        .setName("channel")
        .setDescription("Channel to post the giveaway in")
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    const prize = interaction.options.getString("prize", true);
    const duration = interaction.options.getInteger("duration", true);
    const channel =
      (interaction.options.getChannel("channel") as TextChannel | null) ??
      (interaction.channel as TextChannel);

    const endsAt = new Date(Date.now() + duration * 60 * 1000);
    const endsAtTimestamp = Math.floor(endsAt.getTime() / 1000);

    const entrants = new Set<string>();

    const embed = new EmbedBuilder()
      .setTitle("🎉 Giveaway!")
      .setDescription(
        [
          `**Prize:** ${prize}`,
          `**Hosted by:** ${interaction.user}`,
          `**Ends:** <t:${endsAtTimestamp}:R> (<t:${endsAtTimestamp}:f>)`,
          "",
          "Click the button below to enter!",
        ].join("\n")
      )
      .setColor(0xf1c40f)
      .setFooter({ text: "0 entries" })
      .setTimestamp(endsAt);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId("giveaway_enter")
        .setLabel("Enter Giveaway 🎉")
        .setStyle(ButtonStyle.Success)
    );

    const msg = await channel.send({ embeds: [embed], components: [row] });

    await interaction.reply({
      content: `Giveaway started in ${channel}! Ends in **${duration} minute(s)**.`,
      ephemeral: true,
    });

    // Listen for button clicks until the giveaway ends
    const collector = msg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: duration * 60 * 1000,
    });

    collector.on("collect", async (btn) => {
      if (entrants.has(btn.user.id)) {
        await btn.reply({ content: "You're already entered!", ephemeral: true });
        return;
      }
      entrants.add(btn.user.id);

      const updatedEmbed = EmbedBuilder.from(msg.embeds[0]).setFooter({
        text: `${entrants.size} ${entrants.size === 1 ? "entry" : "entries"}`,
      });

      await msg.edit({ embeds: [updatedEmbed] });
      await btn.reply({
        content: "You've entered the giveaway! Good luck! 🎉",
        ephemeral: true,
      });
    });

    collector.on("end", async () => {
      const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId("giveaway_enter")
          .setLabel("Giveaway Ended")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(true)
      );

      if (entrants.size === 0) {
        const noEntriesEmbed = EmbedBuilder.from(msg.embeds[0])
          .setTitle("🎉 Giveaway Ended")
          .setDescription(
            `**Prize:** ${prize}\n\nNo one entered — the giveaway has ended with no winner.`
          )
          .setColor(0x95a5a6);

        await msg.edit({ embeds: [noEntriesEmbed], components: [disabledRow] });
        return;
      }

      const winnerId = [...entrants][Math.floor(Math.random() * entrants.size)];

      const endedEmbed = EmbedBuilder.from(msg.embeds[0])
        .setTitle("🎉 Giveaway Ended!")
        .setDescription(
          [
            `**Prize:** ${prize}`,
            `**Winner:** <@${winnerId}>`,
            `**Total Entries:** ${entrants.size}`,
            "",
            `Congratulations <@${winnerId}>!`,
          ].join("\n")
        )
        .setColor(0x2ecc71);

      await msg.edit({ embeds: [endedEmbed], components: [disabledRow] });
      await channel.send(`🎉 Congratulations <@${winnerId}>! You won **${prize}**!`);
    });
  },
};
