import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
} from "discord.js";
import fs from "fs";
import path from "path";
import { AppSubmission, Application } from "../../data/applications";

const DATA_FILE = path.join(process.cwd(), "data", "applications.json");

function loadStore(): { applications: Application[]; submissions: AppSubmission[] } {
  if (!fs.existsSync(DATA_FILE)) return { applications: [], submissions: [] };
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch {
    return { applications: [], submissions: [] };
  }
}

export const viewaccepted = {
  data: new SlashCommandBuilder()
    .setName("viewaccepted")
    .setDescription("View all accepted applicants across all applications")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((opt) =>
      opt
        .setName("app")
        .setDescription("Filter by a specific application ID (optional)")
        .setRequired(false)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });

    const filterAppId = interaction.options.getString("app") ?? null;
    const { applications, submissions } = loadStore();

    let accepted = submissions.filter(
      (s) => s.status === "accepted" && s.guildId === interaction.guildId
    );

    if (filterAppId) {
      accepted = accepted.filter((s) => s.appId === filterAppId);
    }

    if (accepted.length === 0) {
      await interaction.editReply({
        content: filterAppId
          ? `No accepted applicants found for app ID \`${filterAppId}\`.`
          : "No accepted applicants yet.",
      });
      return;
    }

    // Group by application
    const grouped: Record<string, AppSubmission[]> = {};
    for (const sub of accepted) {
      if (!grouped[sub.appId]) grouped[sub.appId] = [];
      grouped[sub.appId].push(sub);
    }

    const embeds: EmbedBuilder[] = [];

    for (const [appId, subs] of Object.entries(grouped)) {
      const app = applications.find((a) => a.id === appId);
      const appName = app?.name ?? appId;

      // Build list — split into chunks of 20 per embed
      const chunks: AppSubmission[][] = [];
      for (let i = 0; i < subs.length; i += 20) {
        chunks.push(subs.slice(i, i + 20));
      }

      for (let ci = 0; ci < chunks.length; ci++) {
        const chunk = chunks[ci];
        const lines = chunk.map((s, idx) => {
          const date = new Date(s.submittedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          const globalIdx = ci * 20 + idx + 1;
          return `**${globalIdx}.** <@${s.userId}> — \`${s.username}\`\n> Submitted ${date} · ID: \`${s.id}\``;
        });

        const embed = new EmbedBuilder()
          .setTitle(
            chunks.length > 1
              ? `✅ Accepted — ${appName} (Part ${ci + 1}/${chunks.length})`
              : `✅ Accepted — ${appName}`
          )
          .setDescription(lines.join("\n\n"))
          .setColor(0x2ecc71)
          .setFooter({ text: `${subs.length} accepted applicant${subs.length !== 1 ? "s" : ""}` })
          .setTimestamp();

        embeds.push(embed);
      }
    }

    // Discord allows up to 10 embeds per message
    const firstBatch = embeds.slice(0, 10);
    await interaction.editReply({ embeds: firstBatch });

    // If more than 10 embeds, send follow-ups
    for (let i = 10; i < embeds.length; i += 10) {
      await interaction.followUp({ embeds: embeds.slice(i, i + 10), ephemeral: true });
    }
  },
};
