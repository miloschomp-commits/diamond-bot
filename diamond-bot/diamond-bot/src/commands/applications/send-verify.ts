import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  TextChannel,
} from "discord.js";
import { setVerifyMessageId } from "../../data/verify";

const VERIFY_CHANNEL_ID = "1395569190181797959";

export const sendVerify = {
  data: new SlashCommandBuilder()
    .setName("send-verify")
    .setDescription("Post the verification message in the verify channel (members react ✅ to get the Member role)")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.guild?.channels.cache.get(VERIFY_CHANNEL_ID) as TextChannel | undefined;
    if (!channel) {
      await interaction.editReply({
        content: "❌ Could not find the verification channel. Make sure the bot has access to it.",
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
    setVerifyMessageId(message.id);

    await interaction.editReply({
      content: `✅ Verification message posted in <#${VERIFY_CHANNEL_ID}>! Anyone who reacts with ✅ will receive the **Member** role and lose the **Newbie** role.`,
    });
  },
};
