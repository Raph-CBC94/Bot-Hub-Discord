import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction } from "discord.js";
import { db, modLogsTable } from "@workspace/db";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("mute")
  .setDescription("Mettre en sourdine un membre")
  .addUserOption((o) => o.setName("membre").setDescription("Le membre").setRequired(true))
  .addIntegerOption((o) => o.setName("duree").setDescription("Duree en minutes (max 40320)").setRequired(true).setMinValue(1).setMaxValue(40320))
  .addStringOption((o) => o.setName("raison").setDescription("Raison").setRequired(false))
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const target = interaction.options.getUser("membre", true);
  const minutes = interaction.options.getInteger("duree", true);
  const reason = interaction.options.getString("raison") ?? "Aucune raison fournie";
  const member = await interaction.guild?.members.fetch(target.id).catch(() => null);

  if (!member) {
    await interaction.reply({ content: "Membre introuvable.", ephemeral: true });
    return;
  }

  await member.timeout(minutes * 60 * 1000, reason);
  await db.insert(modLogsTable).values({
    guildId: interaction.guildId!,
    userId: target.id,
    userTag: target.tag,
    moderatorId: interaction.user.id,
    moderatorTag: interaction.user.tag,
    action: "mute",
    reason,
    duration: `${minutes}m`,
  });

  const embed = new EmbedBuilder()
    .setTitle("Membre mis en sourdine")
    .setDescription(`**${target.tag}** a ete mute pour **${minutes} minute(s)**.\n**Raison:** ${reason}`)
    .setColor(0xffcc00)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
