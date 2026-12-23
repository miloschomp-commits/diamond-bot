import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { getBalance, addBalance, removeBalance, canAfford } from "../../data/economy";

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const BLACK_NUMBERS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

function getNumberColor(n: number): "red" | "black" | "green" {
  if (n === 0) return "green";
  if (RED_NUMBERS.includes(n)) return "red";
  return "black";
}

const COLOR_EMOJIS: Record<string, string> = {
  red: "🔴",
  black: "⚫",
  green: "🟢",
};

export const roulette = {
  data: new SlashCommandBuilder()
    .setName("roulette")
    .setDescription("Spin the roulette wheel!")
    .addIntegerOption((option) =>
      option
        .setName("bet")
        .setDescription("How many Diamonds to bet")
        .setRequired(true)
        .setMinValue(1)
    )
    .addStringOption((option) =>
      option
        .setName("choice")
        .setDescription("Red/Black = 2x | Green or a number 0-36 = 14x")
        .setRequired(true)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const bet = interaction.options.getInteger("bet", true);
    const choiceRaw = interaction.options.getString("choice", true).toLowerCase().trim();

    const balance = getBalance(interaction.user.id);

    if (!canAfford(interaction.user.id, bet)) {
      await interaction.reply({
        content: `You don't have enough Diamonds! Your balance is **${balance.toLocaleString()}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const validColors = ["red", "black", "green"];
    const isColor = validColors.includes(choiceRaw);
    const isNumber = !isColor && /^\d+$/.test(choiceRaw) && parseInt(choiceRaw) >= 0 && parseInt(choiceRaw) <= 36;

    if (!isColor && !isNumber) {
      await interaction.reply({
        content: "Invalid choice! Bet on a color (`red`, `black`, `green`) or a number between `0` and `36`.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const result = Math.floor(Math.random() * 37);
    const resultColor = getNumberColor(result);

    let won = false;
    let multiplier = 0;

    if (isColor) {
      if (choiceRaw === "green") {
        // Green (0) is rare — 1/37 chance, pays 14x
        won = resultColor === "green";
        multiplier = 14;
      } else {
        // Red or black — ~18/37 chance, pays 2x
        won = choiceRaw === resultColor;
        multiplier = 2;
      }
    } else {
      // Exact number — 1/37 chance, pays 14x
      won = parseInt(choiceRaw) === result;
      multiplier = 14;
    }

    let newBalance: number;
    let winAmount = 0;

    if (won) {
      winAmount = bet * multiplier;
      newBalance = addBalance(interaction.user.id, winAmount - bet);
    } else {
      newBalance = removeBalance(interaction.user.id, bet);
    }

    const embed = new EmbedBuilder()
      .setTitle("Roulette")
      .setColor(won ? 0x2ecc71 : 0xe74c3c)
      .addFields(
        {
          name: "Result",
          value: `${COLOR_EMOJIS[resultColor]} **${result}** (${resultColor})`,
          inline: true,
        },
        {
          name: "Your Bet",
          value: isColor
            ? `${COLOR_EMOJIS[choiceRaw]} ${choiceRaw} — ${multiplier}x payout (${bet.toLocaleString()} Diamonds)`
            : `Number **${choiceRaw}** — 14x payout (${bet.toLocaleString()} Diamonds)`,
          inline: true,
        },
        {
          name: won ? "You Won!" : "You Lost!",
          value: won
            ? `+${winAmount.toLocaleString()} Diamonds (${multiplier}x)`
            : `-${bet.toLocaleString()} Diamonds`,
          inline: false,
        },
        {
          name: "New Balance",
          value: `${newBalance.toLocaleString()} Diamonds`,
          inline: false,
        }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
