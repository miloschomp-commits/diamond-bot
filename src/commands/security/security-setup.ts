import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ChannelType,
  MessageFlags,
} from "discord.js";
import {
  setAlertChannel,
  setVerifyConfig,
  setLogChannel,
  setRaidSettings,
  getRaidSettings,
  getVerifyConfig,
  getAlertChannel,
  getLogChannel,
  RaidMode,
  DEFAULT_RAID_THRESHOLD,
} from "../../data/security";

export const securitySetup = {
  data: new SlashCommandBuilder()
    .setName("security-setup")
    .setDescription("Configure security settings (admin only)")
    .addSubcommand((sub) =>
      sub
        .setName("alert-channel")
        .setDescription("Set where raid/security alerts are sent")
        .addChannelOption((opt) =>
          opt.setName("channel").setDescription("Alert channel").addChannelTypes(ChannelType.GuildText).setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("verify")
        .setDescription("Set up member verification gate")
        .addChannelOption((opt) =>
          opt.setName("channel").setDescription("Verification channel").addChannelTypes(ChannelType.GuildText).setRequired(true)
        )
        .addRoleOption((opt) =>
          opt.setName("role").setDescription("Role to grant on verification").setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("log-channel")
        .setDescription("Set the security action log channel")
        .addChannelOption((opt) =>
          opt.setName("channel").setDescription("Log channel").addChannelTypes(ChannelType.GuildText).setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("raid-mode")
        .setDescription("What to do when lots of people join at once")
        .addStringOption((opt) =>
          opt
            .setName("mode")
            .setDescription("What the bot does")
            .setRequired(true)
            .addChoices(
              { name: "Alert mods only (default)", value: "alert" },
              { name: "Alert mods and lock all channels", value: "lock" },
              { name: "Off", value: "off" }
            )
        )
        .addIntegerOption((opt) =>
          opt
            .setName("joins")
            .setDescription(`How many joins within 10 seconds count as a raid (default ${DEFAULT_RAID_THRESHOLD})`)
            .setMinValue(3)
            .setMaxValue(100)
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub.setName("show").setDescription("Show the current security settings")
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    const sub = interaction.options.getSubcommand();
    const { guild } = interaction;
    if (!guild) return;

    if (sub === "alert-channel") {
      const channel = interaction.options.getChannel("channel", true);
      setAlertChannel(guild.id, channel.id);
      await interaction.reply({
        embeds: [new EmbedBuilder().setTitle("✅ Alert Channel Set").setDescription(`Security alerts will be sent to ${channel}.`).setColor(0x2ecc71)],
        flags: MessageFlags.Ephemeral,
      });
    } else if (sub === "verify") {
      const channel = interaction.options.getChannel("channel", true);
      const role = interaction.options.getRole("role", true);
      setVerifyConfig(guild.id, channel.id, role.id);
      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle("✅ Verification Gate Set")
            .setDescription(`New members will be prompted in ${channel} and granted ${role} on verification.\n\n**Make sure new members can only see the verify channel until they verify!**`)
            .setColor(0x2ecc71),
        ],
        flags: MessageFlags.Ephemeral,
      });
    } else if (sub === "log-channel") {
      const channel = interaction.options.getChannel("channel", true);
      setLogChannel(guild.id, channel.id);
      await interaction.reply({
        embeds: [new EmbedBuilder().setTitle("✅ Log Channel Set").setDescription(`Security actions will be logged in ${channel}.`).setColor(0x2ecc71)],
        flags: MessageFlags.Ephemeral,
      });
    } else if (sub === "raid-mode") {
      const mode = interaction.options.getString("mode", true) as RaidMode;
      const joins = interaction.options.getInteger("joins") ?? undefined;
      setRaidSettings(guild.id, mode, joins);
      const now = getRaidSettings(guild.id);
      const text =
        mode === "off"
          ? "Raid detection is **off**."
          : `If **${now.threshold}** or more people join within 10 seconds, the bot will ${
              mode === "lock" ? "**alert the mods and lock all channels**" : "**alert the mods** (nothing gets locked)"
            }.`;
      await interaction.reply({
        embeds: [new EmbedBuilder().setTitle("✅ Raid Mode Set").setDescription(text).setColor(0x2ecc71)],
        flags: MessageFlags.Ephemeral,
      });
    } else if (sub === "show") {
      const raid = getRaidSettings(guild.id);
      const verify = getVerifyConfig(guild.id);
      const alert = getAlertChannel(guild.id);
      const log = getLogChannel(guild.id);
      const raidText =
        raid.mode === "off"
          ? "Off"
          : `${raid.mode === "lock" ? "Alert + lock channels" : "Alert mods only"} at ${raid.threshold} joins in 10s`;
      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle("🔒 Security Settings")
            .addFields(
              { name: "Raid mode", value: raidText },
              { name: "Alert channel", value: alert ? `<#${alert}>` : "Not set (uses a channel named mod/admin/log)" },
              { name: "Log channel", value: log ? `<#${log}>` : "Not set" },
              {
                name: "Verify gate",
                value: verify.channelId && verify.roleId ? `<#${verify.channelId}> → <@&${verify.roleId}>` : "Not set",
              }
            )
            .setColor(0x3498db),
        ],
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
