const r = require("raylib");
const g = require("./game");
const c = require("./create");
const m = require("./menu");

const modes = {
  menu: "menu",
  play: "play",
  create: "create",
};

const createSketch = function () {
  const textColor = { r: 60, g: 52, b: 46, a: 255 };
  const game = g.createGame();
  const screen = game.screen;
  const menu = m.createMenu(screen.background, textColor);

  let mode = modes.menu;

  const backToMenu = function () {
    mode = modes.menu;
    menu.reset();
  };

  const editor = c.createLevelEditor(game, backToMenu);

  const updateMenu = function () {
    const choice = menu.update();

    if (choice === m.choices.play) {
      game.loadLevel(1);
      mode = modes.play;
      return;
    }

    if (choice === m.choices.create) {
      mode = modes.create;
      editor.start();
    }
  };

  const start = function () {
    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(screen.width, screen.height, "Kami");
    r.SetTargetFPS(60);
  };

  const running = function () {
    return !r.WindowShouldClose();
  };

  const update = function () {
    if (mode === modes.menu) {
      updateMenu();
      return;
    }

    if (mode === modes.create) {
      editor.update();
      return;
    }

    if (r.IsKeyPressed(r.KEY_ESCAPE)) {
      backToMenu();
      return;
    }

    game.update();
  };

  const draw = function () {
    r.BeginDrawing();
    r.ClearBackground(screen.background);

    if (mode === modes.menu) {
      menu.draw();
    } else if (mode === modes.create) {
      editor.draw();
    } else {
      game.drawGameplay();
    }

    r.EndDrawing();
  };

  const stop = function () {
    r.CloseWindow();
  };

  return {
    start,
    running,
    update,
    draw,
    stop,
  };
};

module.exports = {
  createSketch,
};
