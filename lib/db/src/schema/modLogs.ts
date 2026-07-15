import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const modLogsTable = pgTable("mod_logs", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  userId: text("user_id").notNull(),
  userTag: text("user_tag"),
  moderatorId: text("moderator_id").notNull(),
  moderatorTag: text("moderator_tag"),
  action: text("action").notNull(), // ban, kick, mute, unmute, warn, clear
  reason: text("reason").notNull(),
  duration: text("duration"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertModLogSchema = createInsertSchema(modLogsTable).omit({ id: true, createdAt: true });
export type InsertModLog = z.infer<typeof insertModLogSchema>;
export type ModLog = typeof modLogsTable.$inferSelect;
