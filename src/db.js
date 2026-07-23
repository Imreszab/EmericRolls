"use strict";

const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

// ---------- saved_rolls ----------

async function saveRoll(guildId, userId, channelId, name, expression) {
  await pool.execute(
    `INSERT INTO saved_rolls (guild_id, user_id, channel_id, name, expression)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE expression = VALUES(expression)`,
    [guildId, userId, channelId, name.toLowerCase(), expression],
  );
}

async function getRoll(guildId, userId, channelId, name) {
  const [rows] = await pool.execute(
    "SELECT expression FROM saved_rolls WHERE guild_id=? AND user_id=? AND channel_id=? AND name=?",
    [guildId, userId, channelId, name.toLowerCase()],
  );
  return rows.length ? rows[0].expression : null;
}

async function listRolls(guildId, userId, channelId) {
  const [rows] = await pool.execute(
    "SELECT name, expression FROM saved_rolls WHERE guild_id=? AND user_id=? AND channel_id=? ORDER BY name",
    [guildId, userId, channelId],
  );
  return rows;
}

async function deleteRoll(guildId, userId, channelId, name) {
  const [result] = await pool.execute(
    "DELETE FROM saved_rolls WHERE guild_id=? AND user_id=? AND channel_id=? AND name=?",
    [guildId, userId, channelId, name.toLowerCase()],
  );
  return result.affectedRows > 0;
}

// ---------- characters ----------

async function setCharacter(guildId, userId, channelId, characterName) {
  await pool.execute(
    `INSERT INTO characters (guild_id, user_id, channel_id, character_name)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE character_name = VALUES(character_name)`,
    [guildId, userId, channelId, characterName],
  );
}

async function getCharacter(guildId, userId, channelId) {
  const [rows] = await pool.execute(
    "SELECT character_name FROM characters WHERE guild_id=? AND user_id=? AND channel_id=?",
    [guildId, userId, channelId],
  );
  return rows.length ? rows[0].character_name : null;
}

// ---------- channel_config ----------

async function getChannelConfig(guildId, channelId) {
  const [rows] = await pool.execute(
    "SELECT * FROM channel_config WHERE guild_id=? AND channel_id=?",
    [guildId, channelId],
  );
  return rows.length ? rows[0] : null;
}

async function upsertChannelConfig(guildId, channelId, fields) {
  const existing = await getChannelConfig(guildId, channelId);
  const merged = {
    allowed_dice: existing ? existing.allowed_dice : null,
    crit_type: existing ? existing.crit_type : null,
    crit_value: existing ? existing.crit_value : null,
    fumble_type: existing ? existing.fumble_type : null,
    fumble_value: existing ? existing.fumble_value : null,
    show_total: existing ? existing.show_total : null,
    ...fields,
  };
  await pool.execute(
    `INSERT INTO channel_config (guild_id, channel_id, allowed_dice, crit_type, crit_value, fumble_type, fumble_value, show_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       allowed_dice = VALUES(allowed_dice),
       crit_type = VALUES(crit_type),
       crit_value = VALUES(crit_value),
       fumble_type = VALUES(fumble_type),
       fumble_value = VALUES(fumble_value),
       show_total = VALUES(show_total)`,
    [
      guildId,
      channelId,
      merged.allowed_dice,
      merged.crit_type,
      merged.crit_value,
      merged.fumble_type,
      merged.fumble_value,
      merged.show_total,
    ],
  );
}

async function resetChannelConfig(guildId, channelId) {
  await pool.execute(
    "DELETE FROM channel_config WHERE guild_id=? AND channel_id=?",
    [guildId, channelId],
  );
}

async function deleteAllForChannel(guildId, channelId) {
  await pool.execute(
    "DELETE FROM saved_rolls WHERE guild_id=? AND channel_id=?",
    [guildId, channelId],
  );
  await pool.execute(
    "DELETE FROM characters WHERE guild_id=? AND channel_id=?",
    [guildId, channelId],
  );
  await pool.execute(
    "DELETE FROM channel_config WHERE guild_id=? AND channel_id=?",
    [guildId, channelId],
  );
}

module.exports = {
  pool,
  saveRoll,
  getRoll,
  listRolls,
  deleteRoll,
  setCharacter,
  getCharacter,
  getChannelConfig,
  upsertChannelConfig,
  resetChannelConfig,
  deleteAllForChannel,
};
