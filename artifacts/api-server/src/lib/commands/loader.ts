import { REST, Routes } from "discord.js";
import type { BotClient, Command } from "../bot";
import { logger } from "../logger";

// Import all commands
import * as ban from "./moderation/ban";
import * as kick from "./moderation/kick";
import * as mute from "./moderation/mute";
import * as unmute from "./moderation/unmute";
import * as warn from "./moderation/warn";
import * as clear from "./moderation/clear";
import * as slowmode from "./moderation/slowmode";
import * as lock from "./moderation/lock";
import * as userinfo from "./moderation/userinfo";
import * as giveaway from "./giveaways/giveaway";
import * as poll from "./fun/poll";
import * as announce from "./fun/announce";
import * as embed from "./fun/embed";
import * as rockPaperScissors from "./games/rps";
import * as guess from "./games/guess";
import * as trivia from "./games/trivia";
import * as rules from "./config/rules";
import * as ping from "./utils/ping";
import * as serverinfo from "./utils/serverinfo";
import * as help from "./utils/help";

const ALL_COMMANDS: Command[] = [
  ban,
  kick,
  mute,
  unmute,
  warn,
  clear,
  slowmode,
  lock,
  userinfo,
  giveaway,
  poll,
  announce,
  embed,
  rockPaperScissors,
  guess,
  trivia,
  rules,
  ping,
  serverinfo,
  help,
];

export async function loadCommands(client: BotClient): Promise<void> {
  for (const command of ALL_COMMANDS) {
    client.commands.set(command.data.name, command);
    logger.info({ command: command.data.name }, "Loaded command");
  }
}

export async function registerCommands(
  client: BotClient,
  clientId: string,
  token: string,
): Promise<void> {
  const rest = new REST().setToken(token);
  const commandData = [...client.commands.values()].map((c) => c.data);
  try {
    await rest.put(Routes.applicationCommands(clientId), { body: commandData });
    logger.info({ count: commandData.length }, "Registered slash commands globally");
  } catch (err) {
    logger.error({ err }, "Failed to register slash commands");
  }
}
