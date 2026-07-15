import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, PermissionsBitField, type ChatInputCommandInteraction, type TextChannel } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("lock")
  .setDescription("Verrouiller/deverrouiller un salon")
  .addBooleanOption((o) => o.setName("verrouiller").setDescription("true = verrouiller, false = deverrouiller").setRequired(true))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const lock = interaction.options.getBoolean("verrouiller", true);
  const channel = interaction.channel as TextChannel;
  const everyone = interaction.guild!.roles.everyone;

  await channel.permissionOverwrites.edit(everyone, {
    SendMessages: lock ? false : null,
  });

  const embed = new EmbedBuilder()
    .setTitle(lock ? "Salon verrouille" : "Salon deverrouille")
    .setDescription(lock ? "Ce salon est maintenant verrouille." : "Ce salon est maintenant accessible.")
    .setColor(lock ? 0xff0000 : 0x00cc44)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
