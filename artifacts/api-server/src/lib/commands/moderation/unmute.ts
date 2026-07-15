import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction } from "discord.js";
import { db, modLogsTable } from "@workspace/db";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("unmute")
  .setDescription("Retirer la sourdine d'un membre")
  .addUserOption((o) => o.setName("membre").setDescription("Le membre").setRequired(true))
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const target = interaction.options.getUser("membre", true);
  const member = await interaction.guild?.members.fetch(target.id).catch(() => null);

  if (!member) {
    await interaction.reply({ content: "Membre introuvable.", ephemeral: true });
    return;
  }

  await member.timeout(null);
  await db.insert(modLogsTable).values({
    guildId: interaction.guildId!,
    userId: target.id,
    userTag: target.tag,
    moderatorId: interaction.user.id,
    moderatorTag: interaction.user.tag,
    action: "unmute",
    reason: "Sourdine retiree",
  });

  const embed = new EmbedBuilder()
    .setTitle("Sourdine retiree")
    .setDescription(`La sourdine de **${target.tag}** a ete retiree.`)
    .setColor(0x00cc44)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
