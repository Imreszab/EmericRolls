-- EmericRolls db schema

CREATE DATABASE IF NOT EXISTS emericrolls CHARACTER SET utf8mb4;
USE emericrolls;

-- Saved rolls: guild_id + user_id + channel_id + name = unique
CREATE TABLE IF NOT EXISTS saved_rolls (
    guild_id VARCHAR(32) NOT NULL,
    user_id VARCHAR(32) NOT NULL,
    channel_id VARCHAR(32) NOT NULL,
    name VARCHAR(64) NOT NULL,
    expression VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (guild_id, user_id, channel_id, name)
);

-- Character names: guild_id + user_id + channel_id = unique
CREATE TABLE IF NOT EXISTS characters (
    guild_id VARCHAR(32) NOT NULL,
    user_id VARCHAR(32) NOT NULL,
    channel_id VARCHAR(32) NOT NULL,
    character_name VARCHAR(64) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (guild_id, user_id, channel_id)
);

-- Channel config: guild_id + channel_id = unique
CREATE TABLE IF NOT EXISTS channel_config (
    guild_id VARCHAR(32) NOT NULL,
    channel_id VARCHAR(32) NOT NULL,
    allowed_dice VARCHAR(128) DEFAULT NULL,
    crit_type VARCHAR(16) DEFAULT NULL,
    crit_value VARCHAR(32) DEFAULT NULL,
    fumble_type VARCHAR(16) DEFAULT NULL,
    fumble_value VARCHAR(32) DEFAULT NULL,
    show_total TINYINT(1) DEFAULT 1,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (guild_id, channel_id)
);
