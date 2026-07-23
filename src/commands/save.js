"use strict";

const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { parseAndRoll } = require("../dice");
const db = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("save")
    .setDescription("Save a roll under your name")
    .addStringOption((opt) =>
      opt
        .setName("name")
        .setDescription("Short name, e.g., Attack")
        .setRequired(true),
    )
    .addStringOption((opt) =>
      opt
        .setName("expression")
        .setDescription("e.g., 1d20+5")
        .setRequired(true),
    ),

  async execute(interaction) {
    const name = interaction.options.getString("name");
    const expression = interaction.options.getString("expression");

    try {
      parseAndRoll(expression); // validáció
    } catch (e) {
      await interaction.reply({
        content: `⚠️ ${e.message}`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await db.saveRoll(
      interaction.guildId,
      interaction.user.id,
      interaction.channelId,
      name,
      expression,
    );
    await interaction.reply({
      content: `✅ Saved: **${name}** → \`${expression}\` (only visible to you)`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
