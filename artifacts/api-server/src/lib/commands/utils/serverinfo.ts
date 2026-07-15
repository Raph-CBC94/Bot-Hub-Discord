import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("serverinfo")
  .setDescription("Afficher les informations du serveur")
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const guild = interaction.guild!;
  await guild.fetch();

  const embed = new EmbedBuilder()
    .setTitle(guild.name)
    .setThumbnail(guild.iconURL())
    .addFields(
      { name: "ID", value: guild.id, inline: true },
      { name: "Proprietaire", value: `<@${guild.ownerId}>`, inline: true },
      { name: "Membres", value: `${guild.memberCount}`, inline: true },
      { name: "Salons", value: `${guild.channels.cache.size}`, inline: true },
      { name: "Roles", value: `${guild.roles.cache.size}`, inline: true },
      { name: "Emojis", value: `${guild.emojis.cache.size}`, inline: true },
      { name: "Boosts", value: `${guild.premiumSubscriptionCount ?? 0} (Niveau ${guild.premiumTier})`, inline: true },
      { name: "Cree le", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
    )
    .setColor(0x5865f2)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
