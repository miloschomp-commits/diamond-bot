import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  MessageFlags,
} from "discord.js";
import { deleteApplication, getApplications } from "../../data/applications";

export const appDelete = {
  data: new SlashCommandBuilder()
    .setName("app-delete")
    .setDescription("Delete an application (admin only)")
    .addStringOption((opt) =>
      opt.setName("id").setDescription("The application ID (find it with /app-list)").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    const { guild } = interaction;
    if (!guild) return;

    const id = interaction.options.getString("id", true);
    const apps = getApplications(guild.id);
    const app = apps.find((a) => a.id === id);

    if (!app) {
      await interaction.reply({ content: `No application found with ID \`${id}\`. Use \`/app-list\` to see all IDs.`, flags: MessageFlags.Ephemeral });
      return;
    }

    deleteApplication(id);
    await interaction.reply({ content: `✅ Application **${app.name}** has been deleted.`, flags: MessageFlags.Ephemeral });
  },
};
