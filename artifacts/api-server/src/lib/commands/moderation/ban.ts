import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction } from "discord.js";
import { db, modLogsTable } from "@workspace/db";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("ban")
  .setDescription("Bannir un membre du serveur")
  .addUserOption((o) => o.setName("membre").setDescription("Le membre a bannir").setRequired(true))
  .addStringOption((o) => o.setName("raison").setDescription("Raison du ban").setRequired(false))
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const target = interaction.options.getUser("membre", true);
  const reason = interaction.options.getString("raison") ?? "Aucune raison fournie";
  const member = await interaction.guild?.members.fetch(target.id).catch(() => null);

  if (!member) {
    await interaction.reply({ content: "Membre introuvable.", ephemeral: true });
    return;
  }
  if (!member.bannable) {
    await interaction.reply({ content: "Je ne peux pas bannir ce membre.", ephemeral: true });
    return;
  }

  await member.ban({ reason });
  await db.insert(modLogsTable).values({
    guildId: interaction.guildId!,
    userId: target.id,
    userTag: target.tag,
    moderatorId: interaction.user.id,
    moderatorTag: interaction.user.tag,
    action: "ban",
    reason,
  });

  const embed = new EmbedBuilder()
    .setTitle("Membre banni")
    .setDescription(`**${target.tag}** a ete banni.\n**Raison:** ${reason}`)
    .setColor(0xff0000)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
