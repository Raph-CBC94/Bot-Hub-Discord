import { Router, type IRouter } from "express";
import { getBotClient } from "../lib/bot";
import { GetBotStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bot/stats", async (req, res): Promise<void> => {
  const client = getBotClient();
  if (!client || !client.isReady()) {
    res.json(
      GetBotStatsResponse.parse({
        guildCount: 0,
        userCount: 0,
        uptime: 0,
        ping: 0,
        commandsRun: 0,
        status: "offline",
      }),
    );
    return;
  }

  const guildCount = client.guilds.cache.size;
  const userCount = client.guilds.cache.reduce(
    (acc, g) => acc + (g.memberCount ?? 0),
    0,
  );
  const uptime = Math.floor((client.uptime ?? 0) / 1000);
  const ping = Math.round(client.ws.ping);

  res.json(
    GetBotStatsResponse.parse({
      guildCount,
      userCount,
      uptime,
      ping,
      commandsRun: 0,
      status: "online",
    }),
  );
});

export default router;
