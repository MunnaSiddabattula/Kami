const r = require("raylib");
const g = require("./game");
const c = require("./levelEditor");
const m = require("./menu");

const scenes = {
  menu: "menu",
  play: "play",
  create: "create",
};

const createSketch = function () {
  const game = g.createGame();
  const screen = game.screen;
  const menu = m.createMenu(screen);

  let scene = scenes.menu;

  const backToMenu = function () {
    scene = scenes.menu;
    menu.reset();
  };

  const editor = c.createLevelEditor(game, backToMenu);

  const updateMenu = function () {
    const choice = menu.update();

    if (choice === m.choices.play) {
      game.loadLevel(1);
      scene = scenes.play;
      return;
    }

    if (choice === m.choices.create) {
      editor.start();
      scene = scenes.create;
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
    if (scene === scenes.menu) {
      updateMenu();
      return;
    }

    if (scene === scenes.create) {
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

    if (scene === scenes.menu) {
      menu.draw();
    } else if (scene === scenes.create) {
      editor.draw();
    } else {
      game.drawPlay();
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
