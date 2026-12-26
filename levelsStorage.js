const fs = require("fs");

const fileName = "saved-levels.json";

const loadLevels = function () {
  if (!fs.existsSync(fileName)) {
    return {};
  }

  return JSON.parse(fs.readFileSync(fileName, "utf8"));
};

const saveLevels = function (levels) {
  fs.writeFileSync(fileName, JSON.stringify(levels));
};

module.exports = {
  loadLevels,
  saveLevels,
};
