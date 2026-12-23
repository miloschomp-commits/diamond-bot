import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  ButtonInteraction,
  MessageFlags,
} from "discord.js";

// ── Question pool ─────────────────────────────────────────────────────────────
const ALL_QUESTIONS = [
  // Science & Nature
  { q: "What planet is known as the Red Planet?", opts: ["Venus", "Mars", "Jupiter", "Saturn"], a: 1 },
  { q: "What is the largest ocean on Earth?", opts: ["Atlantic", "Indian", "Pacific", "Arctic"], a: 2 },
  { q: "How many legs does a spider have?", opts: ["6", "8", "10", "12"], a: 1 },
  { q: "What is the chemical symbol for gold?", opts: ["Go", "Gd", "Au", "Ag"], a: 2 },
  { q: "What gas do plants absorb from the atmosphere?", opts: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], a: 2 },
  { q: "What is the hardest natural substance on Earth?", opts: ["Gold", "Iron", "Diamond", "Platinum"], a: 2 },
  { q: "Which element has the atomic number 1?", opts: ["Helium", "Hydrogen", "Lithium", "Carbon"], a: 1 },
  { q: "What is the speed of light (approx)?", opts: ["300,000 km/s", "150,000 km/s", "1,000 km/s", "30,000 km/s"], a: 0 },
  { q: "How many bones are in the adult human body?", opts: ["186", "206", "226", "246"], a: 1 },
  { q: "Which planet has the most moons?", opts: ["Jupiter", "Saturn", "Uranus", "Neptune"], a: 1 },
  { q: "What is the largest planet in our solar system?", opts: ["Saturn", "Uranus", "Neptune", "Jupiter"], a: 3 },
  { q: "What is the chemical symbol for water?", opts: ["WO", "HO2", "H2O", "OW"], a: 2 },
  { q: "How many chromosomes do humans have?", opts: ["23", "44", "46", "48"], a: 2 },
  { q: "What force keeps us on Earth?", opts: ["Magnetism", "Gravity", "Friction", "Inertia"], a: 1 },
  { q: "What is the closest star to Earth?", opts: ["Betelgeuse", "Sirius", "The Sun", "Proxima Centauri"], a: 2 },
  { q: "What organ pumps blood around the body?", opts: ["Liver", "Kidney", "Lung", "Heart"], a: 3 },
  { q: "How many planets are in our solar system?", opts: ["7", "8", "9", "10"], a: 1 },
  { q: "What is the most abundant gas in Earth's atmosphere?", opts: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"], a: 2 },
  { q: "What is the powerhouse of the cell?", opts: ["Nucleus", "Ribosome", "Mitochondria", "Vacuole"], a: 2 },
  { q: "How many teeth does an adult human have?", opts: ["28", "30", "32", "34"], a: 2 },
  // Geography
  { q: "What is the longest river in the world?", opts: ["Amazon", "Yangtze", "Nile", "Mississippi"], a: 2 },
  { q: "What is the capital of Japan?", opts: ["Seoul", "Beijing", "Tokyo", "Bangkok"], a: 2 },
  { q: "What is the capital of Australia?", opts: ["Sydney", "Melbourne", "Brisbane", "Canberra"], a: 3 },
  { q: "What is the tallest mountain in the world?", opts: ["K2", "Kangchenjunga", "Everest", "Lhotse"], a: 2 },
  { q: "What is the largest country by land area?", opts: ["China", "Canada", "USA", "Russia"], a: 3 },
  { q: "How many continents are there?", opts: ["5", "6", "7", "8"], a: 2 },
  { q: "What is the capital of Brazil?", opts: ["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"], a: 2 },
  { q: "What ocean lies between Europe and America?", opts: ["Pacific", "Indian", "Atlantic", "Arctic"], a: 2 },
  { q: "Which country has the most natural lakes?", opts: ["Russia", "USA", "Finland", "Canada"], a: 3 },
  { q: "What is the smallest country in the world?", opts: ["Monaco", "San Marino", "Vatican City", "Liechtenstein"], a: 2 },
  { q: "What is the capital of Canada?", opts: ["Toronto", "Vancouver", "Montreal", "Ottawa"], a: 3 },
  { q: "Which desert is the largest in the world?", opts: ["Sahara", "Arabian", "Gobi", "Antarctic"], a: 3 },
  { q: "What is the capital of France?", opts: ["Lyon", "Marseille", "Paris", "Nice"], a: 2 },
  // History
  { q: "What year did World War II end?", opts: ["1943", "1944", "1945", "1946"], a: 2 },
  { q: "In what year did the Titanic sink?", opts: ["1910", "1912", "1914", "1916"], a: 1 },
  { q: "Which country hosted the 2016 Summer Olympics?", opts: ["China", "UK", "Brazil", "Japan"], a: 2 },
  { q: "Who was the first person to walk on the Moon?", opts: ["Buzz Aldrin", "Yuri Gagarin", "Neil Armstrong", "John Glenn"], a: 2 },
  { q: "In what year did the Berlin Wall fall?", opts: ["1987", "1988", "1989", "1990"], a: 2 },
  { q: "Who was the first President of the United States?", opts: ["John Adams", "Thomas Jefferson", "Benjamin Franklin", "George Washington"], a: 3 },
  { q: "What ancient wonder was located in Alexandria?", opts: ["Colossus", "Hanging Gardens", "Lighthouse", "Sphinx"], a: 2 },
  { q: "In what year did World War I begin?", opts: ["1912", "1913", "1914", "1915"], a: 2 },
  // Maths
  { q: "What is the smallest prime number?", opts: ["0", "1", "2", "3"], a: 2 },
  { q: "What is the square root of 144?", opts: ["10", "11", "12", "13"], a: 2 },
  { q: "How many sides does a hexagon have?", opts: ["5", "6", "7", "8"], a: 1 },
  { q: "How many days are in a leap year?", opts: ["364", "365", "366", "367"], a: 2 },
  { q: "What is 15% of 200?", opts: ["25", "30", "35", "40"], a: 1 },
  { q: "What is 7 × 8?", opts: ["54", "56", "58", "64"], a: 1 },
  { q: "What is the value of Pi (to 2 decimal places)?", opts: ["3.12", "3.14", "3.16", "3.18"], a: 1 },
  { q: "How many degrees in a right angle?", opts: ["45", "60", "90", "180"], a: 2 },
  { q: "What is 12 squared?", opts: ["124", "134", "144", "154"], a: 2 },
  // Language & Literature
  { q: "Who painted the Mona Lisa?", opts: ["Van Gogh", "Da Vinci", "Picasso", "Monet"], a: 1 },
  { q: "Who wrote Romeo and Juliet?", opts: ["Dickens", "Shakespeare", "Austen", "Twain"], a: 1 },
  { q: "What is the most spoken language in the world?", opts: ["English", "Spanish", "Mandarin", "Hindi"], a: 2 },
  { q: "Who wrote Harry Potter?", opts: ["Tolkien", "Rowling", "Lewis", "Pullman"], a: 1 },
  { q: "What language do Brazilians speak?", opts: ["Spanish", "French", "Portuguese", "English"], a: 2 },
  { q: "Who wrote 1984?", opts: ["Huxley", "Orwell", "Kafka", "Camus"], a: 1 },
  // Music
  { q: "How many strings does a standard guitar have?", opts: ["4", "5", "6", "7"], a: 2 },
  { q: "Which band wrote Bohemian Rhapsody?", opts: ["The Beatles", "Led Zeppelin", "Queen", "Pink Floyd"], a: 2 },
  { q: "How many keys does a standard piano have?", opts: ["76", "80", "84", "88"], a: 3 },
  { q: "What is the highest female singing voice?", opts: ["Alto", "Mezzo-soprano", "Soprano", "Contralto"], a: 2 },
  // Pop Culture & Sport
  { q: "How many players are on a standard football (soccer) team?", opts: ["9", "10", "11", "12"], a: 2 },
  { q: "Which animal is known as the King of the Jungle?", opts: ["Tiger", "Leopard", "Lion", "Cheetah"], a: 2 },
  { q: "What colour is the sky on a clear day?", opts: ["Green", "Yellow", "Blue", "Purple"], a: 2 },
  { q: "How many rings are on the Olympic flag?", opts: ["4", "5", "6", "7"], a: 1 },
  { q: "What sport is played at Wimbledon?", opts: ["Cricket", "Football", "Tennis", "Golf"], a: 2 },
  { q: "Which country invented pizza?", opts: ["France", "Spain", "Greece", "Italy"], a: 3 },
  { q: "How many points is a touchdown worth in American football?", opts: ["3", "5", "6", "7"], a: 2 },
  { q: "What is the currency of Japan?", opts: ["Won", "Yuan", "Yen", "Ringgit"], a: 2 },
  { q: "What is H2O more commonly known as?", opts: ["Salt", "Sugar", "Water", "Acid"], a: 2 },
  { q: "How many hours are in a day?", opts: ["12", "18", "24", "36"], a: 2 },
];

