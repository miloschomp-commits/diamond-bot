import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  MessageFlags,
} from "discord.js";
import { getBalance, addBalance, removeBalance, canAfford } from "../../data/economy";

const SUITS = ["♠", "♥", "♦", "♣"] as const;
const RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"] as const;
type Suit = typeof SUITS[number];
type Rank = typeof RANKS[number];

interface Card {
  rank: Rank;
  suit: Suit;
  value: number;
}

function makeDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let i = 0; i < RANKS.length; i++) {
      deck.push({ rank: RANKS[i], suit, value: i + 2 });
    }
  }
  return deck;
}

function shuffle(deck: Card[]): Card[] {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

function drawCards(deck: Card[], n: number): Card[] {
  return deck.splice(0, n);
}

const SUIT_EMOJI: Record<string, string> = {
  "♥": "♥️", "♦": "♦️", "♠": "♠️", "♣": "♣️",
};

function formatHand(hand: Card[]): string {
  return hand.map((c) => `**${c.rank}**${SUIT_EMOJI[c.suit]}`).join("  \u200B");
}

interface HandResult {
  rank: number;
  name: string;
  tiebreakers: number[];
}

function evaluateHand(hand: Card[]): HandResult {
  const values = hand.map((c) => c.value).sort((a, b) => a - b);
  const suits = hand.map((c) => c.suit);

  const isFlush = suits.every((s) => s === suits[0]);
  const isStraight =
    values[4] - values[0] === 4 && new Set(values).size === 5;
  const isWheelStraight =
    JSON.stringify(values) === JSON.stringify([2, 3, 4, 5, 14]);

  const counts: Record<number, number> = {};
  for (const v of values) counts[v] = (counts[v] || 0) + 1;
  const freq = Object.values(counts).sort((a, b) => b - a);
  const uniqueValues = Object.keys(counts)
    .map(Number)
    .sort((a, b) => b - a);

  const highCard = values.slice().reverse();

  if (isFlush && (isStraight || isWheelStraight)) {
    const topCard = isWheelStraight ? 5 : values[4];
    if (topCard === 14 && !isWheelStraight) {
      return { rank: 9, name: "Royal Flush", tiebreakers: [14] };
    }
    return { rank: 8, name: "Straight Flush", tiebreakers: [topCard] };
  }

  if (freq[0] === 4) {
    const quad = uniqueValues.find((v) => counts[v] === 4)!;
    const kicker = uniqueValues.find((v) => counts[v] !== 4)!;
    return { rank: 7, name: "Four of a Kind", tiebreakers: [quad, kicker] };
  }

  if (freq[0] === 3 && freq[1] === 2) {
    const triple = uniqueValues.find((v) => counts[v] === 3)!;
    const pair = uniqueValues.find((v) => counts[v] === 2)!;
    return { rank: 6, name: "Full House", tiebreakers: [triple, pair] };
  }

  if (isFlush) {
    return { rank: 5, name: "Flush", tiebreakers: highCard };
  }

  if (isStraight || isWheelStraight) {
    const topCard = isWheelStraight ? 5 : values[4];
    return { rank: 4, name: "Straight", tiebreakers: [topCard] };
  }

  if (freq[0] === 3) {
    const triple = uniqueValues.find((v) => counts[v] === 3)!;
    const kickers = uniqueValues.filter((v) => counts[v] !== 3);
    return { rank: 3, name: "Three of a Kind", tiebreakers: [triple, ...kickers] };
  }

  if (freq[0] === 2 && freq[1] === 2) {
    const pairs = uniqueValues.filter((v) => counts[v] === 2).sort((a, b) => b - a);
    const kicker = uniqueValues.find((v) => counts[v] === 1)!;
    return { rank: 2, name: "Two Pair", tiebreakers: [...pairs, kicker] };
  }

  if (freq[0] === 2) {
    const pair = uniqueValues.find((v) => counts[v] === 2)!;
    const kickers = uniqueValues.filter((v) => counts[v] !== 2);
    return { rank: 1, name: "One Pair", tiebreakers: [pair, ...kickers] };
  }

  return { rank: 0, name: "High Card", tiebreakers: highCard };
}

function compareHands(a: HandResult, b: HandResult): "win" | "lose" | "tie" {
  if (a.rank > b.rank) return "win";
  if (a.rank < b.rank) return "lose";
  for (let i = 0; i < Math.min(a.tiebreakers.length, b.tiebreakers.length); i++) {
    if (a.tiebreakers[i] > b.tiebreakers[i]) return "win";
    if (a.tiebreakers[i] < b.tiebreakers[i]) return "lose";
  }
  return "tie";
}

// Dealer draws 6 cards and plays the best 5 — gives house a slight edge
function bestDealerHand(cards: Card[]): { hand: Card[]; result: HandResult } {
  const combos: Card[][] = [];
  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      for (let k = j + 1; k < cards.length; k++) {
        for (let l = k + 1; l < cards.length; l++) {
          for (let m = l + 1; m < cards.length; m++) {
            combos.push([cards[i], cards[j], cards[k], cards[l], cards[m]]);
          }
        }
      }
    }
  }
  let bestHand = combos[0];
  let bestResult = evaluateHand(combos[0]);
  for (let i = 1; i < combos.length; i++) {
    const result = evaluateHand(combos[i]);
    if (compareHands(result, bestResult) === "win") {
      bestHand = combos[i];
      bestResult = result;
    }
  }
  return { hand: bestHand, result: bestResult };
}

