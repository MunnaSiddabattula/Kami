const fs = require("fs");
const filePath = "saved-levels.json";

const readSavedData = function () {
  const data = JSON.parse(fs.readFileSync(filePath));

  if (!data || typeof data !== "object") {
    return null;
  }

  return data;
};

const loadLevels = function () {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const data = readSavedData();

  if (data === null) {
    return {};
  }

  return data;
};

const saveLevels = function (levels) {
  if (fs.existsSync(filePath) && readSavedData() === null) {
    console.warn("Level not saved: saved-levels.json cannot be read.");
    return false;
  }

  fs.writeFileSync(filePath, JSON.stringify(levels));
  return true;
};

module.exports = {
  loadLevels,
  saveLevels,
};
