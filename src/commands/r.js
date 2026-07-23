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
    .setName("r")
    .setDescription("Roll a saved roll")
    .addStringOption((opt) =>
      opt
        .setName("name")
        .setDescription("The name of the saved roll")
        .setRequired(true),
    )
    .addStringOption((opt) =>
      opt
        .setName("message")
        .setDescription('Optional free text, e.g., "battle axe swing"')
        .setRequired(false),
    ),

  async execute(interaction) {
    const name = interaction.options.getString("name");
    const flavor = interaction.options.getString("message");

    const expression = await db.getRoll(
      interaction.guildId,
      interaction.user.id,
      interaction.channelId,
      name,
    );
    if (!expression) {
      await interaction.reply({
        content: `You don't have a saved roll with that name: **${name}**. Check your saved rolls with: \`/myrolls\``,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const { total, breakdown, groups } = parseAndRoll(expression);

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
      label: name,
      flavor,
      expression,
      breakdown,
      total,
      status,
      showTotal: config ? config.show_total !== 0 : true,
    });

    await interaction.reply({ embeds: [embed] });
  },
};
