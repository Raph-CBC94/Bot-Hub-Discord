import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, type ChatInputCommandInteraction } from "discord.js";
import { db, guildConfigsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("rules")
  .setDescription("Gestion du reglement du serveur")
  .addSubcommand((s) =>
    s.setName("afficher")
      .setDescription("Afficher le reglement dans ce salon")
  )
  .addSubcommand((s) =>
    s.setName("definir")
      .setDescription("Definir le message de reglement")
      .addStringOption((o) => o.setName("message").setDescription("Le texte du reglement").setRequired(true))
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const sub = interaction.options.getSubcommand();

  if (sub === "afficher") {
    const [config] = await db
      .select()
      .from(guildConfigsTable)
      .where(eq(guildConfigsTable.guildId, interaction.guildId!));

    const rulesText = config?.rulesMessage ?? "Aucun reglement defini. Utilisez `/rules definir` pour en creer un.";

    const embed = new EmbedBuilder()
      .setTitle(`Reglement de ${interaction.guild?.name}`)
      .setDescription(rulesText)
      .setColor(0x5865f2)
      .setThumbnail(interaction.guild?.iconURL() ?? null)
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  } else if (sub === "definir") {
    const message = interaction.options.getString("message", true);

    await db
      .insert(guildConfigsTable)
      .values({ guildId: interaction.guildId!, rulesMessage: message })
      .onConflictDoUpdate({
        target: guildConfigsTable.guildId,
        set: { rulesMessage: message, updatedAt: new Date() },
      });

    await interaction.reply({
      content: "Reglement mis a jour ! Utilisez `/rules afficher` pour l'afficher.",
      ephemeral: true,
    });
  }
};
