import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  TextChannel,
  ChannelType,
  Client,
  MessageFlags,
} from "discord.js";
import {
  Giveaway,
  saveGiveaway,
  getGiveaway,
  getAllGiveaways,
  deleteGiveaway,
  addEntrant,
} from "../data/giveaways";

// Giveaways are saved to data/giveaways.json, so if the bot restarts while one
// is running it picks up where it left off and still draws a winner.

const BUTTON_ID = "giveaway_enter";
const scheduled = new Set<string>();

function schedule(client: Client, messageId: string, endsAt: number) {
  if (scheduled.has(messageId)) return;
  scheduled.add(messageId);
  const delay = Math.max(0, endsAt - Date.now());
  setTimeout(() => {
    endGiveaway(client, messageId).catch((err) =>
      console.error(`[giveaway] Failed to end giveaway ${messageId}:`, err)
    );
  }, delay);
}

async function endGiveaway(client: Client, messageId: string) {
  scheduled.delete(messageId);
  const g = getGiveaway(messageId);
  if (!g) return;
  deleteGiveaway(messageId);

  const channel = (await client.channels.fetch(g.channelId).catch(() => null)) as TextChannel | null;
  if (!channel) return;
  const msg = await channel.messages.fetch(g.messageId).catch(() => null);

  const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(BUTTON_ID)
      .setLabel("Giveaway Ended")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(true)
  );

  if (g.entrants.length === 0) {
    if (msg) {
      const noEntriesEmbed = EmbedBuilder.from(msg.embeds[0])
        .setTitle("🎉 Giveaway Ended")
        .setDescription(`**Prize:** ${g.prize}\n\nNo one entered — the giveaway has ended with no winner.`)
        .setColor(0x95a5a6);
      await msg.edit({ embeds: [noEntriesEmbed], components: [disabledRow] });
    }
    return;
  }

  const winnerId = g.entrants[Math.floor(Math.random() * g.entrants.length)];

  if (msg) {
    const endedEmbed = EmbedBuilder.from(msg.embeds[0])
      .setTitle("🎉 Giveaway Ended!")
      .setDescription(
        [
          `**Prize:** ${g.prize}`,
          `**Winner:** <@${winnerId}>`,
          `**Total Entries:** ${g.entrants.length}`,
          "",
          `Congratulations <@${winnerId}>!`,
        ].join("\n")
      )
      .setColor(0x2ecc71);
    await msg.edit({ embeds: [endedEmbed], components: [disabledRow] });
  }
  await channel.send(`🎉 Congratulations <@${winnerId}>! You won **${g.prize}**!`);
}

/** Called once when the bot starts: finishes or re-schedules saved giveaways. */
export function resumeGiveaways(client: Client) {
  const all = getAllGiveaways();
  for (const g of all) schedule(client, g.messageId, g.endsAt);
  if (all.length) console.log(`[giveaway] Resumed ${all.length} running giveaway(s).`);
}

/** Handles the "Enter Giveaway" button. Returns true if it was a giveaway button. */
export async function handleGiveawayButton(interaction: ButtonInteraction): Promise<boolean> {
  if (interaction.customId !== BUTTON_ID) return false;

  const g = getGiveaway(interaction.message.id);
  if (!g || Date.now() >= g.endsAt) {
    await interaction.reply({ content: "This giveaway has ended.", flags: MessageFlags.Ephemeral });
    return true;
  }

  const count = addEntrant(g.messageId, interaction.user.id);
  if (count === null) {
    await interaction.reply({ content: "You're already entered!", flags: MessageFlags.Ephemeral });
    return true;
  }

  const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0]).setFooter({
    text: `${count} ${count === 1 ? "entry" : "entries"}`,
  });
  await interaction.update({ embeds: [updatedEmbed] });
  await interaction.followUp({
    content: "You've entered the giveaway! Good luck! 🎉",
    flags: MessageFlags.Ephemeral,
  });
  return true;
}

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

    const endsAtMs = Date.now() + duration * 60 * 1000;
    const endsAtTimestamp = Math.floor(endsAtMs / 1000);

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
      .setTimestamp(new Date(endsAtMs));

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId(BUTTON_ID)
        .setLabel("Enter Giveaway 🎉")
        .setStyle(ButtonStyle.Success)
    );

    const msg = await channel.send({ embeds: [embed], components: [row] });

    const g: Giveaway = {
      messageId: msg.id,
      channelId: channel.id,
      guildId: interaction.guildId ?? "",
      prize,
      hostId: interaction.user.id,
      endsAt: endsAtMs,
      entrants: [],
    };
    saveGiveaway(g);
    schedule(interaction.client, msg.id, endsAtMs);

    await interaction.reply({
      content: `Giveaway started in ${channel}! Ends in **${duration} minute(s)**.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
