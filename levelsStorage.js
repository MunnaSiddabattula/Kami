const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "saved-levels.json");
const brokenPath = path.join(__dirname, "saved-levels.broken.json");
const validColors = "0123459";
const cellCount = 80;
const maxLimit = 20;
const maxSavedLevels = 1000;

const isValidLevel = function (level) {
  if (!level || typeof level.cells !== "string") {
    return false;
  }

  if (level.cells.length !== cellCount) {
    return false;
  }

  if (!Number.isInteger(level.limit)) {
    return false;
  }

  if (level.limit < 1 || level.limit > maxLimit) {
    return false;
  }

  for (const cell of level.cells) {
    if (!validColors.includes(cell)) {
      return false;
    }
  }

  return true;
};

const readSavedFile = function () {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

    if (!data || typeof data !== "object") {
      throw new Error("not an object");
    }

    return data;
  } catch (error) {
    fs.renameSync(filePath, brokenPath);
    console.warn("saved-levels.json was unreadable and was moved to");
    console.warn("saved-levels.broken.json. Starting with built-in levels.");
    return {};
  }
};

// Keeps only valid saved levels and renumbers them from firstNumber,
// so Next (N) never reaches a gap. Invalid entries are skipped with a warning.
const checkLevels = function (saved, firstNumber) {
  const valid = {};
  let highest = firstNumber - 1;
  let next = firstNumber;

  for (const key of Object.keys(saved)) {
    if (Number.isInteger(Number(key))) {
      highest = Math.max(highest, Number(key));
    }
  }

  highest = Math.min(highest, firstNumber + maxSavedLevels - 1);

  for (let n = firstNumber; n <= highest; n = n + 1) {
    if (isValidLevel(saved[n])) {
      valid[next] = saved[n];
      next = next + 1;
    } else if (saved[n] !== undefined) {
      console.warn("Skipped invalid saved level " + n + ".");
    }
  }

  return valid;
};

const loadLevels = function (firstNumber) {
  return checkLevels(readSavedFile(), firstNumber);
};

const saveLevels = function (levels) {
  fs.writeFileSync(filePath, JSON.stringify(levels, null, 2));
};

module.exports = {
  checkLevels,
  isValidLevel,
  loadLevels,
  saveLevels,
};
