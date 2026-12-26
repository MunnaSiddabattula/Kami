const r = require("raylib");
const levelData = require("./levels");
const storage = require("./levelsStorage");

const blankCell = "9";

const createScreen = function () {
  return {
    width: 480,
    height: 780,
    background: { r: 244, g: 235, b: 217, a: 255 },
    textColor: { r: 60, g: 52, b: 46, a: 255 },
  };
};

const readClick = function () {
  if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
    return null;
  }

  return { x: r.GetMouseX(), y: r.GetMouseY() };
};

const createGame = function () {
  const screen = createScreen();
  const colors = levelData.createColors();
  const levels = levelData.createLevels();
  const saved = storage.loadLevels();

  for (const number in saved) {
    levels[number] = saved[number];
  }

  const cols = 8;
  const rows = 10;
  const cellSize = 56;
  const boardX = 16;
  const boardY = 90;
  const paletteY = 685;
  const paletteWidth = 74;
  const paletteHeight = 48;
  const paletteGap = 8;
  const paletteCount = 6;

  let cells = "";
  let previous = "";
  let moves = 0;
  let limit = 0;
  let level = 0;
  let lastLevel = 0;
  let picked = 0;

  for (const number in levels) {
    lastLevel = lastLevel + 1;
  }

  const blankCells = function () {
    return blankCell.repeat(cols * rows);
  };

  const isInside = function (col, row) {
    return col >= 0 && col < cols && row >= 0 && row < rows;
  };

  const colAt = function (x) {
    return Math.floor((x - boardX) / cellSize);
  };

  const rowAt = function (y) {
    return Math.floor((y - boardY) / cellSize);
  };

  const isSolved = function () {
    for (let i = 1; i < cells.length; i = i + 1) {
      if (cells[i] !== cells[0]) {
        return false;
      }
    }

    return true;
  };

  const hasLost = function () {
    return !isSolved() && moves >= limit;
  };

  const fill = function (col, row, from, to) {
    const i = row * cols + col;

    if (!isInside(col, row) || cells[i] !== from) {
      return;
    }

    cells = cells.slice(0, i) + to + cells.slice(i + 1);
    fill(col + 1, row, from, to);
    fill(col - 1, row, from, to);
    fill(col, row + 1, from, to);
    fill(col, row - 1, from, to);
  };

  const paintAt = function (x, y) {
    const col = colAt(x);
    const row = rowAt(y);
    const to = String(picked);

    if (isSolved() || hasLost() || !isInside(col, row)) {
      return;
    }

    const from = cells[row * cols + col];

    if (from === to) {
      return;
    }

    previous = cells;
    moves = moves + 1;
    fill(col, row, from, to);
  };

  const setCellAt = function (x, y) {
    const col = colAt(x);
    const row = rowAt(y);

    if (!isInside(col, row)) {
      return;
    }

    const i = row * cols + col;
    cells = cells.slice(0, i) + String(picked) + cells.slice(i + 1);
  };

  const pickAt = function (x) {
    const number = Math.floor((x - boardX) / paletteWidth);

    if (number >= 0 && number < paletteCount) {
      picked = number;
    }
  };

  const clickBoard = function (action) {
    const click = readClick();

    if (!click) {
      return;
    }

    if (click.y >= paletteY) {
      pickAt(click.x);
      return;
    }

    action(click.x, click.y);
  };

  const loadCells = function (text, nextLimit) {
    cells = text;
    previous = "";
    moves = 0;
    limit = nextLimit;
  };

  const clearCells = function () {
    loadCells(blankCells(), limit);
  };

  const startBlank = function () {
    level = 0;
    loadCells(blankCells(), 4);
  };

  const loadLevel = function (number) {
    level = number;
    loadCells(levels[number].cells, levels[number].limit);
  };

  const goToNextLevel = function () {
    if (!isSolved() || level === lastLevel) {
      return;
    }

    loadLevel(level + 1);
  };

  const saveLevel = function (text, levelLimit) {
    const next = lastLevel + 1;

    saved[next] = { cells: text, limit: levelLimit };
    levels[next] = saved[next];
    lastLevel = next;
    storage.saveLevels(saved);
  };

  const undo = function () {
    if (previous === "") {
      return;
    }

    cells = previous;
    previous = "";
    moves = moves - 1;
  };

  const getCells = function () {
    return cells;
  };

  const getLimit = function () {
    return limit;
  };

  const setLimit = function (nextLimit) {
    limit = nextLimit;
  };

  const movesText = function () {
    return "Moves " + moves + " / " + limit;
  };

  const getStatus = function () {
    if (isSolved() && level === lastLevel) {
      return "All levels solved! R to replay.";
    }

    if (isSolved()) {
      return "Solved! Press N for next level.";
    }

    if (hasLost()) {
      return "Out of moves! U undo, R restart";
    }

    return "Make the whole board one color.";
  };

  const drawCells = function () {
    const border = 4;
    const width = cols * cellSize;
    const height = rows * cellSize;

    r.DrawRectangle(
      boardX - border,
      boardY - border,
      width + 2 * border,
      height + 2 * border,
      screen.textColor,
    );

    for (let i = 0; i < cols * rows; i = i + 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);

      r.DrawRectangle(
        boardX + col * cellSize,
        boardY + row * cellSize,
        cellSize,
        cellSize,
        colors[cells[i]],
      );
    }
  };

  const drawPalette = function () {
    const border = 4;
    const width = paletteWidth - paletteGap;

    for (let i = 0; i < paletteCount; i = i + 1) {
      const x = boardX + i * paletteWidth;

      if (i === picked) {
        r.DrawRectangle(
          x - border,
          paletteY - border,
          width + 2 * border,
          paletteHeight + 2 * border,
          screen.textColor,
        );
      }

      r.DrawRectangle(x, paletteY, width, paletteHeight, colors[i]);
    }
  };

  const drawBoard = function () {
    drawCells();
    drawPalette();
  };

  const drawPlay = function () {
    const hint = "Pick a color, then a region.  R: restart  U: undo";

    r.DrawText("Level " + level, 16, 16, 24, screen.textColor);
    r.DrawText(movesText(), 290, 16, 24, screen.textColor);
    r.DrawText(getStatus(), 16, 56, 20, screen.textColor);
    r.DrawText(hint, 16, 752, 14, screen.textColor);
    drawBoard();
  };

  const update = function () {
    if (r.IsKeyPressed(r.KEY_R)) {
      loadLevel(level);
    }

    if (r.IsKeyPressed(r.KEY_N)) {
      goToNextLevel();
    }

    if (r.IsKeyPressed(r.KEY_U)) {
      undo();
    }

    clickBoard(paintAt);
  };

  return {
    screen,
    update,
    drawPlay,
    drawBoard,
    loadLevel,
    startBlank,
    clearCells,
    loadCells,
    getCells,
    getLimit,
    setLimit,
    isSolved,
    hasLost,
    movesText,
    undo,
    saveLevel,
    clickBoard,
    paintAt,
    setCellAt,
  };
};

module.exports = {
  createGame,
};
