const r = require("raylib");

const modes = {
  edit: "edit",
  test: "test",
};

const createLevelEditor = function (game, backToMenu) {
  const screen = game.screen;

  let mode = modes.edit;
  let draftCells = "";
  let draftLimit = 4;

  const start = function () {
    mode = modes.edit;
    game.startBlank();
  };

  const changeLimit = function (step) {
    game.setLimit(game.getLimit() + step);
  };

  // Only an unsolved board can become a test. The draft is kept so
  // R and Esc can return to it.
  const validateAndStartTest = function () {
    if (game.isSolved()) {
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

  const getTestStatus = function () {
    if (game.isSolved()) {
      return "Solved! Press N to save this level.";
    }

    if (game.hasLost()) {
      return "Out of moves! R to reset";
    }

    return "Solve it within the move limit.";
  };

  const updateEditorMode = function () {
    if (r.IsKeyPressed(r.KEY_ESCAPE)) {
      backToMenu();
      return;
    }

    if (r.IsKeyPressed(r.KEY_C)) {
      game.clearCells();
    }

    if (r.IsKeyPressed(r.KEY_LEFT)) {
      changeLimit(-1);
    }

    if (r.IsKeyPressed(r.KEY_RIGHT)) {
      changeLimit(1);
    }

    if (r.IsKeyPressed(r.KEY_ENTER) && validateAndStartTest()) {
      mode = modes.test;
      return;
    }

    game.handleBoardClick(game.setCellColorAt);
  };

  const updateTestMode = function () {
    if (r.IsKeyPressed(r.KEY_ESCAPE)) {
      mode = modes.edit;
      restoreDraft();
      return;
    }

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
    const status = game.isSolved()
      ? "Use at least two colors."
      : "Press Enter to test this puzzle.";

    r.DrawText("Create a level", 16, 16, 24, screen.textColor);
    r.DrawText(limitText, 290, 16, 24, screen.textColor);
    r.DrawText(status, 16, 56, 20, screen.textColor);
    r.DrawText(
      "Click paints. C clears. Enter tests. Esc menu",
      16,
      752,
      14,
      screen.textColor,
    );
  };

  const drawTestText = function () {
    r.DrawText("Test your level", 16, 16, 24, screen.textColor);
    r.DrawText(game.movesText(), 290, 16, 24, screen.textColor);
    r.DrawText(getTestStatus(), 16, 56, 20, screen.textColor);
    r.DrawText(
      "R reset  U undo  N save  Esc edit",
      16,
      752,
      14,
      screen.textColor,
    );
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
