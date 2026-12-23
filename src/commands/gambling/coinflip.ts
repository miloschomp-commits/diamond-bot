import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { getBalance, addBalance, removeBalance, canAfford } from "../../data/economy";

const cooldowns = new Map<string, number>();
const COOLDOWN_MS = 60 * 1000;

export const coinflip = {
  data: new SlashCommandBuilder()
    .setName("coinflip")
    .setDescription("Flip a coin! (1 minute cooldown)")
    .addStringOption((opt) =>
      opt
        .setName("call")
        .setDescription("Call it — heads or tails?")
        .setRequired(true)
        .addChoices({ name: "Heads", value: "heads" }, { name: "Tails", value: "tails" })
    )
    .addIntegerOption((opt) =>
      opt.setName("bet").setDescription("How many Diamonds to bet").setRequired(true).setMinValue(1)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id;
    const now = Date.now();
    const lastUsed = cooldowns.get(userId) || 0;
    const remaining = COOLDOWN_MS - (now - lastUsed);

    if (remaining > 0) {
      const secs = Math.ceil(remaining / 1000);
      await interaction.reply({
        content: `You're on cooldown! Try again in **${secs} second(s)**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const call = interaction.options.getString("call", true);
    const bet = interaction.options.getInteger("bet", true);

    if (!canAfford(userId, bet)) {
      const bal = getBalance(userId);
      await interaction.reply({
        content: `You don't have enough Diamonds! Your balance is **${bal.toLocaleString()}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    cooldowns.set(userId, now);

    const result = Math.random() < 0.5 ? "heads" : "tails";
    const won = call === result;
    const resultEmoji = result === "heads" ? "🪙" : "🌑";

    let newBalance: number;
    if (won) {
      newBalance = addBalance(userId, bet);
    } else {
      newBalance = removeBalance(userId, bet);
    }

    const embed = new EmbedBuilder()
      .setTitle(`${resultEmoji} Coin Flip — ${result.charAt(0).toUpperCase() + result.slice(1)}!`)
      .setDescription(
        won
          ? `You called **${call}** and won! **+${bet.toLocaleString()} Diamonds**`
          : `You called **${call}** but it landed **${result}**. **-${bet.toLocaleString()} Diamonds**`
      )
      .setColor(won ? 0x2ecc71 : 0xe74c3c)
      .addFields({ name: "New Balance", value: `${newBalance.toLocaleString()} Diamonds` })
      .setFooter({ text: "1 minute cooldown between flips" });

    await interaction.reply({ embeds: [embed] });
  },
};
