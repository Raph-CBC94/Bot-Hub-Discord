import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, TextChannel, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("embed")
  .setDescription("Creer un message embed personnalise")
  .addStringOption((o) => o.setName("description").setDescription("Description").setRequired(true))
  .addStringOption((o) => o.setName("titre").setDescription("Titre").setRequired(false))
  .addStringOption((o) => o.setName("couleur").setDescription("Couleur hex (ex: #FF5733)").setRequired(false))
  .addStringOption((o) => o.setName("image").setDescription("URL de l'image").setRequired(false))
  .addStringOption((o) => o.setName("footer").setDescription("Texte du footer").setRequired(false))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const title = interaction.options.getString("titre");
  const description = interaction.options.getString("description", true);
  const colorHex = interaction.options.getString("couleur") ?? "#5865F2";
  const image = interaction.options.getString("image");
  const footer = interaction.options.getString("footer");

  const color = parseInt(colorHex.replace("#", ""), 16) || 0x5865f2;

  const embed = new EmbedBuilder()
    .setDescription(description)
    .setColor(color);

  if (title) embed.setTitle(title);
  if (image) embed.setImage(image);
  if (footer) embed.setFooter({ text: footer });

  await (interaction.channel as TextChannel).send({ embeds: [embed] });
  await interaction.reply({ content: "Embed envoye !", ephemeral: true });
};
