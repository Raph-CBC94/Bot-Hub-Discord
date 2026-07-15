import { Router, type IRouter } from "express";
import { eq, and, count } from "drizzle-orm";
import { db, guildConfigsTable, warningsTable, modLogsTable, giveawaysTable } from "@workspace/db";
import { getBotClient } from "../lib/bot";
import {
  GetGuildParams,
  GetGuildConfigParams,
  UpdateGuildConfigParams,
  UpdateGuildConfigBody,
  UpdateGuildConfigResponse,
  GetGuildConfigResponse,
  GetGuildStatsParams,
  GetGuildStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// List all guilds
router.get("/guilds", async (_req, res): Promise<void> => {
  const client = getBotClient();
  if (!client || !client.isReady()) {
    res.json([]);
    return;
  }

  const guilds = client.guilds.cache.map((g) => ({
    id: g.id,
    name: g.name,
    memberCount: g.memberCount ?? 0,
    icon: g.icon,
    joinedAt: g.joinedAt?.toISOString() ?? null,
  }));

  res.json(guilds);
});

// Get single guild
router.get("/guilds/:guildId", async (req, res): Promise<void> => {
  const params = GetGuildParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const client = getBotClient();
  if (!client || !client.isReady()) {
    res.status(404).json({ error: "Bot offline" });
    return;
  }

  const guild = client.guilds.cache.get(params.data.guildId);
  if (!guild) {
    res.status(404).json({ error: "Guild not found" });
    return;
  }

  res.json({
    id: guild.id,
    name: guild.name,
    memberCount: guild.memberCount ?? 0,
    icon: guild.icon,
    joinedAt: guild.joinedAt?.toISOString() ?? null,
  });
});

// Get guild config
router.get("/guilds/:guildId/config", async (req, res): Promise<void> => {
  const params = GetGuildConfigParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let [config] = await db
    .select()
    .from(guildConfigsTable)
    .where(eq(guildConfigsTable.guildId, params.data.guildId));

  if (!config) {
    // Create default config
    [config] = await db
      .insert(guildConfigsTable)
      .values({ guildId: params.data.guildId })
      .returning();
  }

  res.json(
    GetGuildConfigResponse.parse({
      ...config,
      updatedAt: config.updatedAt.toISOString(),
    }),
  );
});

// Update guild config
router.patch("/guilds/:guildId/config", async (req, res): Promise<void> => {
  const params = UpdateGuildConfigParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateGuildConfigBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  // Upsert config
  const [config] = await db
    .insert(guildConfigsTable)
    .values({ guildId: params.data.guildId, ...body.data })
    .onConflictDoUpdate({
      target: guildConfigsTable.guildId,
      set: { ...body.data, updatedAt: new Date() },
    })
    .returning();

  res.json(
    UpdateGuildConfigResponse.parse({
      ...config,
      updatedAt: config.updatedAt.toISOString(),
    }),
  );
});

// Get guild stats
router.get("/guilds/:guildId/stats", async (req, res): Promise<void> => {
  const params = GetGuildStatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { guildId } = params.data;

  const [warnings, bans, kicks, mutes, activeGiveaways, recentActivity] =
    await Promise.all([
      db
        .select({ c: count() })
        .from(warningsTable)
        .where(eq(warningsTable.guildId, guildId)),
      db
        .select({ c: count() })
        .from(modLogsTable)
        .where(and(eq(modLogsTable.guildId, guildId), eq(modLogsTable.action, "ban"))),
      db
        .select({ c: count() })
        .from(modLogsTable)
        .where(and(eq(modLogsTable.guildId, guildId), eq(modLogsTable.action, "kick"))),
      db
        .select({ c: count() })
        .from(modLogsTable)
        .where(and(eq(modLogsTable.guildId, guildId), eq(modLogsTable.action, "mute"))),
      db
        .select({ c: count() })
        .from(giveawaysTable)
        .where(and(eq(giveawaysTable.guildId, guildId), eq(giveawaysTable.status, "active"))),
      db
        .select()
        .from(modLogsTable)
        .where(eq(modLogsTable.guildId, guildId))
        .orderBy(modLogsTable.createdAt)
        .limit(10),
    ]);

  res.json(
    GetGuildStatsResponse.parse({
      totalWarnings: Number(warnings[0]?.c ?? 0),
      totalBans: Number(bans[0]?.c ?? 0),
      totalKicks: Number(kicks[0]?.c ?? 0),
      totalMutes: Number(mutes[0]?.c ?? 0),
      activeGiveaways: Number(activeGiveaways[0]?.c ?? 0),
      totalMessages: 0,
      recentActivity: recentActivity.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      })),
    }),
  );
});

export default router;
