const r = require("raylib");

const modes = {
  edit: "edit",
  test: "test",
};

const createLevelEditor = function (game, backToMenu) {
  const textColor = { r: 60, g: 52, b: 46, a: 255 };

  let mode = modes.edit;
  let draftCells = "";
  let draftLimit = 4;

  const start = function (palette) {
    mode = modes.edit;
    game.setPalette(palette);
    game.startBlank();
  };

  const changeLimit = function (step) {
    game.setLimit(game.getLimit() + step);
  };

  const beginLevelTest = function () {
    if (!game.hasMultipleColors()) {
      return false;
    }

    draftCells = game.getCells();
    draftLimit = game.getLimit();
    game.loadCells(draftCells, draftLimit);
    return true;
  };

  const restoreDraft = function () {
    game.loadCells(draftCells, draftLimit);
  };

  const getEditorTestStatus = function () {
    if (game.isSolved()) {
      return "Solved! Press N to save this level.";
    }

    if (game.hasLost()) {
      return "Out of moves! R to reset";
    }

    return "Solve it within the move limit.";
  };

  const updateEditorMode = function () {
    if (r.IsKeyPressed(r.KEY_C)) {
      game.clearCells();
    }

    if (r.IsKeyPressed(r.KEY_LEFT)) {
      changeLimit(-1);
    }

    if (r.IsKeyPressed(r.KEY_RIGHT)) {
      changeLimit(1);
    }

    if (r.IsKeyPressed(r.KEY_ENTER) && beginLevelTest()) {
      mode = modes.test;
      return;
    }

    game.handleBoardClick(game.paintCellAt);
  };

  const updateTestMode = function () {
    if (r.IsKeyPressed(r.KEY_R)) {
      restoreDraft();
    }

    if (r.IsKeyPressed(r.KEY_U)) {
      game.undo();
    }

    if (r.IsKeyPressed(r.KEY_N) && game.isSolved()) {
      if (game.saveLevel(draftCells, draftLimit)) {
        backToMenu();
        return;
      }
    }

    game.handleBoardClick(game.paintRegionAt);
  };

  const update = function () {
    if (mode === modes.test) {
      updateTestMode();
      return;
    }

    updateEditorMode();
  };

  const drawEditText = function () {
    const limitText = "Limit " + game.getLimit() + "  (Left/Right)";
    const status = game.hasMultipleColors()
      ? "Press Enter to test this puzzle."
      : "Use at least two colors.";

    r.DrawText("Create a level", 16, 16, 24, textColor);
    r.DrawText(limitText, 290, 16, 24, textColor);
    r.DrawText(status, 16, 56, 20, textColor);
    r.DrawText("Click paints. C clears", 16, 752, 14, textColor);
  };

  const drawTestText = function () {
    r.DrawText("Test your level", 16, 16, 24, textColor);
    r.DrawText(game.movesText(), 290, 16, 24, textColor);
    r.DrawText(getEditorTestStatus(), 16, 56, 20, textColor);
    r.DrawText("R reset  U undo  N save", 16, 752, 14, textColor);
  };

  const draw = function () {
    if (mode === modes.test) {
      drawTestText();
    } else {
      drawEditText();
    }

    game.drawBoard();
  };

  return {
    start,
    update,
    draw,
  };
};

module.exports = {
  createLevelEditor,
};
