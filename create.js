const r = require("raylib");

const createCreate = function (game, backToMenu) {
  const screen = game.screen;

  let mode = "edit";
  let draftCells = "";
  let draftLimit = 4;

  const start = function () {
    mode = "edit";
    game.startBlank();
  };

  const changeLimit = function (step) {
    const next = game.getLimit() + step;

    if (next < 1 || next > 20) {
      return;
    }

    game.setLimit(next);
  };

  const submitDraft = function () {
    if (game.isSolved()) {
      return false;
    }

    draftCells = game.getCells();
    draftLimit = game.getLimit();
    game.loadCells(draftCells, draftLimit);
    return true;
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

  const updateEdit = function () {
    if (r.IsKeyPressed(r.KEY_C)) {
      game.clearCells();
    }

    if (r.IsKeyPressed(r.KEY_LEFT)) {
      changeLimit(-1);
    }

    if (r.IsKeyPressed(r.KEY_RIGHT)) {
      changeLimit(1);
    }

    if (r.IsKeyPressed(r.KEY_ENTER) && submitDraft()) {
      mode = "test";
      return;
    }

    game.clickBoard(game.setCellAt);
  };

  const updateTest = function () {
    if (r.IsKeyPressed(r.KEY_R)) {
      game.loadCells(draftCells, draftLimit);
    }

    if (r.IsKeyPressed(r.KEY_U)) {
      game.undo();
    }

    if (r.IsKeyPressed(r.KEY_N) && game.isSolved()) {
      game.saveLevel(draftCells, draftLimit);
      backToMenu();
      return;
    }

    game.clickBoard(game.paintAt);
  };

  const update = function () {
    if (mode === "test") {
      updateTest();
      return;
    }

    updateEdit();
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
    if (mode === "test") {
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
  createCreate,
};
