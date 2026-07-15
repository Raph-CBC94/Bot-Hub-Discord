import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import { db, warningsTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("userinfo")
  .setDescription("Afficher les informations d'un membre")
  .addUserOption((o) => o.setName("membre").setDescription("Le membre").setRequired(false))
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const target = interaction.options.getUser("membre") ?? interaction.user;
  const member = await interaction.guild?.members.fetch(target.id).catch(() => null);

  const [warnCount] = await db
    .select({ c: count() })
    .from(warningsTable)
    .where(and(eq(warningsTable.guildId, interaction.guildId!), eq(warningsTable.userId, target.id)));

  const embed = new EmbedBuilder()
    .setTitle(`Infos sur ${target.tag}`)
    .setThumbnail(target.displayAvatarURL())
    .addFields(
      { name: "ID", value: target.id, inline: true },
      { name: "Compte cree le", value: `<t:${Math.floor(target.createdTimestamp / 1000)}:D>`, inline: true },
      { name: "A rejoint le", value: member ? `<t:${Math.floor((member.joinedTimestamp ?? 0) / 1000)}:D>` : "Inconnu", inline: true },
      { name: "Roles", value: member ? member.roles.cache.filter((r) => r.id !== interaction.guildId).map((r) => r.toString()).join(", ") || "Aucun" : "Inconnu", inline: false },
      { name: "Avertissements", value: String(warnCount?.c ?? 0), inline: true },
      { name: "Bot", value: target.bot ? "Oui" : "Non", inline: true },
    )
    .setColor(0x5865f2)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
