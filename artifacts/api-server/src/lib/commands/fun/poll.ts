import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("poll")
  .setDescription("Creer un sondage")
  .addStringOption((o) => o.setName("question").setDescription("La question du sondage").setRequired(true))
  .addStringOption((o) => o.setName("choix1").setDescription("Choix 1").setRequired(true))
  .addStringOption((o) => o.setName("choix2").setDescription("Choix 2").setRequired(true))
  .addStringOption((o) => o.setName("choix3").setDescription("Choix 3").setRequired(false))
  .addStringOption((o) => o.setName("choix4").setDescription("Choix 4").setRequired(false))
  .toJSON();

const EMOJIS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣"];

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const question = interaction.options.getString("question", true);
  const choices = [
    interaction.options.getString("choix1", true),
    interaction.options.getString("choix2", true),
    interaction.options.getString("choix3"),
    interaction.options.getString("choix4"),
  ].filter(Boolean) as string[];

  const description = choices.map((c, i) => `${EMOJIS[i]} **${c}**`).join("\n\n");

  const embed = new EmbedBuilder()
    .setTitle(`Sondage : ${question}`)
    .setDescription(description)
    .setColor(0x5865f2)
    .setFooter({ text: `Sondage cree par ${interaction.user.tag}` })
    .setTimestamp();

  const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
  for (let i = 0; i < choices.length; i++) {
    await msg.react(EMOJIS[i]);
  }
};
