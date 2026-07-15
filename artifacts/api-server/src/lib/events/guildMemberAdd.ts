import { EmbedBuilder, type GuildMember, type TextChannel } from "discord.js";
import { db, guildConfigsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { BotClient } from "../bot";
import { logger } from "../logger";

// Anti-raid tracking
const joinTracker = new Map<string, number[]>();

export async function onGuildMemberAdd(
  client: BotClient,
  member: GuildMember,
): Promise<void> {
  const guildId = member.guild.id;

  // Fetch config
  const [config] = await db
    .select()
    .from(guildConfigsTable)
    .where(eq(guildConfigsTable.guildId, guildId));

  // --- Anti-Raid ---
  if (config?.antiRaidEnabled) {
    const now = Date.now();
    const joins = joinTracker.get(guildId) ?? [];
    // Keep only joins within the last 10 seconds
    const recent = joins.filter((t) => now - t < 10000);
    recent.push(now);
    joinTracker.set(guildId, recent);

    if (recent.length >= (config.antiRaidThreshold ?? 10)) {
      logger.warn({ guildId, count: recent.length }, "Anti-raid triggered");
      // Reset tracker
      joinTracker.set(guildId, []);

      try {
        if (config.antiRaidAction === "kick") {
          await member.kick("Anti-raid automatique");
        } else if (config.antiRaidAction === "ban") {
          await member.ban({ reason: "Anti-raid automatique" });
        }
        // Notify mod log channel
        if (config.modLogChannelId) {
          const ch = client.channels.cache.get(config.modLogChannelId) as TextChannel | undefined;
          if (ch) {
            const embed = new EmbedBuilder()
              .setTitle("Anti-Raid declenche")
              .setDescription(
                `${recent.length} membres ont rejoint en moins de 10 secondes.\nAction: **${config.antiRaidAction}** appliquee sur <@${member.id}>`,
              )
              .setColor(0xff0000)
              .setTimestamp();
            await ch.send({ embeds: [embed] });
          }
        }
      } catch (err) {
        logger.error({ err }, "Anti-raid action failed");
      }
      return;
    }
  }

  // --- Auto-role ---
  if (config?.autoRoleId) {
    try {
      await member.roles.add(config.autoRoleId);
    } catch (err) {
      logger.warn({ err }, "Failed to assign auto-role");
    }
  }

  // --- Welcome message ---
  if (config?.welcomeChannelId) {
    try {
      const ch = client.channels.cache.get(config.welcomeChannelId) as TextChannel | undefined;
      if (ch) {
        const embed = new EmbedBuilder()
          .setTitle(`Bienvenue sur ${member.guild.name}`)
          .setDescription(
            `Bienvenue <@${member.id}> ! Tu es le **${member.guild.memberCount}e** membre.\nN'oublie pas de lire les regles du serveur.`,
          )
          .setThumbnail(member.user.displayAvatarURL())
          .setColor(0x5865f2)
          .setTimestamp();
        await ch.send({ embeds: [embed] });
      }
    } catch (err) {
      logger.warn({ err }, "Failed to send welcome message");
    }
  }
}
