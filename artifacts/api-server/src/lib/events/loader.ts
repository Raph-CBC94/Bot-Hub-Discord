import type { BotClient } from "../bot";
import { logger } from "../logger";

export async function loadEvents(client: BotClient): Promise<void> {
  const { onReady } = await import("./ready");
  const { onInteractionCreate } = await import("./interactionCreate");
  const { onGuildMemberAdd } = await import("./guildMemberAdd");
  const { onMessageCreate } = await import("./messageCreate");

  client.once("ready", () => onReady(client));
  client.on("interactionCreate", (i) => onInteractionCreate(client, i));
  client.on("guildMemberAdd", (member) => onGuildMemberAdd(client, member));
  client.on("messageCreate", (msg) => onMessageCreate(client, msg));

  logger.info("Events loaded");
}
