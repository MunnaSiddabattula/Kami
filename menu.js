const r = require("raylib");

const playBox = { x: 160, y: 350, width: 180, height: 44 };
const createBox = { x: 160, y: 410, width: 180, height: 44 };

const isInBox = function (box, mouseX, mouseY) {
  return (
    mouseX >= box.x &&
    mouseX < box.x + box.width &&
    mouseY >= box.y &&
    mouseY < box.y + box.height
  );
};

const drawOption = function (box, label, selected, screen) {
  const fill = selected ? screen.textColor : screen.background;
  const text = selected ? screen.background : screen.textColor;

  r.DrawRectangle(box.x, box.y, box.width, box.height, fill);
  r.DrawRectangleLines(box.x, box.y, box.width, box.height, screen.textColor);
  r.DrawText(label, box.x + 20, box.y + 8, 32, text);
};

const choices = {
  play: "play",
  create: "create",
};

const createMenu = function (screen) {
  let selected = 0;

  const choose = function (option) {
    selected = option;

    if (option === 0) {
      return choices.play;
    }

    return choices.create;
  };

  const reset = function () {
    selected = 0;
  };

  const update = function () {
    if (r.IsKeyPressed(r.KEY_UP) || r.IsKeyPressed(r.KEY_DOWN)) {
      selected = 1 - selected;
    }

    if (r.IsKeyPressed(r.KEY_ENTER)) {
      return choose(selected);
    }

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
      return null;
    }

    const mouseX = r.GetMouseX();
    const mouseY = r.GetMouseY();

    if (isInBox(playBox, mouseX, mouseY)) {
      return choose(0);
    }

    if (isInBox(createBox, mouseX, mouseY)) {
      return choose(1);
    }

    return null;
  };

  const draw = function () {
    r.DrawText("Kami", 110, 220, 48, screen.textColor);
    drawOption(playBox, "Play", selected === 0, screen);
    drawOption(createBox, "Create", selected === 1, screen);
    r.DrawText(
      "Up/Down or click, Enter to select",
      60,
      752,
      16,
      screen.textColor,
    );
  };

  return {
    update,
    draw,
    reset,
  };
};

module.exports = {
  choices,
  createMenu,
};
