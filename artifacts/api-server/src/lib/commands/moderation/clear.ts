import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction, type TextChannel } from "discord.js";
import { db, modLogsTable } from "@workspace/db";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("clear")
  .setDescription("Supprimer des messages en masse")
  .addIntegerOption((o) => o.setName("nombre").setDescription("Nombre de messages a supprimer (1-100)").setRequired(true).setMinValue(1).setMaxValue(100))
  .addUserOption((o) => o.setName("membre").setDescription("Filtrer par membre (optionnel)").setRequired(false))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const amount = interaction.options.getInteger("nombre", true);
  const target = interaction.options.getUser("membre");
  const channel = interaction.channel as TextChannel;

  await interaction.deferReply({ ephemeral: true });

  let messages = await channel.messages.fetch({ limit: amount });
  if (target) {
    messages = messages.filter((m) => m.author.id === target.id);
  }

  const deleted = await channel.bulkDelete(messages, true);

  await db.insert(modLogsTable).values({
    guildId: interaction.guildId!,
    userId: target?.id ?? "all",
    userTag: target?.tag ?? "Tous",
    moderatorId: interaction.user.id,
    moderatorTag: interaction.user.tag,
    action: "clear",
    reason: `${deleted.size} messages supprimes`,
  });

  const embed = new EmbedBuilder()
    .setTitle("Messages supprimes")
    .setDescription(`**${deleted.size}** message(s) ont ete supprimes.`)
    .setColor(0x5865f2)
    .setTimestamp();
  await interaction.editReply({ embeds: [embed] });
};
