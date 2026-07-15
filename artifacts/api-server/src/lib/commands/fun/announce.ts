import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("announce")
  .setDescription("Faire une annonce stylisee")
  .addStringOption((o) => o.setName("titre").setDescription("Titre de l'annonce").setRequired(true))
  .addStringOption((o) => o.setName("message").setDescription("Contenu de l'annonce").setRequired(true))
  .addStringOption((o) => o.setName("couleur").setDescription("Couleur hex (ex: #FF5733)").setRequired(false))
  .addChannelOption((o) => o.setName("salon").setDescription("Salon cible (defaut: salon actuel)").setRequired(false))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const title = interaction.options.getString("titre", true);
  const message = interaction.options.getString("message", true);
  const colorHex = interaction.options.getString("couleur") ?? "#5865F2";
  const targetChannel = interaction.options.getChannel("salon") ?? interaction.channel;

  const color = parseInt(colorHex.replace("#", ""), 16) || 0x5865f2;

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(message)
    .setColor(color)
    .setAuthor({ name: interaction.guild?.name ?? "Annonce", iconURL: interaction.guild?.iconURL() ?? undefined })
    .setTimestamp();

  if (targetChannel && "send" in targetChannel) {
    await targetChannel.send({ embeds: [embed] });
    await interaction.reply({ content: "Annonce envoyee !", ephemeral: true });
  }
};
