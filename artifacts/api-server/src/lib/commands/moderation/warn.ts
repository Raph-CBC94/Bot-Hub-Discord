import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction } from "discord.js";
import { db, warningsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("warn")
  .setDescription("Avertir un membre")
  .addUserOption((o) => o.setName("membre").setDescription("Le membre").setRequired(true))
  .addStringOption((o) => o.setName("raison").setDescription("Raison").setRequired(true))
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const target = interaction.options.getUser("membre", true);
  const reason = interaction.options.getString("raison", true);

  await db.insert(warningsTable).values({
    guildId: interaction.guildId!,
    userId: target.id,
    userTag: target.tag,
    moderatorId: interaction.user.id,
    moderatorTag: interaction.user.tag,
    reason,
  });

  const allWarnings = await db
    .select()
    .from(warningsTable)
    .where(and(eq(warningsTable.guildId, interaction.guildId!), eq(warningsTable.userId, target.id)));

  const embed = new EmbedBuilder()
    .setTitle("Avertissement")
    .setDescription(`**${target.tag}** a recu un avertissement.\n**Raison:** ${reason}\n**Total d'avertissements:** ${allWarnings.length}`)
    .setColor(0x5865f2)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });

  // DM the user
  try {
    await target.send(`Tu as recu un avertissement sur **${interaction.guild?.name}**.\n**Raison:** ${reason}`);
  } catch {
    // User has DMs disabled
  }
};
