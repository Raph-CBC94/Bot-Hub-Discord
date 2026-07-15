import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, giveawaysTable } from "@workspace/db";
import { getBotClient } from "../lib/bot";
import { type TextChannel } from "discord.js";
import {
  ListGiveawaysParams,
  ListGiveawaysResponse,
  CreateGiveawayParams,
  CreateGiveawayBody,
  CreateGiveawayResponse,
  EndGiveawayParams,
  EndGiveawayResponse,
  RerollGiveawayParams,
  RerollGiveawayResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// List giveaways
router.get("/guilds/:guildId/giveaways", async (req, res): Promise<void> => {
  const params = ListGiveawaysParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const giveaways = await db
    .select()
    .from(giveawaysTable)
    .where(eq(giveawaysTable.guildId, params.data.guildId))
    .orderBy(giveawaysTable.createdAt);

  res.json(
    ListGiveawaysResponse.parse(
      giveaways.map((g) => ({
        ...g,
        endsAt: g.endsAt.toISOString(),
        createdAt: g.createdAt.toISOString(),
      })),
    ),
  );
});

// Create giveaway
router.post("/guilds/:guildId/giveaways", async (req, res): Promise<void> => {
  const params = CreateGiveawayParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = CreateGiveawayBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const endsAt = new Date(Date.now() + body.data.durationMinutes * 60 * 1000);

  // Try to send a giveaway embed in Discord
  let messageId = "dashboard-created";
  const client = getBotClient();
  if (client?.isReady()) {
    try {
      const channel = await client.channels.fetch(body.data.channelId);
      if (channel && channel.isTextBased() && "send" in channel) {
        const { EmbedBuilder } = await import("discord.js");
        const embed = new EmbedBuilder()
          .setTitle("GIVEAWAY")
          .setDescription(
            `**Prix:** ${body.data.prize}\n**Gagnants:** ${body.data.winnerCount}\n**Fin:** <t:${Math.floor(endsAt.getTime() / 1000)}:R>\n**Organisé par:** <@${body.data.hostId}>`,
          )
          .setColor(0x5865f2)
          .setFooter({ text: `${body.data.winnerCount} gagnant(s)` })
          .setTimestamp(endsAt);
        const msg = await channel.send({ embeds: [embed] });
        await msg.react("🎉");
        messageId = msg.id;
      }
    } catch (_e) {
      // Continue without Discord message
    }
  }

  const [giveaway] = await db
    .insert(giveawaysTable)
    .values({
      guildId: params.data.guildId,
      channelId: body.data.channelId,
      messageId,
      prize: body.data.prize,
      winnerCount: body.data.winnerCount,
      hostId: body.data.hostId,
      endsAt,
      status: "active",
    })
    .returning();

  res.status(201).json(
    CreateGiveawayResponse.parse({
      ...giveaway,
      endsAt: giveaway.endsAt.toISOString(),
      createdAt: giveaway.createdAt.toISOString(),
    }),
  );
});

// End giveaway
router.post(
  "/guilds/:guildId/giveaways/:giveawayId/end",
  async (req, res): Promise<void> => {
    const params = EndGiveawayParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [giveaway] = await db
      .select()
      .from(giveawaysTable)
      .where(
        and(
          eq(giveawaysTable.id, params.data.giveawayId),
          eq(giveawaysTable.guildId, params.data.guildId),
        ),
      );

    if (!giveaway) {
      res.status(404).json({ error: "Giveaway not found" });
      return;
    }

    // Pick winners from Discord reactions
    let winnerIds = "";
    const client = getBotClient();
    if (client?.isReady() && giveaway.messageId !== "dashboard-created") {
      try {
        const channel = await client.channels.fetch(giveaway.channelId);
        if (channel && channel.isTextBased() && "messages" in channel) {
          const ch = channel as TextChannel;
          const msg = await ch.messages.fetch(giveaway.messageId);
          const reaction = msg.reactions.cache.get("🎉");
          if (reaction) {
            const users = await reaction.users.fetch();
            const eligible = users.filter((u) => !u.bot).map((u) => u.id);
            const winners: string[] = [];
            const shuffled = [...eligible].sort(() => Math.random() - 0.5);
            for (let i = 0; i < Math.min(giveaway.winnerCount, shuffled.length); i++) {
              winners.push(shuffled[i]);
            }
            winnerIds = winners.join(",");
            if (winners.length > 0) {
              await ch.send(
                `Felicitations aux gagnants: ${winners.map((id) => `<@${id}>`).join(", ")} pour **${giveaway.prize}** !`,
              );
            }
          }
        }
      } catch (_e) {
        // Continue
      }
    }

    const [updated] = await db
      .update(giveawaysTable)
      .set({ status: "ended", winnerIds: winnerIds || null })
      .where(eq(giveawaysTable.id, giveaway.id))
      .returning();

    res.json(
      EndGiveawayResponse.parse({
        ...updated,
        endsAt: updated.endsAt.toISOString(),
        createdAt: updated.createdAt.toISOString(),
      }),
    );
  },
);

// Reroll giveaway
router.post(
  "/guilds/:guildId/giveaways/:giveawayId/reroll",
  async (req, res): Promise<void> => {
    const params = RerollGiveawayParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [giveaway] = await db
      .select()
      .from(giveawaysTable)
      .where(
        and(
          eq(giveawaysTable.id, params.data.giveawayId),
          eq(giveawaysTable.guildId, params.data.guildId),
        ),
      );

    if (!giveaway) {
      res.status(404).json({ error: "Giveaway not found" });
      return;
    }

    let winnerIds = giveaway.winnerIds ?? "";
    const client = getBotClient();
    if (client?.isReady() && giveaway.messageId !== "dashboard-created") {
      try {
        const channel = await client.channels.fetch(giveaway.channelId);
        if (channel && channel.isTextBased() && "messages" in channel) {
          const ch2 = channel as TextChannel;
          const msg2 = await ch2.messages.fetch(giveaway.messageId);
          const reaction2 = msg2.reactions.cache.get("🎉");
          if (reaction2) {
            const users2 = await reaction2.users.fetch();
            const eligible2 = users2.filter((u) => !u.bot).map((u) => u.id);
            const shuffled2 = [...eligible2].sort(() => Math.random() - 0.5);
            const winners2: string[] = [];
            for (let i = 0; i < Math.min(giveaway.winnerCount, shuffled2.length); i++) {
              winners2.push(shuffled2[i]);
            }
            winnerIds = winners2.join(",");
            if (winners2.length > 0) {
              await ch2.send(
                `Nouveau tirage ! Felicitations: ${winners2.map((id) => `<@${id}>`).join(", ")} pour **${giveaway.prize}** !`,
              );
            }
          }
        }
      } catch (_e) {
        // Continue
      }
    }

    const [updated] = await db
      .update(giveawaysTable)
      .set({ winnerIds: winnerIds || null })
      .where(eq(giveawaysTable.id, giveaway.id))
      .returning();

    res.json(
      RerollGiveawayResponse.parse({
        ...updated,
        endsAt: updated.endsAt.toISOString(),
        createdAt: updated.createdAt.toISOString(),
      }),
    );
  },
);

export default router;
