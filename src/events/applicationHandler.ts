import {
  Interaction,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  TextChannel,
  MessageFlags,
} from "discord.js";
import {
  getApplication,
  addSubmission,
  getSubmission,
  updateSubmissionStatus,
} from "../data/applications";

export async function handleApplicationInteraction(interaction: Interaction): Promise<boolean> {
  // ── "Apply Now" button ─────────────────────────────────────────────────────
  if (interaction.isButton() && interaction.customId.startsWith("apply_")) {
    const appId = interaction.customId.replace("apply_", "");
    const app = getApplication(appId);
    if (!app) {
      await interaction.reply({ content: "This application no longer exists.", flags: MessageFlags.Ephemeral });
      return true;
    }

    // Build a modal with up to 5 questions
    const modal = new ModalBuilder()
      .setCustomId(`appmodal_${appId}`)
      .setTitle(app.name.slice(0, 45));

    for (let i = 0; i < Math.min(app.questions.length, 5); i++) {
      modal.addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(
          new TextInputBuilder()
            .setCustomId(`q${i}`)
            .setLabel(app.questions[i].slice(0, 45))
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true)
            .setMaxLength(500)
        )
      );
    }

    await interaction.showModal(modal);
    return true;
  }

  // ── Modal submitted ────────────────────────────────────────────────────────
  if (interaction.isModalSubmit() && interaction.customId.startsWith("appmodal_")) {
    const appId = interaction.customId.replace("appmodal_", "");
    const app = getApplication(appId);
    if (!app) {
      await interaction.reply({ content: "This application no longer exists.", flags: MessageFlags.Ephemeral });
      return true;
    }

    const answers: string[] = [];
    for (let i = 0; i < app.questions.length; i++) {
      answers.push(interaction.fields.getTextInputValue(`q${i}`) || "*(No answer)*");
    }

    const sub = addSubmission({
      appId,
      guildId: app.guildId,
      userId: interaction.user.id,
      username: interaction.user.tag,
      answers,
    });

    // Send submission embed to review channel
    const reviewChannel = interaction.guild?.channels.cache.get(app.reviewChannelId) as TextChannel | undefined;
    if (reviewChannel) {
      const fields = app.questions.map((q, i) => ({
        name: `Q${i + 1}: ${q}`,
        value: answers[i],
        inline: false,
      }));

      const reviewEmbed = new EmbedBuilder()
        .setTitle(`📋 New Application — ${app.name}`)
        .setDescription(`Submitted by <@${interaction.user.id}> (${interaction.user.tag})`)
        .setColor(0x5865f2)
        .addFields(...fields)
        .setFooter({ text: `Submission ID: ${sub.id}` })
        .setTimestamp();

      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId(`app_accept_${sub.id}`)
          .setLabel("✅ Accept")
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`app_deny_${sub.id}`)
          .setLabel("❌ Deny")
          .setStyle(ButtonStyle.Danger)
      );

      await reviewChannel.send({ embeds: [reviewEmbed], components: [row] });
    }

    await interaction.reply({
      content: `✅ Your application for **${app.name}** has been submitted! You'll receive a DM when it's reviewed.`,
      flags: MessageFlags.Ephemeral,
    });
    return true;
  }

  // ── Accept / Deny buttons ──────────────────────────────────────────────────
  if (interaction.isButton() && (interaction.customId.startsWith("app_accept_") || interaction.customId.startsWith("app_deny_"))) {
    const isAccept = interaction.customId.startsWith("app_accept_");
    const subId = interaction.customId.replace(isAccept ? "app_accept_" : "app_deny_", "");
    const sub = getSubmission(subId);

    if (!sub) {
      await interaction.reply({ content: "Submission not found — it may have already been reviewed.", flags: MessageFlags.Ephemeral });
      return true;
    }
    if (sub.status !== "pending") {
      await interaction.reply({ content: `This application was already **${sub.status}**.`, flags: MessageFlags.Ephemeral });
      return true;
    }

    updateSubmissionStatus(subId, isAccept ? "accepted" : "denied");
    const app = getApplication(sub.appId);

    // Update the review message
    const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
      .setColor(isAccept ? 0x2ecc71 : 0xe74c3c)
      .setTitle(`${isAccept ? "✅ Accepted" : "❌ Denied"} — ${app?.name ?? "Application"}`)
      .setFooter({ text: `Reviewed by ${interaction.user.tag} | Submission ID: ${subId}` });

    await interaction.update({ embeds: [updatedEmbed], components: [] });

    // DM the applicant
    try {
      const applicant = await interaction.client.users.fetch(sub.userId);
      const dmEmbed = new EmbedBuilder()
        .setTitle(`Application Update — ${app?.name ?? "Application"}`)
        .setDescription(
          isAccept
            ? `🎉 Congratulations! Your application has been **accepted**!`
            : `Your application has been **denied**. Feel free to apply again in the future.`
        )
        .setColor(isAccept ? 0x2ecc71 : 0xe74c3c)
        .setTimestamp();
      await applicant.send({ embeds: [dmEmbed] });
    } catch {
      // User has DMs disabled — that's okay
    }
    return true;
  }

  return false;
}
