import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, TextChannel, type ChatInputCommandInteraction } from "discord.js";
import { db, giveawaysTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import type { Command } from "../../bot";

export const data = new SlashCommandBuilder()
  .setName("giveaway")
  .setDescription("Gestion des giveaways")
  .addSubcommand((s) =>
    s.setName("creer")
      .setDescription("Creer un nouveau giveaway")
      .addStringOption((o) => o.setName("prix").setDescription("Le prix a gagner").setRequired(true))
      .addIntegerOption((o) => o.setName("duree").setDescription("Duree en minutes").setRequired(true).setMinValue(1))
      .addIntegerOption((o) => o.setName("gagnants").setDescription("Nombre de gagnants").setRequired(true).setMinValue(1).setMaxValue(10))
  )
  .addSubcommand((s) =>
    s.setName("terminer")
      .setDescription("Terminer un giveaway")
      .addStringOption((o) => o.setName("id").setDescription("ID du message du giveaway").setRequired(true))
  )
  .addSubcommand((s) =>
    s.setName("reroll")
      .setDescription("Relancer le tirage d'un giveaway")
      .addStringOption((o) => o.setName("id").setDescription("ID du message du giveaway").setRequired(true))
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .toJSON();

export const execute: Command["execute"] = async (interaction: ChatInputCommandInteraction) => {
  const sub = interaction.options.getSubcommand();

  if (sub === "creer") {
    const prize = interaction.options.getString("prix", true);
    const minutes = interaction.options.getInteger("duree", true);
    const winnerCount = interaction.options.getInteger("gagnants", true);
    const endsAt = new Date(Date.now() + minutes * 60 * 1000);

    const embed = new EmbedBuilder()
      .setTitle("GIVEAWAY")
      .setDescription(`**Prix:** ${prize}\n**Gagnants:** ${winnerCount}\n**Fin:** <t:${Math.floor(endsAt.getTime() / 1000)}:R>\n**Organise par:** ${interaction.user}`)
      .setColor(0x5865f2)
      .setFooter({ text: `${winnerCount} gagnant(s) | Reagis avec 🎉` })
      .setTimestamp(endsAt);

    const msg = await (interaction.channel as TextChannel).send({ embeds: [embed] });
    await msg.react("🎉");

    await db.insert(giveawaysTable).values({
      guildId: interaction.guildId!,
      channelId: interaction.channelId,
      messageId: msg.id,
      prize,
      winnerCount,
      hostId: interaction.user.id,
      hostTag: interaction.user.tag,
      endsAt,
      status: "active",
    });

    await interaction.reply({ content: "Giveaway cree !", ephemeral: true });
  } else if (sub === "terminer") {
    const msgId = interaction.options.getString("id", true);
    const [giveaway] = await db
      .select()
      .from(giveawaysTable)
      .where(and(eq(giveawaysTable.messageId, msgId), eq(giveawaysTable.guildId, interaction.guildId!)));

    if (!giveaway) {
      await interaction.reply({ content: "Giveaway introuvable.", ephemeral: true });
      return;
    }

    const ch = interaction.channel as TextChannel;
    const msg = await ch.messages.fetch(msgId).catch(() => null);
    if (!msg) {
      await interaction.reply({ content: "Message introuvable.", ephemeral: true });
      return;
    }

    const reaction = msg.reactions.cache.get("🎉");
    const users = reaction ? await reaction.users.fetch() : null;
    const eligible = users ? [...users.values()].filter((u) => !u.bot) : [];
    const shuffled = eligible.sort(() => Math.random() - 0.5);
    const winners = shuffled.slice(0, giveaway.winnerCount);

    await db.update(giveawaysTable)
      .set({ status: "ended", winnerIds: winners.map((u) => u.id).join(",") })
      .where(eq(giveawaysTable.id, giveaway.id));

    if (winners.length > 0) {
      await ch.send(
        `Felicitations aux gagnants: ${winners.map((u) => `<@${u.id}>`).join(", ")} pour **${giveaway.prize}** !`
      );
    } else {
      await ch.send("Personne n'a participe au giveaway.");
    }
    await interaction.reply({ content: "Giveaway termine !", ephemeral: true });
  } else if (sub === "reroll") {
    const msgId = interaction.options.getString("id", true);
    const [giveaway] = await db
      .select()
      .from(giveawaysTable)
      .where(and(eq(giveawaysTable.messageId, msgId), eq(giveawaysTable.guildId, interaction.guildId!)));

    if (!giveaway) {
      await interaction.reply({ content: "Giveaway introuvable.", ephemeral: true });
      return;
    }

    const ch2 = interaction.channel as TextChannel;
    const msg2 = await ch2.messages.fetch(msgId).catch(() => null);
    if (!msg2) {
      await interaction.reply({ content: "Message introuvable.", ephemeral: true });
      return;
    }

    const reaction2 = msg2.reactions.cache.get("🎉");
    const users2 = reaction2 ? await reaction2.users.fetch() : null;
    const eligible2 = users2 ? [...users2.values()].filter((u) => !u.bot) : [];
    const shuffled2 = eligible2.sort(() => Math.random() - 0.5);
    const winners2 = shuffled2.slice(0, giveaway.winnerCount);

    if (winners2.length > 0) {
      await ch2.send(
        `Nouveau tirage ! Felicitations: ${winners2.map((u) => `<@${u.id}>`).join(", ")} pour **${giveaway.prize}** !`
      );
    }
    await interaction.reply({ content: "Reroll effectue !", ephemeral: true });
  }
};
