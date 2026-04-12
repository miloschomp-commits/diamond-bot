import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";

export const help = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show all available commands"),

  async execute(interaction: ChatInputCommandInteraction) {
    const embed = new EmbedBuilder()
      .setTitle("📖 Bot Commands")
      .setColor(0x3498db)
      .addFields(
        {
          name: "💰 Economy",
          value: [
            "`/balance` - Check your Diamond balance",
            "`/daily` - Claim your 1,000 daily Diamonds",
            "`/job` - Work a random job (1 min cooldown, -100 to +500)",
            "`/gift` - Gift Diamonds to another player",
            "`/leaderboard` - Top 10 richest players",
          ].join("\n"),
        },
        {
          name: "🎮 Games",
          value: [
            "`/trivia` - Answer a trivia question for free Diamonds",
            "`/8ball` - Ask the magic 8-ball a question",
          ].join("\n"),
        },
        {
          name: "🎰 Gambling",
          value: [
            "`/roulette` - Bet on Red/Black (2x) or a number (14x)",
            "`/poker` - 5-card poker vs the dealer",
            "`/poker-rules` - Learn all hand rankings and payouts",
            "`/slots` - Spin the slot machine (2x–10x)",
            "`/coinflip` - Call heads or tails (1 min cooldown)",
            "`/scratchoff` - Scratch-off card for 500 Diamonds (~30% win)",
          ].join("\n"),
        },
        {
          name: "⛏️ Mining",
          value: [
            "`/mine` - Click ⛏️ as fast as you can for 60 seconds (1 min cooldown)",
            "`/mine-shop` - Buy pickaxe, auto-miner & fortune upgrades to earn more Diamonds",
          ].join("\n"),
        }
      )
      .setFooter({ text: "Admins: use /helpadmin to see all commands" });

    await interaction.reply({ embeds: [embed] });
  },
};
