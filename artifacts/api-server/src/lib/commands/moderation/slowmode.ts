import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction, type TextChannel } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("slowmode")
  .setDescription("Activer/desactiver le mode lent sur un salon")
  .addIntegerOption((o) => o.setName("secondes").setDescription("Secondes entre les messages (0 = desactiver)").setRequired(true).setMinValue(0).setMaxValue(21600))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const seconds = interaction.options.getInteger("secondes", true);
  const channel = interaction.channel as TextChannel;
  await channel.setRateLimitPerUser(seconds);

  const embed = new EmbedBuilder()
    .setTitle("Mode lent")
    .setDescription(seconds === 0 ? "Mode lent desactive." : `Mode lent active: **${seconds} secondes** entre chaque message.`)
    .setColor(0x5865f2)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
