const r = require("raylib");
const g = require("./game");
const c = require("./create");
const m = require("./menu");
const s = require("./setupScreen");
const cp = require("./colorPicker");

const modes = {
  menu: "menu",
  setup: "setup",
  pick: "pick",
  play: "play",
  create: "create",
};

const createSketch = function () {
  const textColor = { r: 60, g: 52, b: 46, a: 255 };
  const game = g.createGame();
  const screen = game.screen;
  const menu = m.createMenu(screen.background, textColor);
  const setup = s.createSetupScreen(screen.background, textColor);
  const picker = cp.createColorPicker(screen.background, textColor);

  let mode = modes.menu;

  const backToMenu = function () {
    mode = modes.menu;
    menu.reset();
  };

  const editor = c.createLevelEditor(game, backToMenu);

  const updateMenu = function () {
    const choice = menu.update();

    if (choice === m.choices.play) {
      setup.reset();
      mode = modes.setup;
      return;
    }

    if (choice === m.choices.create) {
      picker.reset();
      mode = modes.pick;
    }
  };

  const updatePick = function () {
    if (r.IsKeyPressed(r.KEY_ESCAPE)) {
      backToMenu();
      return;
    }

    const palette = picker.update();

    if (palette === null) {
      return;
    }

    mode = modes.create;
    editor.start(palette);
  };

  const updateSetup = function () {
    if (r.IsKeyPressed(r.KEY_ESCAPE)) {
      backToMenu();
      return;
    }

    const choice = setup.update();

    if (choice === null) {
      return;
    }

    game.setPlayerName(choice.name);
    game.resetPalette();
    game.loadLevel(choice.startLevel);
    mode = modes.play;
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

    if (mode === modes.setup) {
      updateSetup();
      return;
    }

    if (mode === modes.pick) {
      updatePick();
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
    } else if (mode === modes.setup) {
      setup.draw();
    } else if (mode === modes.pick) {
      picker.draw();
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
