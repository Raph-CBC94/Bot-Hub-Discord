import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("help")
  .setDescription("Afficher toutes les commandes disponibles")
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const embed = new EmbedBuilder()
    .setTitle("Aide - Toutes les commandes")
    .setDescription("Voici la liste des commandes disponibles :")
    .addFields(
      {
        name: "Moderation",
        value: [
          "`/ban` - Bannir un membre",
          "`/kick` - Expulser un membre",
          "`/mute` - Mettre en sourdine",
          "`/unmute` - Retirer la sourdine",
          "`/warn` - Avertir un membre",
          "`/clear` - Supprimer des messages",
          "`/slowmode` - Mode lent",
          "`/lock` - Verrouiller un salon",
          "`/userinfo` - Infos sur un membre",
        ].join("\n"),
        inline: false,
      },
      {
        name: "Giveaways",
        value: [
          "`/giveaway creer` - Creer un giveaway",
          "`/giveaway terminer` - Terminer un giveaway",
          "`/giveaway reroll` - Relancer le tirage",
        ].join("\n"),
        inline: false,
      },
      {
        name: "Animations & Divers",
        value: [
          "`/poll` - Creer un sondage",
          "`/announce` - Faire une annonce",
          "`/embed` - Envoyer un embed",
          "`/rules afficher` - Afficher le reglement",
          "`/rules definir` - Definir le reglement",
        ].join("\n"),
        inline: false,
      },
      {
        name: "Jeux",
        value: [
          "`/rps` - Pierre-Papier-Ciseaux",
          "`/guess start` - Devine le nombre",
          "`/guess play` - Faire une tentative",
          "`/trivia question` - Question trivia",
          "`/trivia repondre` - Repondre au trivia",
        ].join("\n"),
        inline: false,
      },
      {
        name: "Utilitaires",
        value: [
          "`/ping` - Latence du bot",
          "`/serverinfo` - Infos du serveur",
          "`/help` - Afficher l'aide",
        ].join("\n"),
        inline: false,
      },
    )
    .setColor(0x5865f2)
    .setFooter({ text: "Dashboard disponible sur le panel web" })
    .setTimestamp();
  await interaction.reply({ embeds: [embed], ephemeral: true });
};
