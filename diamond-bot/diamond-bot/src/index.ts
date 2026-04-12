import { Client, GatewayIntentBits, Partials, REST, Routes } from "discord.js";
import { commands } from "./commands";
import { handleWelcome } from "./events/welcome";
import { handleModeration } from "./events/moderation";
import { handleSecurityJoin } from "./events/security";
import { handleApplicationInteraction } from "./events/applicationHandler";
import { handleReactionRoleAdd } from "./events/reactionRoles";
import { getPitStatus, clearBan, RESET_BALANCE } from "./data/pit";
import { setBalance } from "./data/economy";

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
  console.error("DISCORD_BOT_TOKEN is not set. Please add it to your secrets.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.GuildMember, Partials.Message, Partials.Reaction, Partials.User],
});

client.once("ready", async () => {
  console.log(`Bot is online as ${client.user?.tag}!`);

  const rest = new REST({ version: "10" }).setToken(token);
  const commandData = commands.map((cmd) => cmd.data.toJSON());

  // Wipe any previously registered global commands so they don't show up as duplicates
  try {
    await rest.put(Routes.applicationCommands(client.user!.id), { body: [] });
    console.log("Cleared global commands.");
  } catch (err) {
    console.error("Failed to clear global commands:", err);
  }

  // Register per-guild so commands appear instantly
  const guilds = client.guilds.cache;
  console.log(`Registering ${commandData.length} slash commands to ${guilds.size} server(s)...`);

  for (const [guildId] of guilds) {
    try {
      await rest.put(
        Routes.applicationGuildCommands(client.user!.id, guildId),
        { body: commandData }
      );
      console.log(`Commands registered for guild ${guildId}`);
    } catch (error) {
      console.error(`Failed to register commands for guild ${guildId}:`, error);
    }
  }

  console.log("Slash commands registered successfully!");
});

// Also register commands when the bot joins a new server
client.on("guildCreate", async (guild) => {
  const rest = new REST({ version: "10" }).setToken(token);
  const commandData = commands.map((cmd) => cmd.data.toJSON());
  try {
    await rest.put(
      Routes.applicationGuildCommands(client.user!.id, guild.id),
      { body: commandData }
    );
    console.log(`Commands registered for new guild: ${guild.name}`);
  } catch (error) {
    console.error(`Failed to register commands for new guild ${guild.name}:`, error);
  }
});

// Member join: run welcome message + security checks
client.on("guildMemberAdd", async (member) => {
  await handleWelcome(member);
  await handleSecurityJoin(member).catch((err) =>
    console.error("Security join handler error:", err)
  );
});

// Commands that are blocked while a user is in the pit
// Only block commands where diamonds can be gained or lost
const PIT_BLOCKED_COMMANDS = new Set([
  "daily", "job", "gift",
  "roulette", "poker", "slots", "coinflip", "scratchoff",
  "mine", "mine-shop", "giveaway",
]);

client.on("interactionCreate", async (interaction) => {
  // Application system handles buttons/modals first
  const handledByApp = await handleApplicationInteraction(interaction).catch((err) => {
    console.error("Application interaction error:", err);
    return false;
  });
  if (handledByApp) return;

  if (!interaction.isChatInputCommand()) return;

  const command = commands.find((cmd) => cmd.data.name === interaction.commandName);
  if (!command) return;

  // Pit ban check — runs before every blocked economy command
  if (PIT_BLOCKED_COMMANDS.has(interaction.commandName)) {
    const pit = getPitStatus(interaction.user.id);
    if (pit.banned) {
      const ts = Math.floor(pit.unbannedAt! / 1000);
      await interaction.reply({
        content: `🕳️ You're in the pit! Diamond commands are locked until <t:${ts}:F> (<t:${ts}:R>).`,
        ephemeral: true,
      });
      return;
    }
    if (pit.expired) {
      // Ban has lifted — reset balance and clear the record
      setBalance(interaction.user.id, RESET_BALANCE);
      clearBan(interaction.user.id);
      await interaction.reply({
        content: `✨ Welcome back from the pit, ${interaction.user.displayName}! Your balance has been reset to **15,000 💎**. Good luck out there!`,
        ephemeral: true,
      });
      return;
    }
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Error executing command ${interaction.commandName}:`, error);
    const reply = {
      content: "Something went wrong while running that command!",
      ephemeral: true,
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

client.on("messageCreate", handleModeration);

client.on("messageReactionAdd", async (reaction, user) => {
  await handleReactionRoleAdd(reaction, user).catch((err) =>
    console.error("Reaction role handler error:", err)
  );
});

client.login(token);
