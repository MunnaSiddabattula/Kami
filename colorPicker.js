const r = require("raylib");
const levelData = require("./levels");

const colorCount = 6;
const minColors = 2;
const tileSize = 120;
const tileGap = 20;
const tileStartX = 60;
const tileStartY = 160;
const startBox = { x: 160, y: 460, width: 180, height: 44 };

const tileBox = function (index) {
  const col = index % 3;
  const row = Math.floor(index / 3);

  return {
    x: tileStartX + col * (tileSize + tileGap),
    y: tileStartY + row * (tileSize + tileGap),
    width: tileSize,
    height: tileSize,
  };
};

const createColorPicker = function (bgColor, textColor) {
  const colors = levelData.createColors();
  const isColorPicked = [];

  const reset = function () {
    for (let i = 0; i < colorCount; i = i + 1) {
      isColorPicked[i] = false;
    }
  };

  const isColorPickedColors = function () {
    const result = [];

    for (let i = 0; i < colorCount; i = i + 1) {
      if (isColorPicked[i]) {
        result.push(i);
      }
    }

    return result;
  };

  const clickedTile = function (mouse) {
    for (let i = 0; i < colorCount; i = i + 1) {
      if (r.CheckCollisionPointRec(mouse, tileBox(i))) {
        return i;
      }
    }

    return -1;
  };

  const update = function () {
    const clicked = r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT);
    const mouse = { x: r.GetMouseX(), y: r.GetMouseY() };
    const tile = clicked ? clickedTile(mouse) : -1;

    if (tile !== -1) {
      isColorPicked[tile] = !isColorPicked[tile];
    }

    const startClicked = clicked && r.CheckCollisionPointRec(mouse, startBox);

    if (!r.IsKeyPressed(r.KEY_ENTER) && !startClicked) {
      return null;
    }

    const chosen = isColorPickedColors();

    if (chosen.length < minColors) {
      return null;
    }

    return chosen;
  };

  const drawTile = function (index) {
    const box = tileBox(index);

    r.DrawRectangleRec(box, colors[index]);

    if (!isColorPicked[index]) {
      r.DrawRectangleLinesEx(box, 2, textColor);
      return;
    }

    r.DrawRectangleLinesEx(box, 8, textColor);
    r.DrawRectangle(box.x + 40, box.y + 40, 40, 40, bgColor);
  };

  const draw = function () {
    r.DrawText("Choose your colors", 60, 90, 32, textColor);
    r.DrawText(
      "Pick at least two colors for your level.",
      60,
      125,
      18,
      textColor,
    );

    for (let i = 0; i < colorCount; i = i + 1) {
      drawTile(i);
    }

    r.DrawRectangleRec(startBox, textColor);
    r.DrawText("Start", startBox.x + 50, startBox.y + 8, 32, bgColor);
    r.DrawText(
      "Click colors, Enter to start, Esc back",
      40,
      752,
      16,
      textColor,
    );
  };

  reset();

  return {
    update,
    draw,
    reset,
  };
};

module.exports = {
  createColorPicker,
};
