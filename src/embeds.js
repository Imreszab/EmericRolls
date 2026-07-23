"use strict";

const { EmbedBuilder } = require("discord.js");

const COLOR_NORMAL = 0x5865f2;
const COLOR_CRIT = 0xf1c40f;
const COLOR_FUMBLE = 0xed4245;

// options:
//   displayName   - Discord name of the user who rolled
//   characterName - optional Character name of the user who rolled
//   label         - name of the roll, e.g., "Fireball" or null if /roll was used
//   flavor        - optional free-form text (e.g., "axe chop") or null
//   expression    - the dice expression that was rolled, e.g., "2d6+3"
//   breakdown     - a string showing the breakdown of the roll, e.g., "2d6: 4 + 5 + 3"
//   total         - the total of the roll, e.g., 12
//   status        - 'crit' | 'fumble' | null
//   showTotal     - boolean, hogy a total mező megjelenjen-e
function buildRollEmbed({
  displayName,
  characterName,
  label,
  flavor,
  expression,
  breakdown,
  total,
  status,
  showTotal,
}) {
  const titleParts = [characterName || displayName];
  if (label) titleParts.push(label);
  let title = `🎲 ${titleParts.join(" — ")}`;

  const embed = new EmbedBuilder().setTitle(title);

  if (status === "crit") {
    embed.setColor(COLOR_CRIT).setDescription("🔥 **CRITICAL!!!**");
  } else if (status === "fumble") {
    embed.setColor(COLOR_FUMBLE).setDescription("💀 **FUMBLE!!!**");
  } else {
    embed.setColor(COLOR_NORMAL);
  }

  if (flavor) {
    embed.addFields({ name: "\u200b", value: `*${flavor}*` });
  }
  if (characterName) {
    embed.setFooter({ text: `Player: ${displayName}` });
  }

  const fields = [
    { name: "Expression", value: `\`${expression}\``, inline: true },
    { name: "Details", value: breakdown, inline: false },
  ];

  if (showTotal) {
    fields.push({ name: "Total", value: `**${total}**`, inline: true });
  }

  embed.addFields(...fields);

  return embed;
}

module.exports = { buildRollEmbed };
