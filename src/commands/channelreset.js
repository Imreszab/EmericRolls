"use strict";

const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const db = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("channelreset")
    .setDescription(
      "Delete all saved rolls, characters, and channel configuration for this channel",
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    const confirmButton = new ButtonBuilder()
      .setCustomId("channelreset_confirm")
      .setLabel("Yes, delete all")
      .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
      .setCustomId("channelreset_cancel")
      .setLabel("Cancel")
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(
      confirmButton,
      cancelButton,
    );

    const response = await interaction.reply({
      content:
        "⚠️ **Are you sure you want to delete everything** in this channel (saved rolls, characters, configurations)? This cannot be undone.",
      components: [row],
      withResponse: true,
    });

    let confirmation;
    try {
      confirmation = await response.resource.message.awaitMessageComponent({
        filter: (i) => i.user.id === interaction.user.id,
        time: 15000,
      });
    } catch {
      await interaction.editReply({
        content: "⌛ No response received, deletion cancelled.",
        components: [],
      });
      return;
    }

    if (confirmation.customId === "channelreset_confirm") {
      await db.deleteAllForChannel(interaction.guildId, interaction.channelId);
      await confirmation.update({
        content: "🗑️ All saved data has been deleted from this channel.",
        components: [],
      });
    } else {
      await confirmation.update({
        content: " deletion cancelled.",
        components: [],
      });
    }
  },
};
