import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, warningsTable, modLogsTable } from "@workspace/db";
import {
  ListWarningsParams,
  ListWarningsResponse,
  ListModLogsParams,
  ListModLogsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// List warnings for a guild
router.get("/guilds/:guildId/warnings", async (req, res): Promise<void> => {
  const params = ListWarningsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const warnings = await db
    .select()
    .from(warningsTable)
    .where(eq(warningsTable.guildId, params.data.guildId))
    .orderBy(warningsTable.createdAt);

  res.json(
    ListWarningsResponse.parse(
      warnings.map((w) => ({
        ...w,
        createdAt: w.createdAt.toISOString(),
      })),
    ),
  );
});

// List mod logs for a guild
router.get("/guilds/:guildId/mod-logs", async (req, res): Promise<void> => {
  const params = ListModLogsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const logs = await db
    .select()
    .from(modLogsTable)
    .where(eq(modLogsTable.guildId, params.data.guildId))
    .orderBy(modLogsTable.createdAt);

  res.json(
    ListModLogsResponse.parse(
      logs.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      })),
    ),
  );
});

export default router;
