"use strict";

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { REST, Routes } = require("discord.js");

const commands = [];
const commandsDir = path.join(__dirname, "commands");
for (const file of fs
  .readdirSync(commandsDir)
  .filter((f) => f.endsWith(".js"))) {
  const command = require(path.join(commandsDir, file));
  commands.push(command.data.toJSON());
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`${commands.length} Registering slash commands globally...`);
    await rest.put(Routes.applicationCommands(process.env.APP_ID), {
      body: commands,
    });
    console.log(
      "Slash commands registered successfully (globally, propagation may take up to 1 hour).",
    );
  } catch (err) {
    console.error(err);
  }
})();