const LABEL = ["🅰️ A", "🅱️ B", "🇨 C", "🇩 D"];
const QUESTION_TIME = 12_000;   // 12s per question
const LOBBY_TIME    = 20_000;   // 20s join window
const NUM_QUESTIONS = 6;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestionEmbed(
  qNum: number,
  total: number,
  question: typeof ALL_QUESTIONS[number],
  answered: Set<string>,
  playerCount: number,
  secsLeft: number
): EmbedBuilder {
  return new EmbedBuilder()
    .setTitle(`❓ Question ${qNum}/${total}`)
    .setDescription(`**${question.q}**`)
    .setColor(0x9b59b6)
    .addFields(
      question.opts.map((opt, i) => ({
        name: LABEL[i],
        value: opt,
        inline: true,
      }))
    )
    .setFooter({
      text: `⏱️ ${secsLeft}s remaining  |  ${answered.size}/${playerCount} answered`,
    });
}

function buildAnswerButtons(gameId: string, disabled = false) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    ["A", "B", "C", "D"].map((letter, i) =>
      new ButtonBuilder()
        .setCustomId(`triviarace_${gameId}_${i}`)
        .setLabel(LABEL[i])
        .setStyle(ButtonStyle.Primary)
        .setDisabled(disabled)
    )
  );
}

