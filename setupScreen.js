const r = require("raylib");

const difficulties = ["Easy", "Medium", "Hard"];
const startLevels = { Easy: 1, Medium: 6, Hard: 12 };
const maxNameLength = 12;
const defaultName = "Player";

const createSetupScreen = function (bgColor, textColor) {
  let name = "";
  let selectedDifficulty = 0;

  const reset = function () {
    name = "";
    selectedDifficulty = 0;
  };

  const readName = function () {
    const code = r.GetCharPressed();

    if (code >= 32 && name.length < maxNameLength) {
      name = name + String.fromCharCode(code);
    }

    if (r.IsKeyPressed(r.KEY_BACKSPACE)) {
      name = name.slice(0, -1);
    }
  };

  const readDifficulty = function () {
    const count = difficulties.length;

    if (r.IsKeyPressed(r.KEY_DOWN)) {
      selectedDifficulty = (selectedDifficulty + 1) % count;
    }

    if (r.IsKeyPressed(r.KEY_UP)) {
      selectedDifficulty = (selectedDifficulty + count - 1) % count;
    }
  };

  const update = function () {
    readName();
    readDifficulty();

    if (!r.IsKeyPressed(r.KEY_ENTER)) {
      return null;
    }

    const label = difficulties[selectedDifficulty];
    const trimmed = name.trim();

    return {
      name: trimmed === "" ? defaultName : trimmed,
      startLevel: startLevels[label],
    };
  };

  const draw = function () {
    r.DrawText("Kami", 110, 110, 48, textColor);
    r.DrawText("Your name:", 110, 230, 24, textColor);
    r.DrawRectangleLinesEx(
      { x: 110, y: 266, width: 260, height: 44 },
      2,
      textColor,
    );
    r.DrawText(name + "_", 122, 274, 28, textColor);
    r.DrawText("Difficulty:", 110, 340, 24, textColor);

    for (let i = 0; i < difficulties.length; i = i + 1) {
      const box = { x: 110, y: 376 + i * 56, width: 260, height: 44 };
      const isSelected = i === selectedDifficulty;

      r.DrawRectangleRec(box, isSelected ? textColor : bgColor);
      r.DrawRectangleLinesEx(box, 2, textColor);
      r.DrawText(
        difficulties[i],
        box.x + 20,
        box.y + 8,
        28,
        isSelected ? bgColor : textColor,
      );
    }

    r.DrawText(
      "Type name, Up/Down, Enter to start, Esc back",
      40,
      752,
      16,
      textColor,
    );
  };

  return {
    update,
    draw,
    reset,
  };
};

module.exports = {
  createSetupScreen,
};
