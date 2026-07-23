"use strict";

// Egy dobás-kifejezés feldolgozása, pl. "2d6+1d4-3"
// Visszaadja: { total, groups, flatTotal, breakdown }
//   groups: [{ sign, count, sides, rolls: [..] }]  -- minden kocka-csoport a nyers eredményekkel

const TERM_RE = /([+-]?)\s*(\d*)d(\d+)|([+-]?)\s*(\d+)(?!d)/gi;
const VALID_RE = /^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/i;

function parseAndRoll(expression) {
  const expr = expression.replace(/\s+/g, "");
  if (!expr) throw new Error("Empty expression");
  if (!VALID_RE.test(expr)) {
    throw new Error("Unparsable roll. Example: `2d6+3`, `1d20-1`, `4d8+1d4`");
  }

  let total = 0;
  const groups = [];
  const breakdownParts = [];
  let match;
  TERM_RE.lastIndex = 0;

  while ((match = TERM_RE.exec(expr)) !== null) {
    const [, diceSign, countStr, sidesStr, flatSign, flatStr] = match;
    if (sidesStr) {
      // ez egy kocka-tag volt — sidesStr csak akkor létezik, ha az első ág illeszkedett
      const sign = diceSign === "-" ? -1 : 1;
      const count = countStr ? parseInt(countStr, 10) : 1;
      const sides = parseInt(sidesStr, 10);
      if (count > 100 || sides > 1000) {
        throw new Error(
          "Too many dice or too many sides (max 100 dice, 1000 sides).",
        );
      }
      const rolls = Array.from(
        { length: count },
        () => 1 + Math.floor(Math.random() * sides),
      );
      const subtotal = rolls.reduce((a, b) => a + b, 0) * sign;
      total += subtotal;
      groups.push({ sign, count, sides, rolls });
      const signStr = sign < 0 ? "-" : breakdownParts.length ? "+" : "";
      breakdownParts.push(`${signStr}${count}d${sides}(${rolls.join(", ")})`);
    } else if (flatStr) {
      //ez egy sima szám volt — flatStr csak akkor létezik, ha a második ág illeszkedett
      const sign = flatSign === "-" ? -1 : 1;
      const val = parseInt(flatStr, 10) * sign;
      total += val;
      const signStr = sign < 0 ? "-" : breakdownParts.length ? "+" : "";
      breakdownParts.push(`${signStr}${flatStr}`);
    }
  }

  return { total, groups, breakdown: breakdownParts.join(" ") };
}

// Csatorna-szintű "engedélyezett kockák" ellenőrzés.
// allowedDice: vesszővel elválasztott oldalszámok (pl. "6,8"), vagy null/üres = minden engedélyezett
function checkAllowedDice(groups, allowedDiceCsv) {
  if (!allowedDiceCsv) return { ok: true };
  const allowed = allowedDiceCsv.split(",").map((s) => parseInt(s.trim(), 10));
  const disallowed = groups.filter((g) => !allowed.includes(g.sides));
  if (disallowed.length === 0) return { ok: true };
  const bad = [...new Set(disallowed.map((g) => `d${g.sides}`))].join(", ");
  return {
    ok: false,
    message: `In this channel, only these dice are allowed: ${allowed
      .map((s) => `d${s}`)
      .join(", ")} (prohibited: ${bad})`,
  };
}

// Egy összesített kockalista (minden group.rolls összefésülve)
function allRolls(groups) {
  return groups.flatMap((g) => g.rolls);
}

// condition: { type: 'natural'|'pool'|'total', value: string }
// Visszaadja true/false, hogy a dobás megfelel-e a feltételnek.
function evaluateCondition(condition, groups, total) {
  if (!condition || !condition.type) return false;
  const { type, value } = condition;

  if (type === "natural") {
    const target = parseInt(value, 10);
    return allRolls(groups).includes(target);
  }

  if (type === "pool") {
    // value formátuma "arc:darab", pl. "6:2" = legalább 2 darab 6-os
    const [faceStr, countStr] = value.split(":");
    const face = parseInt(faceStr, 10);
    const minCount = parseInt(countStr, 10);
    const matches = allRolls(groups).filter((r) => r === face).length;
    return matches >= minCount;
  }

  if (type === "total") {
    // value formátuma pl. ">=12", "<=3", "=20"
    const m = value.match(/^(>=|<=|=|>|<)(\d+)$/);
    if (!m) return false;
    const [, op, numStr] = m;
    const num = parseInt(numStr, 10);
    switch (op) {
      case ">=":
        return total >= num;
      case "<=":
        return total <= num;
      case ">":
        return total > num;
      case "<":
        return total < num;
      case "=":
        return total === num;
      default:
        return false;
    }
  }

  return false;
}

module.exports = {
  parseAndRoll,
  checkAllowedDice,
  evaluateCondition,
  allRolls,
};
