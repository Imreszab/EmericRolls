"use strict";

const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const db = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("diceconfig")
    .setDescription("Configure allowed dice in this channel")
    .addSubcommand((sub) =>
      sub
        .setName("set")
        .setDescription("Only allow these dice to be rolled here, e.g., 6,8")
        .addStringOption((opt) =>
          opt
            .setName("dice")
            .setDescription("Comma-separated dice faces, e.g., 6,8")
            .setRequired(true),
        )
        .addStringOption((opt) =>
          opt
            .setName("total")
            .setDescription("show total of rolls in the channel (true/false)")
            .setRequired(false),
        ),
    )
    .addSubcommand((sub) =>
      sub.setName("show").setDescription("Show the current configuration"),
    )
    .addSubcommand((sub) =>
      sub
        .setName("reset")
        .setDescription(
          "Reset the dice restrictions, all dice will be allowed",
        ),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === "set") {
      const raw = interaction.options.getString("dice");
      const cleaned = raw
        .split(",")
        .map((s) => s.trim().replace(/^d/i, ""))
        .filter((s) => /^\d+$/.test(s))
        .join(",");
      if (!cleaned) {
        await interaction.reply({
          content: "⚠️ Failed to parse the dice list. Example: `6,8`",
          flags: MessageFlags.Ephemeral,
        });
        return;
      }

      const totalInput = interaction.options.getString("total");
      const showTotal = totalInput?.toLowerCase() === "true" ? 1 : 0;

      await db.upsertChannelConfig(interaction.guildId, interaction.channelId, {
        allowed_dice: cleaned,
        show_total: showTotal,
      });
      await interaction.reply(
        `✅ From now on, only these dice are allowed in this channel: ${cleaned
          .split(",")
          .map((s) => `d${s}`)
          .join(", ")} \n` +
          `Total display: ${showTotal ? "enabled" : "disabled"}`,
      );
      return;
    }

    if (sub === "show") {
      const config = await db.getChannelConfig(
        interaction.guildId,
        interaction.channelId,
      );
      const showTotalText = config.show_total ? "enabled" : "disabled";
      if (!config || !config.allowed_dice) {
        await interaction.reply({
          content: `There are no dice restrictions in this channel — all dice are allowed. \nTotal display: ${showTotalText}`,
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
      await interaction.reply({
        content: `Allowed dice: ${config.allowed_dice
          .split(",")
          .map((s) => `d${s}`)
          .join(", ")} \nTotal display: ${showTotalText}`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (sub === "reset") {
      await db.upsertChannelConfig(interaction.guildId, interaction.channelId, {
        allowed_dice: null,
        show_total: 1,
      });
      await interaction.reply(
        "✅ Dice restrictions have been reset — all dice are now allowed in this channel.",
      );
    }
  },
};
