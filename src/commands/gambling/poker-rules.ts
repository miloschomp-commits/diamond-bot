import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";

export const pokerRules = {
  data: new SlashCommandBuilder()
    .setName("poker-rules")
    .setDescription("Learn the poker hand rankings from worst to best"),

  async execute(interaction: ChatInputCommandInteraction) {
    const handsEmbed = new EmbedBuilder()
      .setTitle("🃏 Poker Hand Rankings")
      .setDescription("Hands listed from **worst → best**. The rarer your hand, the better your odds of winning big!")
      .setColor(0x9b59b6)
      .addFields(
        {
          name: "🔵 High Card",
          value: "No matching cards at all. Your highest card is your hand.\n> *Very common — tough luck!*",
          inline: false,
        },
        {
          name: "🟢 One Pair",
          value: "Two cards of the same rank. *(e.g. **7**♠️  **7**♦️)*\n> *Common*",
          inline: false,
        },
        {
          name: "🟢 Two Pair",
          value: "Two different pairs in the same hand. *(e.g. **4**♣️  **4**♥️  **J**♠️  **J**♦️)*\n> *Common*",
          inline: false,
        },
        {
          name: "🟡 Three of a Kind",
          value: "Three cards of the same rank. *(e.g. **Q**♠️  **Q**♦️  **Q**♣️)*\n> *Uncommon — decent hand!*",
          inline: false,
        },
        {
          name: "🟡 Straight",
          value: "Five cards in a row, any suit. *(e.g. **5**♣️  **6**♥️  **7**♠️  **8**♦️  **9**♣️)*\n> *Uncommon*",
          inline: false,
        },
        {
          name: "🟠 Flush",
          value: "Five cards all the same suit, any order. *(e.g. **2**♥️  **6**♥️  **9**♥️  **J**♥️  **K**♥️)*\n> *Rare*",
          inline: false,
        },
        {
          name: "🟠 Full House",
          value: "Three of a kind plus a pair. *(e.g. **K**♠️  **K**♦️  **K**♣️  **9**♥️  **9**♦️)*\n> *Rare — great hand!*",
          inline: false,
        },
        {
          name: "🔴 Four of a Kind",
          value: "Four cards of the same rank. *(e.g. **A**♠️  **A**♦️  **A**♣️  **A**♥️)*\n> *Very Rare — almost unbeatable*",
          inline: false,
        },
        {
          name: "🔴 Straight Flush",
          value: "Five cards in a row, all the same suit. *(e.g. **7**♠️  **8**♠️  **9**♠️  **10**♠️  **J**♠️)*\n> *Extremely Rare*",
          inline: false,
        },
        {
          name: "💎 Royal Flush",
          value: "10, J, Q, K, A — all the same suit. *(e.g. **10**♥️  **J**♥️  **Q**♥️  **K**♥️  **A**♥️)*\n> *Legendary — almost impossible to get!* 🎉 **Earns a 10x payout if you win!**",
          inline: false,
        },
      )
      .setFooter({ text: "Use /poker to play! You can draw extra cards during your session." });

    await interaction.reply({ embeds: [handsEmbed] });
  },
};
