import {
  Client,
  Events,
  GatewayIntentBits,
  Interaction,
  MessageFlags,
  Partials,
  REST,
  Routes,
} from "discord.js";
import { commands } from "./commands";
import { handleWelcome } from "./events/welcome";
import { handleModeration } from "./events/moderation";
import { handleSecurityJoin } from "./events/security";
import { handleApplicationInteraction } from "./events/applicationHandler";
import { handleReactionRoleAdd, handleReactionRoleRemove } from "./events/reactionRoles";
import { handleGiveawayButton, resumeGiveaways } from "./commands/giveaway";
import { getPitStatus, clearBan, RESET_BALANCE } from "./data/pit";
import { setBalance } from "./data/economy";
import { DATA_DIR } from "./data/store";

const token = process.env.DISCORD_BOT_TOKEN?.trim();

if (!token) {
  console.error(
    "DISCORD_BOT_TOKEN is not set. Add it in your host's environment variables / secrets (or in a .env file when running on your own PC)."
  );
  process.exit(1);
}

// Keep the bot running if something unexpected goes wrong in one command,
// instead of the whole bot crashing and going offline.
process.on("unhandledRejection", (err) => console.error("[unhandledRejection]", err));
process.on("uncaughtException", (err) => console.error("[uncaughtException]", err));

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

client.on(Events.Error, (err) => console.error("[discord client error]", err));

async function registerCommands(guildId: string) {
  const rest = new REST({ version: "10" }).setToken(token!);
  const commandData = commands.map((cmd) => cmd.data.toJSON());
  await rest.put(Routes.applicationGuildCommands(client.user!.id, guildId), { body: commandData });
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Bot is online as ${readyClient.user.tag}!`);
  console.log(`Saving data in: ${DATA_DIR}`);

  // Wipe any previously registered global commands so they don't show up as duplicates
  try {
    const rest = new REST({ version: "10" }).setToken(token);
    await rest.put(Routes.applicationCommands(readyClient.user.id), { body: [] });
  } catch (err) {
    console.error("Failed to clear global commands:", err);
  }

  // Register per-guild so commands appear instantly
  const guilds = readyClient.guilds.cache;
  console.log(`Registering ${commands.length} slash commands to ${guilds.size} server(s)...`);
  for (const [guildId] of guilds) {
    try {
      await registerCommands(guildId);
      console.log(`Commands registered for guild ${guildId}`);
    } catch (error) {
      console.error(`Failed to register commands for guild ${guildId}:`, error);
    }
  }
  console.log("Slash commands registered successfully!");

  // Finish any giveaways that were running when the bot last stopped
  resumeGiveaways(readyClient);
});

// Also register commands when the bot joins a new server
client.on(Events.GuildCreate, async (guild) => {
  try {
    await registerCommands(guild.id);
    console.log(`Commands registered for new guild: ${guild.name}`);
  } catch (error) {
    console.error(`Failed to register commands for new guild ${guild.name}:`, error);
  }
});

// Member join: run welcome message + security checks
client.on(Events.GuildMemberAdd, async (member) => {
  await handleWelcome(member).catch((err) => console.error("Welcome handler error:", err));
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

async function handleInteraction(interaction: Interaction) {
  // Application system handles buttons/modals first
  const handledByApp = await handleApplicationInteraction(interaction).catch((err) => {
    console.error("Application interaction error:", err);
    return false;
  });
  if (handledByApp) return;

  if (interaction.isButton()) {
    if (await handleGiveawayButton(interaction)) return;
    return; // other buttons are handled by the command that made them
  }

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
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    if (pit.expired) {
      // Ban has lifted — reset balance and clear the record
      setBalance(interaction.user.id, RESET_BALANCE);
      clearBan(interaction.user.id);
      await interaction.reply({
        content: `✨ Welcome back from the pit, ${interaction.user.displayName}! Your balance has been reset to **15,000 💎**. Good luck out there!`,
        flags: MessageFlags.Ephemeral,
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
      flags: MessageFlags.Ephemeral,
    } as const;
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply).catch(() => {});
    } else {
      await interaction.reply(reply).catch(() => {});
    }
  }
}

client.on(Events.InteractionCreate, (interaction) => {
  handleInteraction(interaction).catch((err) => console.error("Interaction error:", err));
});

client.on(Events.MessageCreate, (message) => {
  handleModeration(message).catch((err) => console.error("Moderation handler error:", err));
});

client.on(Events.MessageReactionAdd, async (reaction, user) => {
  await handleReactionRoleAdd(reaction, user).catch((err) =>
    console.error("Reaction role handler error:", err)
  );
});

client.on(Events.MessageReactionRemove, async (reaction, user) => {
  await handleReactionRoleRemove(reaction, user).catch((err) =>
    console.error("Reaction role handler error:", err)
  );
});

client.login(token).catch((err) => {
  console.error("Could not log in to Discord. Check that DISCORD_BOT_TOKEN is your current bot token.", err);
  process.exit(1);
});
