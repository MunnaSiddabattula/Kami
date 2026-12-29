const fs = require("fs");
const levelData = require("./levels");

const filePath = "saved-levels.json";
const maxSavedLevels = 100;

const readSavedData = function () {
  const data = JSON.parse(fs.readFileSync(filePath));

  if (!data || typeof data !== "object") {
    return null;
  }

  return data;
};

const normalizeSavedLevels = function (saved, firstSavedLevel) {
  const valid = {};
  let highest = firstSavedLevel - 1;
  let next = firstSavedLevel;

  for (const key of Object.keys(saved)) {
    if (Number.isInteger(Number(key))) {
      highest = Math.max(highest, Number(key));
    }
  }

  highest = Math.min(highest, firstSavedLevel + maxSavedLevels - 1);

  for (let n = firstSavedLevel; n <= highest; n = n + 1) {
    if (levelData.isValidLevel(saved[n])) {
      valid[next] = saved[n];
      next = next + 1;
    }
  }

  return valid;
};

const loadLevels = function (firstSavedLevel) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const data = readSavedData();

  if (data === null) {
    return {};
  }

  return normalizeSavedLevels(data, firstSavedLevel);
};

const saveLevels = function (levels) {
  if (fs.existsSync(filePath) && readSavedData() === null) {
    console.warn("Level not saved: saved-levels.json cannot be read.");
    return false;
  }

  fs.writeFileSync(filePath, JSON.stringify(levels, null, 2));
  return true;
};

module.exports = {
  normalizeSavedLevels,
  loadLevels,
  saveLevels,
};
