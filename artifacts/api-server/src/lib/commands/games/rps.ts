import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

const CHOICES = ["pierre", "papier", "ciseaux"] as const;
type Choice = typeof CHOICES[number];
const BEAT: Record<Choice, Choice> = { pierre: "ciseaux", papier: "pierre", ciseaux: "papier" };
const DISPLAY: Record<Choice, string> = { pierre: "Pierre", papier: "Papier", ciseaux: "Ciseaux" };

export const data = new SlashCommandBuilder()
  .setName("rps")
  .setDescription("Jouer a Pierre-Papier-Ciseaux contre le bot")
  .addStringOption((o) =>
    o.setName("choix")
      .setDescription("Ton choix")
      .setRequired(true)
      .addChoices(
        { name: "Pierre", value: "pierre" },
        { name: "Papier", value: "papier" },
        { name: "Ciseaux", value: "ciseaux" },
      )
  )
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const player = interaction.options.getString("choix", true) as Choice;
  const bot = CHOICES[Math.floor(Math.random() * 3)];

  let result: string;
  let color: number;
  if (player === bot) {
    result = "Egalite !";
    color = 0xffcc00;
  } else if (BEAT[player] === bot) {
    result = "Tu gagnes !";
    color = 0x00cc44;
  } else {
    result = "Le bot gagne !";
    color = 0xff4444;
  }

  const embed = new EmbedBuilder()
    .setTitle("Pierre-Papier-Ciseaux")
    .addFields(
      { name: "Ton choix", value: DISPLAY[player], inline: true },
      { name: "Choix du bot", value: DISPLAY[bot], inline: true },
      { name: "Resultat", value: result, inline: false },
    )
    .setColor(color)
    .setTimestamp();
  await interaction.reply({ embeds: [embed] });
};
