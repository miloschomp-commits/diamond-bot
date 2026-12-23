import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { getBalance, addBalance, removeBalance, canAfford } from "../../data/economy";

const COST = 500;
const WIN_CHANCE = 0.30;

const PRIZES = [
  { emoji: "💎", label: "Diamond", payout: 5000, weight: 1 },
  { emoji: "⭐", label: "Star",    payout: 2500, weight: 2 },
  { emoji: "🍒", label: "Cherry",  payout: 1500, weight: 4 },
  { emoji: "🍋", label: "Lemon",   payout: 1000, weight: 6 },
  { emoji: "🍊", label: "Orange",  payout:  750, weight: 7 },
  { emoji: "🍇", label: "Grapes",  payout:  600, weight: 8 },
] as const;

const TOTAL_WEIGHT = PRIZES.reduce((s, p) => s + p.weight, 0);

// Returns a prize INDEX (number) — comparing numbers is 100% reliable
function randomTileIndex(): number {
  let roll = Math.floor(Math.random() * TOTAL_WEIGHT);
  for (let i = 0; i < PRIZES.length; i++) {
    roll -= PRIZES[i].weight;
    if (roll < 0) return i;
  }
  return PRIZES.length - 1;
}

// Check rows using integer index comparison — no emoji string quirks
function findBestWinRow(indices: number[]): { prizeIndex: number; row: number } | null {
  let best: { prizeIndex: number; row: number; payout: number } | null = null;
  for (let r = 0; r < 3; r++) {
    const a = indices[r * 3];
    const b = indices[r * 3 + 1];
    const c = indices[r * 3 + 2];
    if (a === b && b === c) {
      const payout = PRIZES[a].payout;
      if (!best || payout > best.payout) {
        best = { prizeIndex: a, row: r, payout };
      }
    }
  }
  return best ? { prizeIndex: best.prizeIndex, row: best.row } : null;
}

function buildGrid(indices: number[], winRow: number | null): string {
  return [0, 1, 2]
    .map((r) => {
      const row = indices.slice(r * 3, r * 3 + 3).map((i) => PRIZES[i].emoji).join("  ");
      return r === winRow ? `${row}  ✅` : row;
    })
    .join("\n");
}

export const scratchoff = {
  data: new SlashCommandBuilder()
    .setName("scratchoff")
    .setDescription(`Buy a scratch-off card for ${COST.toLocaleString()} Diamonds!`),

  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id;

    if (!canAfford(userId, COST)) {
      const bal = getBalance(userId);
      await interaction.reply({
        content: `You need **${COST.toLocaleString()} Diamonds** to buy a scratch-off card. You only have **${bal.toLocaleString()}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    // Pre-roll whether this card wins
    const isWin = Math.random() < WIN_CHANCE;

    // Build 9 tile indices
    const indices = Array.from({ length: 9 }, () => randomTileIndex());

    if (isWin) {
      // Force one random row to be a guaranteed match
      const forcedRow = Math.floor(Math.random() * 3);
      const forcedSymbol = randomTileIndex();
      indices[forcedRow * 3]     = forcedSymbol;
      indices[forcedRow * 3 + 1] = forcedSymbol;
      indices[forcedRow * 3 + 2] = forcedSymbol;
    }

    // Always check all rows — random tiles can also accidentally win
    const result = findBestWinRow(indices);

    removeBalance(userId, COST);

    let newBalance: number;
    let resultText: string;
    let color: number;

    if (result !== null) {
      const prize = PRIZES[result.prizeIndex];
      newBalance = addBalance(userId, prize.payout);
      resultText = `${prize.emoji} **${prize.label} row!** You won **${prize.payout.toLocaleString()} Diamonds**!`;
      color = 0xf1c40f;
    } else {
      newBalance = getBalance(userId);
      resultText = `No matching row — better luck next time!`;
      color = 0xe74c3c;
    }

    const grid = buildGrid(indices, result !== null ? result.row : null);

    const embed = new EmbedBuilder()
      .setTitle("🎟️ Scratch-Off Card")
      .setDescription(`**Cost:** ${COST.toLocaleString()} Diamonds\n\n${grid}\n\n${resultText}`)
      .setColor(color)
      .addFields({ name: "New Balance", value: `${newBalance.toLocaleString()} Diamonds`, inline: true })
      .setFooter({ text: "~30% win chance | Match all 3 in a row to win!" });

    await interaction.reply({ embeds: [embed] });
  },
};
