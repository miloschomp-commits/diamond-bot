import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { getBalance, addBalance, removeBalance, canAfford } from "../../data/economy";

const SYMBOLS = [
  { emoji: "🍒", label: "Cherry",  weight: 5, payout: 2 },
  { emoji: "🍋", label: "Lemon",   weight: 4, payout: 2 },
  { emoji: "🍊", label: "Orange",  weight: 4, payout: 2 },
  { emoji: "🍇", label: "Grapes",  weight: 3, payout: 3 },
  { emoji: "⭐", label: "Star",    weight: 2, payout: 5 },
  { emoji: "7️⃣",  label: "Seven",   weight: 1, payout: 7 },
  { emoji: "💎", label: "Diamond", weight: 1, payout: 10 },
];

const TOTAL_WEIGHT = SYMBOLS.reduce((sum, s) => sum + s.weight, 0);

function spin(): typeof SYMBOLS[number] {
  let roll = Math.floor(Math.random() * TOTAL_WEIGHT);
  for (const sym of SYMBOLS) {
    roll -= sym.weight;
    if (roll < 0) return sym;
  }
  return SYMBOLS[0];
}

export const slots = {
  data: new SlashCommandBuilder()
    .setName("slots")
    .setDescription("Spin the slot machine!")
    .addIntegerOption((opt) =>
      opt.setName("bet").setDescription("How many Diamonds to bet").setRequired(true).setMinValue(1)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const bet = interaction.options.getInteger("bet", true);

    if (!canAfford(interaction.user.id, bet)) {
      const bal = getBalance(interaction.user.id);
      await interaction.reply({
        content: `You don't have enough Diamonds! Your balance is **${bal.toLocaleString()}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const reels = [spin(), spin(), spin()];
    const display = `🎰  [ ${reels.map((r) => r.emoji).join("  |  ")} ]  🎰`;

    const allMatch = reels[0].emoji === reels[1].emoji && reels[1].emoji === reels[2].emoji;
    const twoMatch =
      !allMatch &&
      (reels[0].emoji === reels[1].emoji ||
        reels[1].emoji === reels[2].emoji ||
        reels[0].emoji === reels[2].emoji);

    let newBalance: number;
    let resultText: string;
    let color: number;

    if (allMatch) {
      const payout = reels[0].payout;
      const winAmount = bet * payout;
      newBalance = addBalance(interaction.user.id, winAmount - bet);
      resultText = `**JACKPOT! ${reels[0].label}!** You won **${winAmount.toLocaleString()} Diamonds** (${payout}x)!`;
      color = 0xf1c40f;
    } else if (twoMatch) {
      newBalance = getBalance(interaction.user.id);
      resultText = `Two of a kind — your bet is returned!`;
      color = 0xf39c12;
    } else {
      newBalance = removeBalance(interaction.user.id, bet);
      resultText = `No match — you lost **${bet.toLocaleString()} Diamonds**.`;
      color = 0xe74c3c;
    }

    const embed = new EmbedBuilder()
      .setTitle("Slot Machine")
      .setDescription(`${display}\n\n${resultText}`)
      .setColor(color)
      .addFields({
        name: "New Balance",
        value: `${newBalance.toLocaleString()} Diamonds`,
        inline: false,
      })
      .setFooter({
        text: "2 of a kind = bet returned | 3 of a kind = 2x–10x | 💎💎💎 = 10x",
      });

    await interaction.reply({ embeds: [embed] });
  },
};
