import { SlashCommandBuilder, EmbedBuilder, type ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../../bot";

const QUESTIONS = [
  { q: "Quelle est la capitale de la France ?", a: "paris", choices: ["Paris", "Lyon", "Marseille", "Bordeaux"] },
  { q: "Combien de jours a une annee bissextile ?", a: "366", choices: ["365", "366", "364", "367"] },
  { q: "Quel est le plus grand ocean du monde ?", a: "pacifique", choices: ["Atlantique", "Indien", "Pacifique", "Arctique"] },
  { q: "Combien de cordes a une guitare classique ?", a: "6", choices: ["4", "5", "6", "7"] },
  { q: "Quelle planete est la plus proche du Soleil ?", a: "mercure", choices: ["Venus", "Mars", "Mercure", "Terre"] },
  { q: "Qui a peint la Joconde ?", a: "leonard de vinci", choices: ["Michel-Ange", "Leonard de Vinci", "Raphael", "Botticelli"] },
  { q: "En quelle annee a eu lieu la Revolution francaise ?", a: "1789", choices: ["1776", "1789", "1804", "1815"] },
  { q: "Quel est le symbole chimique de l'or ?", a: "au", choices: ["Or", "Go", "Au", "Ag"] },
  { q: "Combien de joueurs dans une equipe de football ?", a: "11", choices: ["9", "10", "11", "12"] },
  { q: "Quel langage a cree JavaScript ?", a: "brendan eich", choices: ["Bill Gates", "Linus Torvalds", "Brendan Eich", "James Gosling"] },
];

const activeTrivia = new Map<string, { question: typeof QUESTIONS[number]; answered: boolean }>();

export const data = new SlashCommandBuilder()
  .setName("trivia")
  .setDescription("Repondre a une question de culture generale")
  .addSubcommand((s) => s.setName("question").setDescription("Obtenir une nouvelle question"))
  .addSubcommand((s) =>
    s.setName("repondre")
      .setDescription("Repondre a la question en cours")
      .addStringOption((o) => o.setName("reponse").setDescription("Ta reponse").setRequired(true))
  )
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const sub = interaction.options.getSubcommand();
  const userId = interaction.user.id;

  if (sub === "question") {
    const question = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    activeTrivia.set(userId, { question, answered: false });

    const shuffled = [...question.choices].sort(() => Math.random() - 0.5);
    const embed = new EmbedBuilder()
      .setTitle("Trivia")
      .setDescription(`**${question.q}**\n\n${shuffled.map((c, i) => `${i + 1}. ${c}`).join("\n")}`)
      .setColor(0x5865f2)
      .setFooter({ text: "Utilise /trivia repondre pour repondre !" });
    await interaction.reply({ embeds: [embed] });
  } else if (sub === "repondre") {
    const game = activeTrivia.get(userId);
    if (!game || game.answered) {
      await interaction.reply({ content: "Pas de question en cours. Utilise `/trivia question`.", ephemeral: true });
      return;
    }
    const answer = interaction.options.getString("reponse", true).toLowerCase().trim();
    game.answered = true;

    if (answer === game.question.a) {
      const embed = new EmbedBuilder()
        .setTitle("Bonne reponse !")
        .setDescription(`Correct ! La reponse etait bien **${game.question.choices.find(c => c.toLowerCase() === game.question.a) ?? game.question.a}**.`)
        .setColor(0x00cc44);
      await interaction.reply({ embeds: [embed] });
    } else {
      const embed = new EmbedBuilder()
        .setTitle("Mauvaise reponse !")
        .setDescription(`La bonne reponse etait **${game.question.choices.find(c => c.toLowerCase() === game.question.a) ?? game.question.a}**.`)
        .setColor(0xff4444);
      await interaction.reply({ embeds: [embed] });
    }
  }
};
