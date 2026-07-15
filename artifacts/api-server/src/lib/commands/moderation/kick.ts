import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction } from "discord.js";
import { db, modLogsTable } from "@workspace/db";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("kick")
  .setDescription("Expulser un membre du serveur")
  .addUserOption((o) => o.setName("membre").setDescription("Le membre a expulser").setRequired(true))
  .addStringOption((o) => o.setName("raison").setDescription("Raison").setRequired(false))
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const target = interaction.options.getUser("membre", true);
  const reason = interaction.options.getString("raison") ?? "Aucune raison fournie";
  const member = await interaction.guild?.members.fetch(target.id).catch(() => null);

  if (!member) {
    await interaction.reply({ content: "Membre introuvable.", ephemeral: true });
    return;
  }
  if (!member.kickable) {
    await interaction.reply({ content: "Je ne peux pas expulser ce membre.", ephemeral: true });
    return;
  }

  await member.kick(reason);
  await db.insert(modLogsTable).values({
    guildId: interaction.guildId!,
    userId: target.id,
    userTag: target.tag,
    moderatorId: interaction.user.id,
    moderatorTag: interaction.user.tag,
    action: "kick",
    reason,
  });

  const embed = new EmbedBuilder()
    .setTitle("Membre expulse")
    .setDescription(`**${target.tag}** a ete expulse.\n**Raison:** ${reason}`)
    .setColor(0xff8800)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
