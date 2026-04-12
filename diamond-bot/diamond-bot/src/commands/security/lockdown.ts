import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ChannelType,
  TextChannel,
} from "discord.js";
import { setRaidLocked, isRaidLocked } from "../../data/security";

export const lockdown = {
  data: new SlashCommandBuilder()
    .setName("lockdown")
    .setDescription("Lock or unlock all server channels (admin only)")
    .addStringOption((opt) =>
      opt
        .setName("action")
        .setDescription("Lock or unlock the server")
        .setRequired(true)
        .addChoices({ name: "Lock", value: "lock" }, { name: "Unlock", value: "unlock" })
    )
    .addStringOption((opt) =>
      opt.setName("reason").setDescription("Reason for the lockdown").setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();
    const action = interaction.options.getString("action", true) as "lock" | "unlock";
    const reason = interaction.options.getString("reason") ?? (action === "lock" ? "No reason given" : "Lockdown lifted");
    const { guild } = interaction;
    if (!guild) return;

    const isLocking = action === "lock";
    setRaidLocked(guild.id, isLocking);

    const affected: string[] = [];
    for (const [, channel] of guild.channels.cache) {
      if (channel.type !== ChannelType.GuildText) continue;
      try {
        await (channel as TextChannel).permissionOverwrites.edit(guild.roles.everyone, {
          SendMessages: isLocking ? false : null,
        });
        affected.push(channel.name);
      } catch {
        // Skip channels the bot can't edit
      }
    }

    const embed = new EmbedBuilder()
      .setTitle(isLocking ? "🔒 Server Locked Down" : "🔓 Server Unlocked")
      .setDescription(
        [
          `**Action:** ${isLocking ? "Locked" : "Unlocked"} by ${interaction.user}`,
          `**Reason:** ${reason}`,
          `**Channels affected:** ${affected.length}`,
        ].join("\n")
      )
      .setColor(isLocking ? 0xff0000 : 0x2ecc71)
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
