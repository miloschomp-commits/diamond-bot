import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  TextChannel,
  ChannelType,
  MessageFlags,
} from "discord.js";
import { setVerifyMessage } from "../../data/verify";

export const sendVerify = {
  data: new SlashCommandBuilder()
    .setName("send-verify")
    .setDescription("Post the rules message (members react ✅ to get the Member role)")
    .addChannelOption((opt) =>
      opt
        .setName("channel")
        .setDescription("Where to post it (default: this channel)")
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const channel =
      (interaction.options.getChannel("channel") as TextChannel | null) ??
      (interaction.channel as TextChannel | null);
    if (!channel || !interaction.guildId) {
      await interaction.editReply({
        content: "❌ Run this in a server text channel, or pick a channel.",
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle("📋 Server Rules & Verification")
      .setDescription(
        "Welcome to the server! Please read the rules below before joining.\n\n" +
        "**─── Server Rules ───**\n\n" +
        "**1.** 🚫 No Spamming\n" +
        "**2.** 🤐 Try to stay away from profanity...\n" +
        "**3.** 💚 This is a kind community\n" +
        "**4.** 🔕 No @everyone or pinging players that don't want to be bugged\n" +
        "**5.** ✊ Nothing racist, homophobic, or offensive\n" +
        "**6.** 🏛️ No controversial topics (politics, religion, etc)\n" +
        "**7.** 🧠 Be respectful and use common sense (if you physically can 😢)\n" +
        "**8.** 🔞 NSFW content not permitted\n" +
        "**9.** 🚧 No Loopholes\n" +
        "**10.** 🎉 You Gotta Have Fun!\n\n" +
        "**─────────────────────**\n\n" +
        "⚠️ You can and will be punished if you decide not to follow the guidelines.\n\n" +
        "Thank you!\n\n" +
        "By reacting with ✅ below, you confirm you have read and agree to these rules. " +
        "You will receive the **Member** role and gain full access to the server!"
      )
      .setColor(0x2ecc71)
      .setFooter({ text: "React with ✅ to agree to the rules and become a Member" });

    const message = await channel.send({ embeds: [embed] });
    await message.react("✅");

    // Save the message ID so the reaction handler knows which message to watch
    setVerifyMessage(interaction.guildId, channel.id, message.id);

    await interaction.editReply({
      content: `✅ Verification message posted in ${channel}! Anyone who reacts with ✅ will receive the **Member** role and lose the **Newbie** role. Removing the ✅ takes Member away again. (Only the newest rules message counts.)`,
    });
  },
};