export const poker = {
  data: new SlashCommandBuilder()
    .setName("poker")
    .setDescription("Play 5-card poker against the dealer!")
    .addIntegerOption((option) =>
      option
        .setName("bet")
        .setDescription("How many Diamonds to bet")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const bet = interaction.options.getInteger("bet", true);
    const drawFee = Math.floor(bet * 0.2);
    const startingBalance = getBalance(interaction.user.id);
    const MAX_DRAWS = 5;

    if (!canAfford(interaction.user.id, bet)) {
      await interaction.reply({
        content: `You don't have enough Diamonds! Your balance is **${startingBalance.toLocaleString()}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    // Two shuffled decks so we never run out of cards across 5 draws
    const deck = shuffle([...makeDeck(), ...makeDeck()]);

    let playerHand = drawCards(deck, 5);
    let playerResult = evaluateHand(playerHand);
    let drawCount = 0;
    let totalFees = 0;

    const canDrawMore = () =>
      drawCount < MAX_DRAWS &&
      totalFees + drawFee <= bet &&
      canAfford(interaction.user.id, drawFee);

    const buildEmbed = () => {
      const lines: string[] = [
        formatHand(playerHand),
        `Hand: **${playerResult.name}**`,
        "",
        `Bet: **${bet.toLocaleString()} Diamonds** | Draw fee: **${drawFee.toLocaleString()}** (20% each)`,
      ];

      if (drawCount > 0) {
        const pctSpent = Math.round((totalFees / bet) * 100);
        lines.push(`Draws taken: **${drawCount}/${MAX_DRAWS}** | Fees paid: **-${totalFees.toLocaleString()} Diamonds** (${pctSpent}%)`);
      }

      if (!canDrawMore()) {
        if (drawCount >= MAX_DRAWS) lines.push("*Max draws reached — stand to finish.*");
        else if (totalFees + drawFee > bet) lines.push("*Next draw would exceed 100% in fees — stand to finish.*");
        else lines.push("*Can't afford another draw — stand to finish.*");
      }

      return new EmbedBuilder()
        .setTitle(drawCount === 0 ? "Poker — Your Hand" : `Poker — Draw #${drawCount}`)
        .setDescription(lines.join("\n"))
        .setColor(0x3498db)
        .setFooter({ text: "You have 30 seconds to decide." });
    };

    const buildRow = (drawAllowed: boolean) => {
      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId("poker_stand")
          .setLabel("Stand")
          .setStyle(ButtonStyle.Success)
      );
      if (drawAllowed) {
        row.addComponents(
          new ButtonBuilder()
            .setCustomId("poker_draw")
            .setLabel(`Draw Again (−${drawFee.toLocaleString()})`)
            .setStyle(ButtonStyle.Secondary)
        );
      }
      return row;
    };

    const timeoutEmbed = (msg: string) =>
      new EmbedBuilder().setTitle("Timed Out").setDescription(msg).setColor(0x95a5a6);

    await interaction.reply({
      embeds: [buildEmbed()],
      components: [buildRow(canDrawMore())],
    });
    const response = await interaction.fetchReply();

    // ── Main interaction loop ──────────────────────────────────────────────
    let finalBtn: Awaited<ReturnType<typeof response.awaitMessageComponent>> | null = null;

    while (true) {
      let btn: Awaited<ReturnType<typeof response.awaitMessageComponent>>;
      try {
        btn = await response.awaitMessageComponent({
          componentType: ComponentType.Button,
          filter: (i) => i.user.id === interaction.user.id,
          time: 30000,
        });
      } catch {
        await interaction.editReply({ embeds: [timeoutEmbed("Hand ended due to inactivity.")], components: [] });
        return;
      }

      if (btn.customId === "poker_stand") {
        finalBtn = btn;
        break;
      }

      // ── Draw requested ────────────────────────────────────────────────
      if (!canAfford(interaction.user.id, drawFee)) {
        await btn.update({ embeds: [buildEmbed()], components: [buildRow(false)] });
        try {
          finalBtn = await response.awaitMessageComponent({
            componentType: ComponentType.Button,
            filter: (i) => i.user.id === interaction.user.id,
            time: 30000,
          });
        } catch {
          await interaction.editReply({ embeds: [timeoutEmbed("Hand ended due to inactivity.")], components: [] });
          return;
        }
        break;
      }

      removeBalance(interaction.user.id, drawFee);
      totalFees += drawFee;
      drawCount++;
      playerHand = drawCards(deck, 5);
      playerResult = evaluateHand(playerHand);

      const more = canDrawMore();
      await btn.update({ embeds: [buildEmbed()], components: [buildRow(more)] });

      if (!more) {
        // No more draws available — wait for the forced Stand click
        try {
          finalBtn = await response.awaitMessageComponent({
            componentType: ComponentType.Button,
            filter: (i) => i.user.id === interaction.user.id,
            time: 30000,
          });
        } catch {
          await interaction.editReply({ embeds: [timeoutEmbed("Hand ended due to inactivity.")], components: [] });
          return;
        }
        break;
      }
    }

    // ── Resolve final hand vs dealer ───────────────────────────────────────
    // Dealer draws 6, plays their best 5
    const dealerCards = drawCards(deck, 6);
    const { hand: dealerHand, result: dealerResult } = bestDealerHand(dealerCards);
    const outcome = compareHands(playerResult, dealerResult);
    const currentBalance = getBalance(interaction.user.id);

    let newBalance: number;
    let resultText: string;
    let color: number;

    if (outcome === "win") {
      if (playerResult.rank === 9) {
        // Royal Flush — 10x jackpot!
        newBalance = addBalance(interaction.user.id, bet * 10);
        resultText = `💎 **ROYAL FLUSH JACKPOT!** You won **+${(bet * 10).toLocaleString()} Diamonds** (10x!)`;
        color = 0xf1c40f;
      } else {
        newBalance = addBalance(interaction.user.id, bet);
        resultText = `You won! **+${bet.toLocaleString()} Diamonds**`;
        color = 0x2ecc71;
      }
    } else if (outcome === "lose") {
      newBalance = removeBalance(interaction.user.id, bet);
      resultText = `You lost! **-${bet.toLocaleString()} Diamonds**`;
      color = 0xe74c3c;
    } else {
      newBalance = currentBalance;
      resultText = "It's a tie! Your bet is returned.";
      color = 0xf1c40f;
    }

    const netChange = newBalance - startingBalance;
    const netText = netChange >= 0 ? `+${netChange.toLocaleString()}` : `${netChange.toLocaleString()}`;

    const resultEmbed = new EmbedBuilder()
      .setTitle("Poker — Result")
      .setColor(color)
      .addFields(
        { name: `Your Hand — ${playerResult.name}`, value: formatHand(playerHand), inline: false },
        { name: `Dealer's Hand — ${dealerResult.name}`, value: formatHand(dealerHand), inline: false },
        { name: "Outcome", value: resultText, inline: false },
        {
          name: "Net Change",
          value: `${netText} Diamonds${totalFees > 0 ? ` (includes **-${totalFees.toLocaleString()}** in draw fees over ${drawCount} draw${drawCount !== 1 ? "s" : ""})` : ""}`,
          inline: true,
        },
        { name: "New Balance", value: `${newBalance.toLocaleString()} Diamonds`, inline: true }
      )
      .setTimestamp();

    if (finalBtn) {
      await finalBtn.update({ embeds: [resultEmbed], components: [] });
    } else {
      await interaction.editReply({ embeds: [resultEmbed], components: [] });
    }
  },
};
