const fs = require("fs");
const path = require("path");
const levelData = require("./levels");

const filePath = path.join(__dirname, "saved-levels.json");
const maxSavedLevels = 1000;

const readSavedData = function () {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

    if (!data || typeof data !== "object") {
      return null;
    }

    return data;
  } catch (error) {
    return null;
  }
};

const setAsideBrokenFile = function () {
  const brokenName = "saved-levels.broken-" + Date.now() + ".json";
  const brokenPath = path.join(__dirname, brokenName);

  try {
    fs.renameSync(filePath, brokenPath);
    console.warn("saved-levels.json was unreadable. Moved it to " + brokenName);
  } catch (error) {
    console.warn("saved-levels.json was unreadable and could not be moved.");
    console.warn(error.message);
  }
};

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
    if (levelData.isValidLevel(saved[n])) {
      valid[next] = saved[n];
      next = next + 1;
    } else if (saved[n] !== undefined) {
      console.warn("Skipped invalid saved level " + n + ".");
    }
  }

  return valid;
};

const loadLevels = function (firstNumber) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const data = readSavedData();

  if (data === null) {
    setAsideBrokenFile();
    return {};
  }

  return checkLevels(data, firstNumber);
};

const saveLevels = function (levels) {
  if (fs.existsSync(filePath) && readSavedData() === null) {
    console.warn("Level not saved: saved-levels.json cannot be read.");
    return false;
  }

  try {
    fs.writeFileSync(filePath, JSON.stringify(levels, null, 2));
    return true;
  } catch (error) {
    console.warn("Level not saved: " + error.message);
    return false;
  }
};

module.exports = {
  checkLevels,
  loadLevels,
  saveLevels,
};
