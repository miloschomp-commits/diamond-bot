import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { addBalance, removeBalance, getBalance } from "../../data/economy";

const cooldowns = new Map<string, number>();
const COOLDOWN_MS = 60 * 1000;

const GOOD_JOBS = [
  { title: "Chef",              min: 100, max: 500 },
  { title: "Delivery Driver",   min: 50,  max: 400 },
  { title: "Freelance Designer",min: 100, max: 500 },
  { title: "Street Musician",   min: 30,  max: 350 },
  { title: "Dog Walker",        min: 40,  max: 300 },
  { title: "Barista",           min: 50,  max: 350 },
  { title: "Uber Driver",       min: 60,  max: 400 },
  { title: "Tutor",             min: 100, max: 500 },
  { title: "Landscaper",        min: 50,  max: 400 },
  { title: "Security Guard",    min: 80,  max: 450 },
];

const BAD_EVENTS = [
  "You spilled coffee on a client's laptop.",
  "Your delivery got lost.",
  "You accidentally broke a window.",
  "You forgot to show up for your shift.",
  "Your car got towed mid-delivery.",
];

export const job = {
  data: new SlashCommandBuilder()
    .setName("job")
    .setDescription("Work a random job for Diamonds (1 min cooldown, results vary!)"),

  async execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.user.id;
    const now = Date.now();
    const last = cooldowns.get(userId) || 0;
    const remaining = COOLDOWN_MS - (now - last);

    if (remaining > 0) {
      const secs = Math.ceil(remaining / 1000);
      await interaction.reply({
        content: `You're still resting from your last job! Try again in **${secs} second(s)**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    cooldowns.set(userId, now);

    // ~15% chance of a bad event (-1 to -100)
    const isBad = Math.random() < 0.15;

    let amount: number;
    let title: string;
    let description: string;
    let color: number;

    if (isBad) {
      amount = -(Math.floor(Math.random() * 100) + 1);
      const event = BAD_EVENTS[Math.floor(Math.random() * BAD_EVENTS.length)];
      title = "💸 Rough Day at Work";
      description = `${event}\n\nYou lost **${Math.abs(amount).toLocaleString()} Diamonds**.`;
      color = 0xe74c3c;
      removeBalance(userId, Math.abs(amount));
    } else {
      const jobEntry = GOOD_JOBS[Math.floor(Math.random() * GOOD_JOBS.length)];
      amount = Math.floor(Math.random() * (jobEntry.max - jobEntry.min + 1)) + jobEntry.min;
      title = `💼 ${jobEntry.title}`;
      description = `You worked as a **${jobEntry.title}** and earned **${amount.toLocaleString()} Diamonds**!`;
      color = 0x2ecc71;
      addBalance(userId, amount);
    }

    const newBalance = getBalance(userId);

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(description)
      .setColor(color)
      .addFields({ name: "New Balance", value: `${newBalance.toLocaleString()} Diamonds`, inline: true })
      .setFooter({ text: "Come back in 1 minute for your next shift!" });

    await interaction.reply({ embeds: [embed] });
  },
};
