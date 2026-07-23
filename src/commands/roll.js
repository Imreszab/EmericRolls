"use strict";

const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const {
  parseAndRoll,
  checkAllowedDice,
  evaluateCondition,
} = require("../dice");
const { buildRollEmbed } = require("../embeds");
const db = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("roll")
    .setDescription("Roll dice with an expression, e.g., 2d6+3")
    .addStringOption((opt) =>
      opt
        .setName("expression")
        .setDescription("e.g., 1d20+5, 2d6+1d4-2")
        .setRequired(true),
    ),

  async execute(interaction) {
    const expression = interaction.options.getString("expression");
    let total, breakdown, groups;
    try {
      ({ total, breakdown, groups } = parseAndRoll(expression));
    } catch (e) {
      await interaction.reply({
        content: `⚠️ ${e.message}`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const config = await db.getChannelConfig(
      interaction.guildId,
      interaction.channelId,
    );
    if (config) {
      const allowedCheck = checkAllowedDice(groups, config.allowed_dice);
      if (!allowedCheck.ok) {
        await interaction.reply({
          content: `⚠️ ${allowedCheck.message}`,
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
    }

    let status = null;
    if (
      config?.crit_type &&
      evaluateCondition(
        { type: config.crit_type, value: config.crit_value },
        groups,
        total,
      )
    ) {
      status = "crit";
    } else if (
      config?.fumble_type &&
      evaluateCondition(
        { type: config.fumble_type, value: config.fumble_value },
        groups,
        total,
      )
    ) {
      status = "fumble";
    }

    const characterName = await db.getCharacter(
      interaction.guildId,
      interaction.user.id,
      interaction.channelId,
    );
    const embed = buildRollEmbed({
      displayName: interaction.user.displayName || interaction.user.username,
      characterName,
      label: null,
      flavor: null,
      expression,
      breakdown,
      total,
      status,
      showTotal: config ? config.show_total !== 0 : true,
    });

    await interaction.reply({ embeds: [embed] });
  },
};
