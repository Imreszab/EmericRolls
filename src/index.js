"use strict";

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const {
  Client,
  GatewayIntentBits,
  Collection,
  MessageFlags,
} = require("discord.js");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection();

const commandsDir = path.join(__dirname, "commands");
for (const file of fs
  .readdirSync(commandsDir)
  .filter((f) => f.endsWith(".js"))) {
  const command = require(path.join(commandsDir, file));
  client.commands.set(command.data.name, command);
}

client.once("clientReady", () => {
  console.log(`Bejelentkezve mint ${client.user.tag}.`);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`Error at ${interaction.commandName}:`, err);
    const payload = {
      content: "⚠️ There was an unexpected error while executing this command.",
      flags: MessageFlags.Ephemeral,
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(payload);
    } else {
      await interaction.reply(payload);
    }
  }
});

client.on("channelDelete", async (channel) => {
  await db.deleteAllForChannel(channel.guildId, channel.id);
});

client.login(process.env.DISCORD_TOKEN);
