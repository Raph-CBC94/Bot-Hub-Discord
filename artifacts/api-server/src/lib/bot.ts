import {
  Client,
  GatewayIntentBits,
  Partials,
  Collection,
  type ChatInputCommandInteraction,
  type SlashCommandBuilder,
  type RESTPostAPIChatInputApplicationCommandsJSONBody,
} from "discord.js";
import { logger } from "./logger";

export interface Command {
  data: RESTPostAPIChatInputApplicationCommandsJSONBody;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export interface BotClient extends Client {
  commands: Collection<string, Command>;
}

let botClient: BotClient | null = null;

export function getBotClient(): BotClient | null {
  return botClient;
}

export async function startBot(): Promise<void> {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.DISCORD_CLIENT_ID;

  if (!token || !clientId) {
    logger.warn("DISCORD_TOKEN or DISCORD_CLIENT_ID not set, bot will not start");
    return;
  }

  // GuildMembers and MessageContent are privileged intents.
  // Enable them in Discord Developer Portal → Bot → Privileged Gateway Intents.
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildMembers,       // Privileged — enable in dev portal
      GatewayIntentBits.GuildModeration,
      GatewayIntentBits.MessageContent,     // Privileged — enable in dev portal
      GatewayIntentBits.GuildMessageReactions,
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction],
  }) as BotClient;

  client.commands = new Collection();

  // Dynamically load and register commands
  const { loadCommands, registerCommands } = await import("./commands/loader");
  await loadCommands(client);
  await registerCommands(client, clientId, token);

  // Load event handlers
  const { loadEvents } = await import("./events/loader");
  await loadEvents(client);

  await client.login(token);
  botClient = client;
}
