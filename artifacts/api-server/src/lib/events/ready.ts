import { ActivityType } from "discord.js";
import type { BotClient } from "../bot";
import { logger } from "../logger";

export function onReady(client: BotClient): void {
  logger.info({ tag: client.user?.tag }, "Bot is online");
  client.user?.setPresence({
    activities: [
      {
        name: `${client.guilds.cache.size} serveurs | /help`,
        type: ActivityType.Watching,
      },
    ],
    status: "online",
  });
}
