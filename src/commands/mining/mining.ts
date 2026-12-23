import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  ComponentType,
  MessageFlags,
} from "discord.js";
import { getBalance, addBalance } from "../../data/economy";
import {
  getMineData,
  recordMineSession,
  PICKAXE_UPGRADES,
  AUTO_MINER_UPGRADES,
  FORTUNE_UPGRADES,
} from "../../data/mineData";

const DURATION_MS = 60_000;
const COOLDOWN_MS = 60_000; // 1 minute
const cooldowns = new Map<string, number>();
const activeSessions = new Set<string>();

function buildBar(elapsed: number, total: number): string {
  const filled = Math.round((elapsed / total) * 20);
  const empty = 20 - filled;
  return `\`[${"█".repeat(filled)}${"░".repeat(empty)}]\``;
}

function buildActiveEmbed(
  clicks: number,
  totalDiamonds: number,
  luckyStrikes: number,
  secondsLeft: number,
  pickaxeName: string,
  perClick: number,
  hasFortune: boolean
): EmbedBuilder {
  const elapsed = DURATION_MS - secondsLeft * 1000;
  const lines = [
    `⏱️ **Time Left:** ${secondsLeft}s`,
    buildBar(elapsed, DURATION_MS),
    ``,
    `⛏️ **Clicks:** ${clicks.toLocaleString()}`,
    `💎 **Diamonds so far:** ${totalDiamonds.toLocaleString()}`,
  ];
  if (hasFortune && luckyStrikes > 0) {
    lines.push(`🍀 **Lucky Strikes:** ${luckyStrikes.toLocaleString()}`);
  }

  return new EmbedBuilder()
    .setTitle("⛏️ Mining Session — Active!")
    .setDescription(lines.join("\n"))
    .setColor(0x00bfff)
    .addFields({ name: "🔨 Pickaxe", value: `${pickaxeName} — ${perClick} 💎/click`, inline: true })
    .setFooter({ text: "Click ⛏️ Mine! as fast as you can! | Upgrades: /mine-shop" });
}

function buildEndEmbed(
  clicks: number,
  manualDiamonds: number,
  autoDiamonds: number,
  luckyStrikes: number,
  autoClicks: number,
  newBalance: number,
  hasAutoMiner: boolean,
  hasFortune: boolean
): EmbedBuilder {
  const grandTotal = manualDiamonds + autoDiamonds;
  const lines = [
    `**Manual Clicks:** ${clicks.toLocaleString()} → +${manualDiamonds.toLocaleString()} 💎`,
  ];
  if (hasAutoMiner) {
    lines.push(`**Auto-Miner Bonus:** +${autoClicks} clicks → +${autoDiamonds.toLocaleString()} 💎`);
  }
  if (hasFortune && luckyStrikes > 0) {
    lines.push(`**Lucky Strikes:** ${luckyStrikes.toLocaleString()} ✨`);
  }
  lines.push(``, `**Total Earned:** +${grandTotal.toLocaleString()} 💎`);

  return new EmbedBuilder()
    .setTitle("✅ Mining Session Complete!")
    .setDescription(lines.join("\n"))
    .setColor(grandTotal > 0 ? 0x2ecc71 : 0x95a5a6)
    .addFields({ name: "New Balance", value: `${newBalance.toLocaleString()} Diamonds 💎` })
    .setFooter({ text: "1 minute cooldown | Upgrade your gear with /mine-shop" });
}

export const mine = {
  data: new SlashCommandBuilder()
    .setName("mine")
    .setDescription("Mine for Diamonds! Click ⛏️ as fast as you can for 60 seconds."),

  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id;
    const now = Date.now();

    const lastUsed = cooldowns.get(userId) ?? 0;
    const remaining = COOLDOWN_MS - (now - lastUsed);
    if (remaining > 0) {
      const secs = Math.ceil(remaining / 1000);
      await interaction.reply({
        content: `⛏️ Your pickaxe needs a break! Try again in **${secs}s**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (activeSessions.has(userId)) {
      await interaction.reply({ content: "You already have an active mining session!", flags: MessageFlags.Ephemeral });
      return;
    }

    activeSessions.add(userId);
    cooldowns.set(userId, now);

    const mineData = getMineData(userId);
    const pickaxe = PICKAXE_UPGRADES[mineData.pickaxeTier];
    const autoMiner = AUTO_MINER_UPGRADES[mineData.autoMinerTier];
    const fortune = FORTUNE_UPGRADES[mineData.fortuneTier];

    const mineButton = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId("mine_click")
        .setLabel("⛏️ Mine!")
        .setStyle(ButtonStyle.Primary)
    );

    await interaction.reply({
      embeds: [buildActiveEmbed(0, 0, 0, 60, pickaxe.name, pickaxe.perClick, fortune.doubleChance > 0)],
      components: [mineButton],
    });
    const message = await interaction.fetchReply();

    let clicks = 0;
    let totalDiamonds = 0;
    let luckyStrikes = 0;
    const endTime = Date.now() + DURATION_MS;
    let lastUpdate = Date.now();

    const collector = message.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: DURATION_MS,
      filter: (i) => i.user.id === userId && i.customId === "mine_click",
    });

    collector.on("collect", async (i) => {
      clicks++;
      let d = pickaxe.perClick;
      if (fortune.doubleChance > 0 && Math.random() < fortune.doubleChance) {
        d *= 2;
        luckyStrikes++;
      }
      totalDiamonds += d;

      const secondsLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      const timeSinceUpdate = Date.now() - lastUpdate;

      if (timeSinceUpdate >= 1500) {
        lastUpdate = Date.now();
        try {
          await i.update({
            embeds: [buildActiveEmbed(clicks, totalDiamonds, luckyStrikes, secondsLeft, pickaxe.name, pickaxe.perClick, fortune.doubleChance > 0)],
            components: [mineButton],
          });
        } catch {
          await i.deferUpdate().catch(() => {});
        }
      } else {
        await i.deferUpdate().catch(() => {});
      }
    });

    collector.on("end", async () => {
      activeSessions.delete(userId);

      const autoDiamonds = autoMiner.autoClicks * pickaxe.perClick;
      const grandTotal = totalDiamonds + autoDiamonds;

      if (grandTotal > 0) addBalance(userId, grandTotal);
      recordMineSession(userId, clicks, grandTotal);
      const newBalance = getBalance(userId);

      try {
        await interaction.editReply({
          embeds: [buildEndEmbed(
            clicks, totalDiamonds, autoDiamonds, luckyStrikes,
            autoMiner.autoClicks, newBalance,
            autoMiner.autoClicks > 0, fortune.doubleChance > 0
          )],
          components: [],
        });
      } catch { /* message deleted */ }
    });
  },
};
