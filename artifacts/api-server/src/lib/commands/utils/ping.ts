import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("ping")
  .setDescription("Verifier la latence du bot")
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const sent = await interaction.reply({ content: "Calcul en cours...", fetchReply: true });
  const roundtrip = sent.createdTimestamp - interaction.createdTimestamp;
  const ws = Math.round(interaction.client.ws.ping);

  const embed = new EmbedBuilder()
    .setTitle("Pong !")
    .addFields(
      { name: "Latence API", value: `${roundtrip}ms`, inline: true },
      { name: "Latence WebSocket", value: `${ws}ms`, inline: true },
    )
    .setColor(ws < 100 ? 0x00cc44 : ws < 200 ? 0xffcc00 : 0xff4444)
    .setTimestamp();
  await interaction.editReply({ content: null, embeds: [embed] });
};
