"use strict";

const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const db = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("myrolls")
    .setDescription("List your saved rolls"),

  async execute(interaction) {
    const rows = await db.listRolls(
      interaction.guildId,
      interaction.user.id,
      interaction.channelId,
    );
    if (!rows.length) {
      await interaction.reply({
        content: "You don't have any saved rolls. Use: `/save name expression`",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const lines = rows.map((r) => `**${r.name}** → \`${r.expression}\``);
    await interaction.reply({
      content: "📋 Your saved rolls:\n" + lines.join("\n"),
      flags: MessageFlags.Ephemeral,
    });
  },
};
