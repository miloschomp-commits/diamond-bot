import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ChannelType,
} from "discord.js";
import { setAlertChannel, setVerifyConfig, setLogChannel } from "../../data/security";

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
        ephemeral: true,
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
        ephemeral: true,
      });
    } else if (sub === "log-channel") {
      const channel = interaction.options.getChannel("channel", true);
      setLogChannel(guild.id, channel.id);
      await interaction.reply({
        embeds: [new EmbedBuilder().setTitle("✅ Log Channel Set").setDescription(`Security actions will be logged in ${channel}.`).setColor(0x2ecc71)],
        ephemeral: true,
      });
    }
  },
};
