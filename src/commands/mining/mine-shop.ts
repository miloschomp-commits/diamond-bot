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
import { getBalance, removeBalance, canAfford } from "../../data/economy";
import {
  getMineData,
  upgradeMineData,
  PICKAXE_UPGRADES,
  AUTO_MINER_UPGRADES,
  FORTUNE_UPGRADES,
  UserMineData,
} from "../../data/mineData";

function buildShopEmbed(data: UserMineData, balance: number): EmbedBuilder {
  const pickaxe = PICKAXE_UPGRADES[data.pickaxeTier];
  const nextPickaxe = PICKAXE_UPGRADES[data.pickaxeTier + 1];
  const autoMiner = AUTO_MINER_UPGRADES[data.autoMinerTier];
  const nextAutoMiner = AUTO_MINER_UPGRADES[data.autoMinerTier + 1];
  const fortune = FORTUNE_UPGRADES[data.fortuneTier];
  const nextFortune = FORTUNE_UPGRADES[data.fortuneTier + 1];

  const pickaxeLine = nextPickaxe
    ? `**Current:** ${pickaxe.emoji} ${pickaxe.name} (${pickaxe.perClick} 💎/click)\n**Next:** ${nextPickaxe.emoji} ${nextPickaxe.name} (${nextPickaxe.perClick} 💎/click) — **${nextPickaxe.upgradeCost.toLocaleString()} 💎**`
    : `**Current:** ${pickaxe.emoji} ${pickaxe.name} (${pickaxe.perClick} 💎/click)\n**✅ MAXED OUT**`;

  const autoLine = nextAutoMiner
    ? `**Current:** ${autoMiner.emoji} ${autoMiner.name} (+${autoMiner.autoClicks} auto-clicks)\n**Next:** ${nextAutoMiner.emoji} ${nextAutoMiner.name} (+${nextAutoMiner.autoClicks} auto-clicks) — **${nextAutoMiner.upgradeCost.toLocaleString()} 💎**`
    : `**Current:** ${autoMiner.emoji} ${autoMiner.name} (+${autoMiner.autoClicks} auto-clicks)\n**✅ MAXED OUT**`;

  const fortuneLine = nextFortune
    ? `**Current:** ${fortune.emoji} ${fortune.name} (${Math.round(fortune.doubleChance * 100)}% double chance)\n**Next:** ${nextFortune.emoji} ${nextFortune.name} (${Math.round(nextFortune.doubleChance * 100)}% double chance) — **${nextFortune.upgradeCost.toLocaleString()} 💎**`
    : `**Current:** ${fortune.emoji} ${fortune.name} (${Math.round(fortune.doubleChance * 100)}% double chance)\n**✅ MAXED OUT**`;

  return new EmbedBuilder()
    .setTitle("⛏️ Mine Shop — Upgrades")
    .setDescription(`Your balance: **${balance.toLocaleString()} 💎**\n\nClick a button below to purchase the next upgrade tier.`)
    .setColor(0xf1c40f)
    .addFields(
      { name: "🔨 Pickaxe — Diamonds Per Click", value: pickaxeLine, inline: false },
      { name: "🤖 Auto-Miner — Bonus Clicks Per Session", value: autoLine, inline: false },
      { name: "🍀 Fortune — Chance to Double a Click", value: fortuneLine, inline: false }
    )
    .setFooter({ text: "Upgrades persist across all /mine sessions" });
}

function buildShopButtons(data: UserMineData, balance: number): ActionRowBuilder<ButtonBuilder> {
  const nextPickaxe = PICKAXE_UPGRADES[data.pickaxeTier + 1];
  const nextAutoMiner = AUTO_MINER_UPGRADES[data.autoMinerTier + 1];
  const nextFortune = FORTUNE_UPGRADES[data.fortuneTier + 1];

  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("mineshop_pickaxe")
      .setLabel(nextPickaxe ? `🔨 Upgrade Pickaxe (${nextPickaxe.upgradeCost.toLocaleString()} 💎)` : "🔨 Pickaxe MAXED")
      .setStyle(ButtonStyle.Primary)
      .setDisabled(!nextPickaxe || balance < nextPickaxe.upgradeCost),

    new ButtonBuilder()
      .setCustomId("mineshop_autominer")
      .setLabel(nextAutoMiner ? `🤖 Upgrade Auto-Miner (${nextAutoMiner.upgradeCost.toLocaleString()} 💎)` : "🤖 Auto-Miner MAXED")
      .setStyle(ButtonStyle.Success)
      .setDisabled(!nextAutoMiner || balance < nextAutoMiner.upgradeCost),

    new ButtonBuilder()
      .setCustomId("mineshop_fortune")
      .setLabel(nextFortune ? `🍀 Upgrade Fortune (${nextFortune.upgradeCost.toLocaleString()} 💎)` : "🍀 Fortune MAXED")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(!nextFortune || balance < nextFortune.upgradeCost),
  );
}

export const mineShop = {
  data: new SlashCommandBuilder()
    .setName("mine-shop")
    .setDescription("Buy upgrades for your mining sessions — better pickaxes, auto-miners, and fortune!"),

  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id;
    let data = getMineData(userId);
    let balance = getBalance(userId);

    await interaction.reply({
      embeds: [buildShopEmbed(data, balance)],
      components: [buildShopButtons(data, balance)],
    });
    const message = await interaction.fetchReply();

    const collector = message.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 2 * 60_000, // 2 minutes to browse
      filter: (i) => i.user.id === userId,
    });

    collector.on("collect", async (i) => {
      const upgradeKey = i.customId as "mineshop_pickaxe" | "mineshop_autominer" | "mineshop_fortune";

      let cost = 0;
      let field: "pickaxeTier" | "autoMinerTier" | "fortuneTier";
      let nextTier;

      if (upgradeKey === "mineshop_pickaxe") {
        nextTier = PICKAXE_UPGRADES[data.pickaxeTier + 1];
        field = "pickaxeTier";
      } else if (upgradeKey === "mineshop_autominer") {
        nextTier = AUTO_MINER_UPGRADES[data.autoMinerTier + 1];
        field = "autoMinerTier";
      } else {
        nextTier = FORTUNE_UPGRADES[data.fortuneTier + 1];
        field = "fortuneTier";
      }

      if (!nextTier) {
        await i.reply({ content: "That upgrade is already maxed out!", flags: MessageFlags.Ephemeral });
        return;
      }

      cost = nextTier.upgradeCost;

      if (!canAfford(userId, cost)) {
        await i.reply({
          content: `❌ You need **${cost.toLocaleString()} 💎** but only have **${getBalance(userId).toLocaleString()} 💎**.`,
          flags: MessageFlags.Ephemeral,
        });
        return;
      }

      removeBalance(userId, cost);
      data = upgradeMineData(userId, field);
      balance = getBalance(userId);

      await i.update({
        embeds: [buildShopEmbed(data, balance)],
        components: [buildShopButtons(data, balance)],
      });
    });

    collector.on("end", async () => {
      try {
        await interaction.editReply({ components: [] });
      } catch { /* message deleted */ }
    });
  },
};
