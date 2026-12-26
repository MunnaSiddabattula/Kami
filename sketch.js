const r = require("raylib");
const g = require("./game");
const c = require("./create");
const m = require("./menu");

const createSketch = function () {
  const game = g.createGame();
  const screen = game.screen;
  const menu = m.createMenu(screen);

  let scene = "menu";

  const backToMenu = function () {
    scene = "menu";
    menu.reset();
  };

  const create = c.createCreate(game, backToMenu);

  const updateMenu = function () {
    const choice = menu.update();

    if (choice === "play") {
      game.loadLevel(15);
      scene = "play";
      return;
    }

    if (choice === "create") {
      create.start();
      scene = "create";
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
    if (scene === "menu") {
      updateMenu();
      return;
    }

    if (scene === "create") {
      create.update();
      return;
    }

    game.update();
  };

  const draw = function () {
    r.BeginDrawing();
    r.ClearBackground(screen.background);

    if (scene === "menu") {
      menu.draw();
    } else if (scene === "create") {
      create.draw();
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
