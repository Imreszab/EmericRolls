"use strict";

const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const db = require("../db");

const TYPE_CHOICES = [
  { name: "natural (e.g., natural 20)", value: "natural" },
  { name: "pool (e.g., 2+ rolls of6-os)", value: "pool" },
  { name: "total (e.g., total >= 12)", value: "total" },
];

function validateValue(type, value) {
  if (type === "natural") {
    return /^\d+$/.test(value)
      ? null
      : 'for "natural" type, the value must be a single number, e.g., `20`.';
  }
  if (type === "pool") {
    return /^\d+:\d+$/.test(value)
      ? null
      : 'for "pool" type, the value must be in the format `dice:count`, e.g., `6:2` (2+ rolls of 6).';
  }
  if (type === "total") {
    return /^(>=|<=|=|>|<)\d+$/.test(value)
      ? null
      : 'for "total" type, the value must be in the format `>=12` or `<=3`.';
  }
  return "Unknown type.";
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("critconfig")
    .setDescription(
      "Configure what counts as a critical or fumble roll in this channel",
    )
    .addSubcommand((sub) =>
      sub
        .setName("crit")
        .setDescription(
          "Configure what counts as a critical roll in this channel",
        )
        .addStringOption((opt) =>
          opt
            .setName("type")
            .setDescription("Condition type")
            .setRequired(true)
            .addChoices(...TYPE_CHOICES),
        )
        .addStringOption((opt) =>
          opt
            .setName("value")
            .setDescription("Condition value, see type-specific documentation")
            .setRequired(true),
        ),
    )
    .addSubcommand((sub) =>
      sub
        .setName("fumble")
        .setDescription(
          "Configure what counts as a fumble roll in this channel",
        )
        .addStringOption((opt) =>
          opt
            .setName("type")
            .setDescription("Condition type")
            .setRequired(true)
            .addChoices(...TYPE_CHOICES),
        )
        .addStringOption((opt) =>
          opt
            .setName("value")
            .setDescription("Condition value, see type-specific documentation")
            .setRequired(true),
        ),
    )
    .addSubcommand((sub) =>
      sub
        .setName("show")
        .setDescription("Show the current critical/fumble configuration"),
    )
    .addSubcommand((sub) =>
      sub
        .setName("reset")
        .setDescription(
          "Reset the critical/fumble configuration in this channel",
        ),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === "crit" || sub === "fumble") {
      const type = interaction.options.getString("type");
      const value = interaction.options.getString("value");
      const error = validateValue(type, value);
      if (error) {
        await interaction.reply({
          content: `⚠️ ${error}`,
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
      const fields =
        sub === "crit"
          ? { crit_type: type, crit_value: value }
          : { fumble_type: type, fumble_value: value };
      await db.upsertChannelConfig(
        interaction.guildId,
        interaction.channelId,
        fields,
      );
      await interaction.reply(
        `✅ ${sub === "crit" ? "Critical" : "Fumble"} condition configured: \`${type}: ${value}\``,
      );
      return;
    }

    if (sub === "show") {
      const config = await db.getChannelConfig(
        interaction.guildId,
        interaction.channelId,
      );
      if (!config || (!config.crit_type && !config.fumble_type)) {
        await interaction.reply({
          content:
            "There is no critical/fumble condition configured in this channel.",
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
      const lines = [];
      if (config.crit_type)
        lines.push(`Critical: \`${config.crit_type}: ${config.crit_value}\``);
      if (config.fumble_type)
        lines.push(`Fumble: \`${config.fumble_type}: ${config.fumble_value}\``);
      await interaction.reply({
        content: lines.join("\n"),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (sub === "reset") {
      await db.upsertChannelConfig(interaction.guildId, interaction.channelId, {
        crit_type: null,
        crit_value: null,
        fumble_type: null,
        fumble_value: null,
      });
      await interaction.reply(
        "✅ Critical/fumble configuration reset in this channel.",
      );
    }
  },
};
