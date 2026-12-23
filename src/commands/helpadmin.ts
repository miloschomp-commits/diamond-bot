import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  MessageFlags,
} from "discord.js";

export const helpadmin = {
  data: new SlashCommandBuilder()
    .setName("helpadmin")
    .setDescription("Show all bot commands (admin only)")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction: ChatInputCommandInteraction) {
    const embed = new EmbedBuilder()
      .setTitle("🔧 All Bot Commands (Admin)")
      .setColor(0xe74c3c)
      .addFields(
        {
          name: "📢 Announcements",
          value: "`/announce` — Send an announcement to a channel",
        },
        {
          name: "🔨 Moderation",
          value: [
            "`/kick` — Kick a member from the server",
            "`/ban` — Ban a member from the server",
            "`/mute` — Timeout a member",
            "`/warn` — Warn a member",
            "`/clear` — Delete messages from a channel",
          ].join("\n"),
        },
        {
          name: "💰 Economy",
          value: [
            "`/balance` — Check your (or another user's) Diamond balance",
            "`/daily` — Claim your 1,000 daily Diamonds",
            "`/job` — Work a random job (1 min cooldown, -100 to +500)",
            "`/gift` — Gift Diamonds to another player",
            "`/leaderboard` — Top 10 richest players",
          ].join("\n"),
        },
        {
          name: "⛏️ Mining",
          value: [
            "`/mine` — Click to mine Diamonds (1 min cooldown)",
            "`/mine-shop` — Buy Pickaxe, Auto-Miner, and Fortune upgrades",
          ].join("\n"),
        },
        {
          name: "🎰 Gambling",
          value: [
            "`/roulette` — Bet on Red/Black (2x) or a number (14x)",
            "`/poker` — 5-card poker vs the dealer",
            "`/poker-rules` — View poker hand rankings",
            "`/slots` — Spin the slot machine (2x–10x)",
            "`/coinflip` — Call heads or tails (1 min cooldown)",
            "`/scratchoff` — Scratch-off card for 500 Diamonds (~30% win)",
          ].join("\n"),
        },
        {
          name: "🎮 Games",
          value: [
            "`/trivia` — Answer a single trivia question",
            "`/triviarace` — Multiplayer trivia race (20s lobby, 6 questions)",
            "`/8ball` — Ask the magic 8-ball a question",
          ].join("\n"),
        },
        {
          name: "🕳️ Pit",
          value: "`/dieinapit` — Forfeit all Diamonds for 24 hours, then reset to 15,000",
        },
        {
          name: "🎉 Giveaways",
          value: "`/giveaway` — Start a timed giveaway with a winner picker",
        },
        {
          name: "🔒 Security",
          value: [
            "`/lockdown lock` — Lock all channels",
            "`/lockdown unlock` — Unlock all channels",
            "`/security-setup raid-mode` — Alert only / alert + lock / off when many join at once",
            "`/security-setup alert-channel` — Set where raid alerts go",
            "`/security-setup verify` — Set up new member verification gate",
            "`/security-setup log-channel` — Set security log channel",
            "`/security-setup show` — Show current security settings",
          ].join("\n"),
        },
        {
          name: "📋 Applications",
          value: [
            "`/app-create` — Create a new application with custom questions",
            "`/app-list` — View all active applications",
            "`/app-delete` — Delete an application",
            "`/app-post` — Post an application form to a channel",
            "`/viewaccepted` — View all accepted applicants",
            "`/send-verify` — Post the rules & verification message",
          ].join("\n"),
        }
      )
      .setFooter({ text: "Admin only — not visible to regular members" });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
