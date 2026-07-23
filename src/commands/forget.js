"use strict";

const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const db = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("forget")
    .setDescription("Remove a saved roll")
    .addStringOption((opt) =>
      opt
        .setName("name")
        .setDescription("The name of the saved roll")
        .setRequired(true),
    ),

  async execute(interaction) {
    const name = interaction.options.getString("name");
    const ok = await db.deleteRoll(
      interaction.guildId,
      interaction.user.id,
      interaction.channelId,
      name,
    );
    await interaction.reply({
      content: ok
        ? `🗑️ Removed: **${name}**`
        : `You don't have a saved roll with that name: **${name}**`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
