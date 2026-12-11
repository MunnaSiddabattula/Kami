const r = require("raylib");
const g = require("./game");

const createDraft = function () {
  return { cells: "", limit: 4 };
};

const clearBoard = function (board) {
  board.cells = "4".repeat(board.cols * board.rows);
  board.previous = "";
  board.moves = 0;
};

const startCreate = function (board) {
  clearBoard(board);
  board.level = 0;
  board.limit = 4;
};

const setCell = function (board, col, row, color) {
  if (col < 0 || col >= board.cols || row < 0 || row >= board.rows) {
    return;
  }

  const i = row * board.cols + col;
  board.cells =
    board.cells.slice(0, i) + String(color) + board.cells.slice(i + 1);
};

const changeLimit = function (board, step) {
  const next = board.limit + step;

  if (next < 1 || next > 20) {
    return;
  }

  board.limit = next;
};

const resetDraft = function (board, draft) {
  board.cells = draft.cells;
  board.previous = "";
  board.moves = 0;
  board.limit = draft.limit;
};

const submitDraft = function (board, draft) {
  if (g.isSolved(board)) {
    return false;
  }

  draft.cells = board.cells;
  draft.limit = board.limit;
  resetDraft(board, draft);
  return true;
};

const saveDraft = function (board, draft) {
  const next = board.lastLevel + 1;

  board.levels[next] = { cells: draft.cells, limit: draft.limit };
  board.lastLevel = next;
};

const getTestStatus = function (board) {
  if (g.isSolved(board)) {
    return "Solved! Press N to save this level.";
  }

  if (g.hasLost(board)) {
    return "Out of moves! R to reset";
  }

  return "Solve it within the move limit.";
};

const getEditorClick = function (board, pixels) {
  if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
    return;
  }

  const mouseX = r.GetMouseX();
  const mouseY = r.GetMouseY();

  if (mouseY >= pixels.y) {
    g.pickPixel(pixels, board.x, mouseX);
    return;
  }

  const col = Math.floor((mouseX - board.x) / board.cell);
  const row = Math.floor((mouseY - board.y) / board.cell);

  setCell(board, col, row, pixels.picked);
};

const updateCreate = function (world) {
  const board = world.board;

  if (r.IsKeyPressed(r.KEY_C)) {
    clearBoard(board);
  }

  if (r.IsKeyPressed(r.KEY_LEFT)) {
    changeLimit(board, -1);
  }

  if (r.IsKeyPressed(r.KEY_RIGHT)) {
    changeLimit(board, 1);
  }

  if (r.IsKeyPressed(r.KEY_ENTER) && submitDraft(board, world.draft)) {
    world.menu.current = "test";
    return;
  }

  getEditorClick(board, world.pixels);
};

const updateTest = function (world, getCellColor) {
  const board = world.board;

  if (r.IsKeyPressed(r.KEY_R)) {
    resetDraft(board, world.draft);
  }

  if (r.IsKeyPressed(r.KEY_U)) {
    g.undo(board);
  }

  if (r.IsKeyPressed(r.KEY_N) && g.isSolved(board)) {
    saveDraft(board, world.draft);
    world.menu.current = "menu";
    world.menu.selected = 0;
    return;
  }

  getCellColor(board, world.pixels);
};

const drawCreateText = function (screen, board) {
  const limit = "Limit " + board.limit + "  (Left/Right)";
  const status = g.isSolved(board)
    ? "Use at least two colors."
    : "Press Enter to test this puzzle.";

  r.DrawText("Create a level", 16, 16, 24, screen.textColor);
  r.DrawText(limit, 290, 16, 24, screen.textColor);
  r.DrawText(status, 16, 56, 20, screen.textColor);
  r.DrawText(
    "Click paints. C clears. Enter tests. Esc menu",
    16,
    752,
    14,
    screen.textColor,
  );
};

const drawTestText = function (screen, board) {
  const moves = "Moves " + board.moves + " / " + board.limit;

  r.DrawText("Test your level", 16, 16, 24, screen.textColor);
  r.DrawText(moves, 290, 16, 24, screen.textColor);
  r.DrawText(getTestStatus(board), 16, 56, 20, screen.textColor);
  r.DrawText(
    "R reset  U undo  N save  Esc edit",
    16,
    752,
    14,
    screen.textColor,
  );
};

module.exports = {
  createDraft,
  startCreate,
  updateCreate,
  updateTest,
  drawCreateText,
  drawTestText,
};