export const triviarace = {
  data: new SlashCommandBuilder()
    .setName("triviarace")
    .setDescription(
      `Trivia race! 20s to join, then ${NUM_QUESTIONS} questions in ${(NUM_QUESTIONS * QUESTION_TIME) / 1000}s — highest score wins!`
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    // ── LOBBY ─────────────────────────────────────────────────────────────────
    const gameId = Date.now().toString(36);
    const players = new Map<string, string>(); // userId → displayName
    players.set(interaction.user.id, interaction.member
      ? (interaction.member as { displayName?: string }).displayName ?? interaction.user.displayName
      : interaction.user.displayName);

    let cancelled = false;

    const joinBtn = new ButtonBuilder()
      .setCustomId(`triviarace_join_${gameId}`)
      .setLabel("✋ Join Game")
      .setStyle(ButtonStyle.Success);
    const cancelBtn = new ButtonBuilder()
      .setCustomId(`triviarace_cancel_${gameId}`)
      .setLabel("🚫 Cancel")
      .setStyle(ButtonStyle.Danger);
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(joinBtn, cancelBtn);

    function lobbyEmbed(secsLeft: number) {
      return new EmbedBuilder()
        .setTitle("🎮 Trivia Race — Lobby Open!")
        .setDescription(
          `**${interaction.user.displayName}** has started a Trivia Race!\n\n` +
          `Click **Join Game** to enter.\n\n` +
          `**Players joined:** ${players.size}\n` +
          [...players.values()].map((n) => `• ${n}`).join("\n")
        )
        .setColor(0x3498db)
        .setFooter({ text: `⏳ Game starts in ${secsLeft}s — join now!` });
    }

    await interaction.reply({
      embeds: [lobbyEmbed(20)],
      components: [row],
    });
    const lobbyMsg = await interaction.fetchReply();

    // Collect joins + cancel during the lobby window
    const joinCollector = lobbyMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      filter: (i) =>
        i.customId === `triviarace_join_${gameId}` ||
        i.customId === `triviarace_cancel_${gameId}`,
      time: LOBBY_TIME,
    });
    joinCollector.on("collect", async (i: ButtonInteraction) => {
      // Cancel — host only
      if (i.customId === `triviarace_cancel_${gameId}`) {
        if (i.user.id !== interaction.user.id) {
          await i.reply({ content: "Only the host can cancel the game.", flags: MessageFlags.Ephemeral }).catch(() => {});
          return;
        }
        cancelled = true;
        joinCollector.stop("cancelled");
        await i.update({
          embeds: [
            new EmbedBuilder()
              .setTitle("🚫 Game Cancelled")
              .setDescription(`**${interaction.user.displayName}** cancelled the Trivia Race.`)
              .setColor(0xe74c3c),
          ],
          components: [],
        }).catch(() => {});
        return;
      }
      // Join
      if (!players.has(i.user.id)) {
        const name = (i.member as { displayName?: string })?.displayName ?? i.user.displayName;
        players.set(i.user.id, name);
        await i.update({
          embeds: [lobbyEmbed(Math.max(0, Math.ceil(
            (LOBBY_TIME - (Date.now() - lobbyMsg.createdTimestamp)) / 1000
          )))],
          components: [row],
        }).catch(() => {});
      } else {
        await i.reply({ content: "You're already in!", flags: MessageFlags.Ephemeral }).catch(() => {});
      }
    });

    // Countdown updates every 5s, exits early if cancelled
    const lobbyTicks = [15, 10, 5];
    for (const tick of lobbyTicks) {
      await new Promise((r) => setTimeout(r, 5000));
      if (cancelled) return;
      await interaction.editReply({
        embeds: [lobbyEmbed(tick)],
        components: [row],
      }).catch(() => {});
    }

    // Wait remaining lobby time then close
    await new Promise((r) => setTimeout(r, 5000));
    if (cancelled) return;
    joinCollector.stop();

    if (players.size < 2) {
      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setTitle("❌ Not Enough Players")
            .setDescription("Need at least **2 players** to start a race. Nobody joined in time!")
            .setColor(0xe74c3c),
        ],
        components: [],
      });
      return;
    }

    // ── GAME ──────────────────────────────────────────────────────────────────
    const scores = new Map<string, number>();
    for (const uid of players.keys()) scores.set(uid, 0);

    const questions = shuffle(ALL_QUESTIONS).slice(0, NUM_QUESTIONS);

    for (let qIdx = 0; qIdx < questions.length; qIdx++) {
      const q = questions[qIdx];
      const answered = new Map<string, number>(); // userId → chosen index
      let secsLeft = Math.ceil(QUESTION_TIME / 1000);

      await interaction.editReply({
        embeds: [buildQuestionEmbed(qIdx + 1, NUM_QUESTIONS, q, new Set(answered.keys()), players.size, secsLeft)],
        components: [buildAnswerButtons(gameId)],
      });

      // Tick the timer every 3s
      const tickInterval = setInterval(async () => {
        secsLeft = Math.max(0, secsLeft - 3);
        await interaction.editReply({
          embeds: [buildQuestionEmbed(qIdx + 1, NUM_QUESTIONS, q, new Set(answered.keys()), players.size, secsLeft)],
          components: [buildAnswerButtons(gameId)],
        }).catch(() => {});
      }, 3000);

      // Collect answers for this question
      const collector = lobbyMsg.createMessageComponentCollector({
        componentType: ComponentType.Button,
        filter: (i) => i.customId.startsWith(`triviarace_${gameId}_`) && players.has(i.user.id),
        time: QUESTION_TIME,
      });

      await new Promise<void>((resolve) => {
        collector.on("collect", async (i: ButtonInteraction) => {
          if (answered.has(i.user.id)) {
            await i.deferUpdate().catch(() => {});
            return;
          }
          const choice = parseInt(i.customId.split("_").pop()!);
          answered.set(i.user.id, choice);

          // Acknowledge silently — result revealed to everyone after time's up
          await i.deferUpdate().catch(() => {});

          if (choice === q.a) scores.set(i.user.id, (scores.get(i.user.id) ?? 0) + 1);

          // If everyone answered, end question early
          if (answered.size === players.size) collector.stop("all_answered");
        });

        collector.on("end", () => resolve());
      });

      clearInterval(tickInterval);

      // Show correct answer briefly
      const revealEmbed = new EmbedBuilder()
        .setTitle(`✅ Answer: ${q.opts[q.a]}`)
        .setDescription(
          `**${q.q}**\n\n` +
          [...answered.entries()]
            .map(([uid, choice]) => {
              const name = players.get(uid)!;
              return choice === q.a ? `✅ ${name}` : `❌ ${name}`;
            })
            .join("\n") || "_No one answered_"
        )
        .setColor(0x2ecc71)
        .addFields(
          [...scores.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([uid, score]) => ({
              name: players.get(uid)!,
              value: `${score} pt${score !== 1 ? "s" : ""}`,
              inline: true,
            }))
        )
        .setFooter({ text: qIdx < NUM_QUESTIONS - 1 ? "Next question in 3s..." : "Final results incoming..." });

      await interaction.editReply({ embeds: [revealEmbed], components: [] });
      if (qIdx < NUM_QUESTIONS - 1) await new Promise((r) => setTimeout(r, 3000));
    }

    // ── RESULTS ───────────────────────────────────────────────────────────────
    const sorted = [...scores.entries()].sort((a, b) => b[1] - a[1]);
    const [winnerId, winnerScore] = sorted[0];
    const winnerName = players.get(winnerId)!;
    const isTie = sorted.length > 1 && sorted[1][1] === winnerScore;

    const medals = ["🥇", "🥈", "🥉"];
    const podium = sorted
      .map(([uid, score], i) => `${medals[i] ?? "  "} **${players.get(uid)}** — ${score} pt${score !== 1 ? "s" : ""}`)
      .join("\n");

    const resultsEmbed = new EmbedBuilder()
      .setTitle(isTie ? "🏆 It's a Tie!" : `🏆 ${winnerName} Wins!`)
      .setDescription(
        isTie
          ? `It's a tie at **${winnerScore} point${winnerScore !== 1 ? "s" : ""}** — close one!\n\n${podium}`
          : `**${winnerName}** crushed it with **${winnerScore} point${winnerScore !== 1 ? "s" : ""}**!\n\n${podium}`
      )
      .setColor(0xf1c40f)
      .setTimestamp()
      .setFooter({ text: `${NUM_QUESTIONS} questions • ${players.size} players` });

    await interaction.editReply({ embeds: [resultsEmbed], components: [] });
  },
};
