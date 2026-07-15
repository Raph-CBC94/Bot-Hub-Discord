import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

// Active games: userId -> { number, attempts, channelId }
const activeGames = new Map<string, { number: number; attempts: number; channelId: string }>();

export const data = new SlashCommandBuilder()
  .setName("guess")
  .setDescription("Jeu: devine le nombre entre 1 et 100")
  .addSubcommand((s) => s.setName("start").setDescription("Demarrer une nouvelle partie"))
  .addSubcommand((s) =>
    s.setName("play")
      .setDescription("Faire une tentative")
      .addIntegerOption((o) => o.setName("nombre").setDescription("Ton nombre").setRequired(true).setMinValue(1).setMaxValue(100))
  )
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const sub = interaction.options.getSubcommand();
  const userId = interaction.user.id;

  if (sub === "start") {
    const number = Math.floor(Math.random() * 100) + 1;
    activeGames.set(userId, { number, attempts: 0, channelId: interaction.channelId });
    const embed = new EmbedBuilder()
      .setTitle("Devine le nombre !")
      .setDescription("J'ai choisi un nombre entre **1** et **100**.\nUtilise `/guess play` pour faire une tentative !")
      .setColor(0x5865f2);
    await interaction.reply({ embeds: [embed] });
  } else if (sub === "play") {
    const game = activeGames.get(userId);
    if (!game) {
      await interaction.reply({ content: "Aucune partie en cours. Lance `/guess start` d'abord.", ephemeral: true });
      return;
    }
    const guess = interaction.options.getInteger("nombre", true);
    game.attempts++;

    if (guess === game.number) {
      activeGames.delete(userId);
      const embed = new EmbedBuilder()
        .setTitle("Bravo !")
        .setDescription(`Tu as trouve le nombre **${game.number}** en **${game.attempts}** tentative(s) !`)
        .setColor(0x00cc44);
      await interaction.reply({ embeds: [embed] });
    } else {
      const hint = guess < game.number ? "C'est plus grand !" : "C'est plus petit !";
      const embed = new EmbedBuilder()
        .setTitle("Pas encore...")
        .setDescription(`**${guess}** - ${hint}\nTentatives: **${game.attempts}**`)
        .setColor(0xff8800);
      await interaction.reply({ embeds: [embed] });
    }
  }
};
