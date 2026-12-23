import {
  GuildMember,
  TextChannel,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
} from "discord.js";
import {
  recordJoin,
  getRecentJoinCount,
  setRaidLocked,
  isRaidLocked,
  getAlertChannel,
  getVerifyConfig,
  getRaidSettings,
} from "../data/security";

export async function handleSecurityJoin(member: GuildMember): Promise<void> {
  const { guild } = member;
  recordJoin(guild.id, member.id);

  const joinCount = getRecentJoinCount(guild.id);
  const alertChanId = getAlertChannel(guild.id);

  // Raid mode is set with /security-setup raid-mode:
  //   "alert" (default) = only warn the mods, so a big wave of real
  //                       new players (e.g. from a video) never locks the server
  //   "lock"            = warn the mods AND lock every text channel
  //   "off"             = do nothing
  const raid = getRaidSettings(guild.id);

  // ── Raid detection ───────────────────────────────────────────────────────
  if (raid.mode !== "off" && joinCount >= raid.threshold && !isRaidLocked(guild.id)) {
    setRaidLocked(guild.id, true);
    console.log(`[RAID] ${joinCount} joins in 10s in ${guild.name} (mode: ${raid.mode})`);

    const lockedChannels: string[] = [];
    if (raid.mode === "lock") {
      for (const [, channel] of guild.channels.cache) {
        if (channel.type !== ChannelType.GuildText) continue;
        try {
          await (channel as TextChannel).permissionOverwrites.edit(guild.roles.everyone, {
            SendMessages: false,
          });
          lockedChannels.push(channel.name);
        } catch {
          // Skip channels bot can't edit
        }
      }
    } else {
      // Alert only: allow another alert after 5 minutes
      setTimeout(() => setRaidLocked(guild.id, false), 5 * 60 * 1000);
    }

    // Alert admins
    const alertEmbed = new EmbedBuilder()
      .setTitle(raid.mode === "lock" ? "🚨 RAID DETECTED — Server Locked!" : "⚠️ Lots of people joining fast")
      .setDescription(
        (raid.mode === "lock"
          ? [
              `**${joinCount} accounts** joined within 10 seconds.`,
              "",
              `**Locked channels:** ${lockedChannels.length}`,
              "",
              "Use `/lockdown unlock` to restore access once the threat is clear.",
            ]
          : [
              `**${joinCount} accounts** joined within 10 seconds.`,
              "",
              "Nothing was locked. If this is a raid, use `/lockdown lock`.",
              "If it's real new players, you can ignore this.",
            ]
        ).join("\n")
      )
      .setColor(raid.mode === "lock" ? 0xff0000 : 0xf39c12)
      .setTimestamp();

    const alertChannel = alertChanId
      ? (guild.channels.cache.get(alertChanId) as TextChannel | undefined)
      : (guild.channels.cache.find(
          (c) =>
            c.type === ChannelType.GuildText &&
            (c.name.includes("mod") || c.name.includes("admin") || c.name.includes("log"))
        ) as TextChannel | undefined);

    await alertChannel?.send({ embeds: [alertEmbed] }).catch(() => {});
    return;
  }

  // ── Verification gate ────────────────────────────────────────────────────
  const { channelId: verifyChanId, roleId: verifyRoleId } = getVerifyConfig(guild.id);
  if (!verifyChanId || !verifyRoleId) return;

  const verifyChannel = guild.channels.cache.get(verifyChanId) as TextChannel | undefined;
  if (!verifyChannel) return;

  const embed = new EmbedBuilder()
    .setTitle("👋 Welcome! Please verify to access the server.")
    .setDescription(`${member}, click the button below to verify you're a human and gain access.`)
    .setColor(0x3498db);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`verify_${member.id}`)
      .setLabel("✅ Verify Me")
      .setStyle(ButtonStyle.Success)
  );

  const msg = await verifyChannel.send({ embeds: [embed], components: [row] }).catch(() => null);
  if (!msg) return;

  try {
    const btn = await msg.awaitMessageComponent({
      filter: (i) => i.customId === `verify_${member.id}` && i.user.id === member.id,
      time: 10 * 60 * 1000, // 10 minutes
    });

    // Grant the verify role
    await member.roles.add(verifyRoleId).catch(() => {});
    await btn.reply({ content: "✅ You're verified! Welcome to the server.", flags: MessageFlags.Ephemeral });
    await msg.delete().catch(() => {});
  } catch {
    // Timed out — delete the prompt
    await msg.delete().catch(() => {});
  }
}
