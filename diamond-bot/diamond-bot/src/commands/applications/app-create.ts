import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  TextChannel,
} from "discord.js";
import { createApplication, getApplications } from "../../data/applications";

export const appCreate = {
  data: new SlashCommandBuilder()
    .setName("app-create")
    .setDescription("Create a new member application (admin only)")
    .addStringOption((opt) =>
      opt.setName("name").setDescription("Application name (e.g. Staff Application)").setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName("description").setDescription("Short description shown to applicants").setRequired(true)
    )
    .addChannelOption((opt) =>
      opt.setName("review-channel").setDescription("Channel where submissions will be sent for review").addChannelTypes(ChannelType.GuildText).setRequired(true)
    )
    .addStringOption((opt) => opt.setName("question1").setDescription("Question 1").setRequired(true))
    .addStringOption((opt) => opt.setName("question2").setDescription("Question 2").setRequired(false))
    .addStringOption((opt) => opt.setName("question3").setDescription("Question 3").setRequired(false))
    .addStringOption((opt) => opt.setName("question4").setDescription("Question 4").setRequired(false))
    .addStringOption((opt) => opt.setName("question5").setDescription("Question 5").setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    const { guild } = interaction;
    if (!guild) return;

    const name = interaction.options.getString("name", true);
    const description = interaction.options.getString("description", true);
    const reviewChannel = interaction.options.getChannel("review-channel", true) as TextChannel;

    const questions: string[] = [];
    for (let i = 1; i <= 5; i++) {
      const q = interaction.options.getString(`question${i}`);
      if (q) questions.push(q);
    }

    const app = createApplication({
      guildId: guild.id,
      name,
      description,
      questions,
      reviewChannelId: reviewChannel.id,
    });

    // Post the application embed with an "Apply" button in the current channel
    const embed = new EmbedBuilder()
      .setTitle(`📋 ${name}`)
      .setDescription(description)
      .setColor(0x5865f2)
      .addFields(
        { name: "Questions", value: questions.map((q, i) => `**${i + 1}.** ${q}`).join("\n") },
        { name: "How to apply", value: "Click the button below to fill out your application!" }
      )
      .setFooter({ text: `Application ID: ${app.id}` });

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId(`apply_${app.id}`)
        .setLabel("📝 Apply Now")
        .setStyle(ButtonStyle.Primary)
    );

    await interaction.reply({ embeds: [embed], components: [row] });
  },
};
