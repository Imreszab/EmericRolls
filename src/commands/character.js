"use strict";

const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const db = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("character")
    .setDescription("Set/View your character name")
    .addSubcommand((sub) =>
      sub
        .setName("set")
        .setDescription("Set your character name for this server")
        .addStringOption((opt) =>
          opt
            .setName("name")
            .setDescription("Character name")
            .setRequired(true),
        ),
    )
    .addSubcommand((sub) =>
      sub.setName("show").setDescription("Show your current character name"),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === "set") {
      const name = interaction.options.getString("name");
      await db.setCharacter(
        interaction.guildId,
        interaction.user.id,
        interaction.channelId,
        name,
      );
      await interaction.reply({
        content: `✅ Your character name is now: **${name}**`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (sub === "show") {
      const name = await db.getCharacter(
        interaction.guildId,
        interaction.user.id,
        interaction.channelId,
      );
      await interaction.reply({
        content: name
          ? `Your current character name is: **${name}**`
          : "You don't have a character name set. Use `/character set` to set one.",
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
