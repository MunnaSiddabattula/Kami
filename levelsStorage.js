const fs = require("fs");
const levelData = require("./levels");

const filePath = "saved-levels.json";
const maxSavedLevels = 100;

const readSavedData = function () {
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

  if (!data || typeof data !== "object") {
    return null;
  }

  return data;
};

const normalizeSavedLevels = function (saved, firstSavedLevel) {
  const lastSavedLevel = firstSavedLevel + maxSavedLevels - 1;
  const validKeys = Object.keys(saved).filter(function (key) {
    const number = Number(key);

    return (
      Number.isInteger(number) &&
      number >= firstSavedLevel &&
      number <= lastSavedLevel &&
      levelData.isValidLevel(saved[key])
    );
  });

  const normalizedLevels = {};
  let nextLevelNumber = firstSavedLevel;

  for (const key of validKeys) {
    normalizedLevels[nextLevelNumber] = saved[key];
    nextLevelNumber = nextLevelNumber + 1;
  }

  return normalizedLevels;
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
