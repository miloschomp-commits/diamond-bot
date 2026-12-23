import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
} from "discord.js";

const triviaQuestions = [
  {
    question: "What planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: 1,
  },
  {
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Pacific", "Arctic"],
    answer: 2,
  },
  {
    question: "How many legs does a spider have?",
    options: ["6", "8", "10", "12"],
    answer: 1,
  },
  {
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    answer: 2,
  },
  {
    question: "Which country hosted the 2016 Summer Olympics?",
    options: ["China", "UK", "Brazil", "Japan"],
    answer: 2,
  },
  {
    question: "What is the smallest prime number?",
    options: ["0", "1", "2", "3"],
    answer: 2,
  },
  {
    question: "What gas do plants absorb from the atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
    answer: 2,
  },
  {
    question: "Who painted the Mona Lisa?",
    options: ["Van Gogh", "Da Vinci", "Picasso", "Monet"],
    answer: 1,
  },
  {
    question: "What is the hardest natural substance on Earth?",
    options: ["Gold", "Iron", "Diamond", "Platinum"],
    answer: 2,
  },
  {
    question: "How many continents are there?",
    options: ["5", "6", "7", "8"],
    answer: 2,
  },
  {
    question: "What is the capital of Japan?",
    options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
    answer: 2,
  },
  {
    question: "Which element has the atomic number 1?",
    options: ["Helium", "Hydrogen", "Lithium", "Carbon"],
    answer: 1,
  },
];

export const trivia = {
  data: new SlashCommandBuilder()
    .setName("trivia")
    .setDescription("Answer a trivia question!"),

  async execute(interaction: ChatInputCommandInteraction) {
    const q =
      triviaQuestions[Math.floor(Math.random() * triviaQuestions.length)];

    const embed = new EmbedBuilder()
      .setTitle("Trivia Time!")
      .setDescription(q.question)
      .setColor(0x9b59b6)
      .addFields(
        q.options.map((opt, i) => ({
          name: `Option ${i + 1}`,
          value: opt,
          inline: true,
        }))
      )
      .setFooter({ text: "You have 15 seconds to answer!" });

    const buttons = q.options.map((opt, i) =>
      new ButtonBuilder()
        .setCustomId(`trivia_${i}`)
        .setLabel(opt)
        .setStyle(ButtonStyle.Primary)
    );

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

    await interaction.reply({
      embeds: [embed],
      components: [row],
    });
    const response = await interaction.fetchReply();

    try {
      const btnInteraction = await response.awaitMessageComponent({
        componentType: ComponentType.Button,
        filter: (i) => i.user.id === interaction.user.id,
        time: 15000,
      });

      const selected = parseInt(btnInteraction.customId.split("_")[1]);
      const correct = selected === q.answer;

      const resultEmbed = new EmbedBuilder()
        .setTitle(correct ? "Correct!" : "Wrong!")
        .setDescription(
          correct
            ? `Great job! The answer was **${q.options[q.answer]}**.`
            : `The correct answer was **${q.options[q.answer]}**.`
        )
        .setColor(correct ? 0x2ecc71 : 0xe74c3c);

      await btnInteraction.update({ embeds: [resultEmbed], components: [] });
    } catch {
      const timeoutEmbed = new EmbedBuilder()
        .setTitle("Time's Up!")
        .setDescription(
          `The correct answer was **${q.options[q.answer]}**.`
        )
        .setColor(0x95a5a6);

      await interaction.editReply({ embeds: [timeoutEmbed], components: [] });
    }
  },
};
