# EmericRolls

Discord dice roller / TTRPG helper bot built with JavaScript, discord.js, and MySQL.

## Slash Commands

### Roll commands

- `/roll <expression>` — Roll dice using an expression.
  - Example: `/roll 2d6+3`
- `/r <saved-name> [message]` — Use a saved roll and optionally add a message.
  - Example: `/r Attack Axe Swing`

### Saved rolls

- `/save <name> <expression>` — Save a roll by name.
  - Example: `/save Attack 1d20+5`
- `/myrolls` — List your saved rolls.
- `/forget <name>` — Delete a saved roll.
  - Example: `/forget Attack`

### Character commands

- `/character set <name>` — Set your character name for rolls.
  - Example: `/character set Hrotgar`
- `/character show` — Show your current character name.

### Dice configuration

- `/diceconfig set <values>` — Set allowed dice for the channel.
  - Example: `/diceconfig set 6,8`
- `/diceconfig show` — Show the current dice config.
- `/diceconfig reset` — Delete the channel dice config.

### Critical / fumble configuration

- `/critconfig crit natural <value>` — Set a natural roll critical value.
  - Example: `/critconfig crit natural 20`
- `/critconfig crit pool <pool>` — Set a pool-style critical value.
  - Example: `/critconfig crit pool 6:2`
- `/critconfig crit total <comparison> <value>` — Set a total-value critical threshold.
  - Example: `/critconfig crit total >= 12`
- `/critconfig fumble ...` — Configure fumble rules similarly.
- `/critconfig show` — Show current crit/fumble settings for the channel.
- `/critconfig reset` — Reset crit/fumble settings for the channel.

## Expression format

- Supported examples:
  - `2d6+1d4-1`
  - `3d4`

## Installation

1. Create a MySQL database.
2. Run `schema.sql`.
3. Create a bot on Discord.
4. Set up the project.
5. Run `npm install`.
6. Rename `.env.example` to `.env`.
7. Fill in the `.env` file.
8. Run `npm run deploy-commands` to register slash commands.
9. Run `npm start`.
