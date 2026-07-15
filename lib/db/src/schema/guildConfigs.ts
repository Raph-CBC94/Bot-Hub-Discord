import { pgTable, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const guildConfigsTable = pgTable("guild_configs", {
  guildId: text("guild_id").primaryKey(),
  prefix: text("prefix").notNull().default("!"),
  language: text("language").notNull().default("fr"),
  modLogChannelId: text("mod_log_channel_id"),
  welcomeChannelId: text("welcome_channel_id"),
  rulesChannelId: text("rules_channel_id"),
  antiRaidEnabled: boolean("anti_raid_enabled").notNull().default(false),
  antiRaidThreshold: integer("anti_raid_threshold").notNull().default(10),
  antiRaidAction: text("anti_raid_action").notNull().default("kick"),
  autoRoleId: text("auto_role_id"),
  muteRoleId: text("mute_role_id"),
  rulesMessage: text("rules_message"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertGuildConfigSchema = createInsertSchema(guildConfigsTable).omit({ updatedAt: true });
export type InsertGuildConfig = z.infer<typeof insertGuildConfigSchema>;
export type GuildConfig = typeof guildConfigsTable.$inferSelect;
