const r = require("raylib");
const levelData = require("./levels");
const levelsStorage = require("./levelsStorage");

const blankCell = "9";
const defaultLimit = 4;

const createScreen = function () {
  return {
    width: 480,
    height: 780,
    background: { r: 244, g: 235, b: 217, a: 255 },
    textColor: { r: 60, g: 52, b: 46, a: 255 },
  };
};

const getLeftMouseClick = function () {
  if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
    return null;
  }

  return { x: r.GetMouseX(), y: r.GetMouseY() };
};

const createGame = function () {
  const screen = createScreen();
  const colors = levelData.createColors();
  const levels = levelData.createLevels();
  const builtInLevelCount = Object.keys(levels).length;
  let savedLevels = levelsStorage.loadLevels(builtInLevelCount + 1);

  for (const levelNumber of Object.keys(savedLevels)) {
    levels[levelNumber] = savedLevels[levelNumber];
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
  let history = null;
  let moves = 0;
  let limit = 0;
  let level = 0;
  let selectedColor = 0;
  let highestLevelNumber = builtInLevelCount + Object.keys(savedLevels).length;

  const createBlankBoard = function () {
    return blankCell.repeat(cols * rows);
  };

  const isInside = function (col, row) {
    return col >= 0 && col < cols && row >= 0 && row < rows;
  };

  const columnAt = function (x) {
    return Math.floor((x - boardX) / cellSize);
  };

  const rowAt = function (y) {
    return Math.floor((y - boardY) / cellSize);
  };

  const isSolved = function () {
    if (cells.length === 0 || cells[0] === blankCell) {
      return false;
    }

    return [...cells].every(function (cell) {
      return cell === cells[0];
    });
  };

  const hasMultipleColors = function () {
    return [...cells].some(function (cell) {
      return cell !== cells[0];
    });
  };

  const hasLost = function () {
    return !isSolved() && moves >= limit;
  };

  const takeSnapshot = function () {
    history = { cells, moves, previous: history };
  };

  const floodFillRegion = function (col, row, regionColor, pickedColor) {
    if (!isInside(col, row)) {
      return;
    }

    const i = row * cols + col;

    if (cells[i] !== regionColor) {
      return;
    }

    cells = cells.slice(0, i) + pickedColor + cells.slice(i + 1);
    floodFillRegion(col + 1, row, regionColor, pickedColor);
    floodFillRegion(col - 1, row, regionColor, pickedColor);
    floodFillRegion(col, row + 1, regionColor, pickedColor);
    floodFillRegion(col, row - 1, regionColor, pickedColor);
  };

  const paintRegionAt = function (x, y) {
    const col = columnAt(x);
    const row = rowAt(y);
    const to = String(selectedColor);

    if (isSolved() || hasLost() || !isInside(col, row)) {
      return;
    }

    const from = cells[row * cols + col];

    if (from === to) {
      return;
    }

    takeSnapshot();
    moves = moves + 1;
    floodFillRegion(col, row, from, to);
  };

  const paintCellAt = function (x, y) {
    const col = columnAt(x);
    const row = rowAt(y);

    if (!isInside(col, row)) {
      return;
    }

    const i = row * cols + col;
    cells = cells.slice(0, i) + String(selectedColor) + cells.slice(i + 1);
  };

  const selectPaletteColorAt = function (x) {
    const number = Math.floor((x - boardX) / paletteWidth);

    if (number >= 0 && number < paletteCount) {
      selectedColor = number;
    }
  };

  const handleBoardClick = function (action) {
    const click = getLeftMouseClick();

    if (!click) {
      return;
    }

    if (click.y >= paletteY) {
      selectPaletteColorAt(click.x);
      return;
    }

    action(click.x, click.y);
  };

  const loadCells = function (text, nextLimit) {
    if (!levelData.isValidCells(text)) {
      return false;
    }

    if (!levelData.isValidLimit(nextLimit)) {
      return false;
    }

    cells = text;
    history = null;
    moves = 0;
    limit = nextLimit;
    return true;
  };

  const clearCells = function () {
    return loadCells(createBlankBoard(), limit);
  };

  const startBlank = function () {
    level = 0;
    return loadCells(createBlankBoard(), defaultLimit);
  };

  const loadLevel = function (levelNumber) {
    const found = levels[levelNumber];

    if (!found) {
      return false;
    }

    if (!loadCells(found.cells, found.limit)) {
      return false;
    }

    level = levelNumber;
    return true;
  };

  const goToNextLevel = function () {
    if (!isSolved() || level === highestLevelNumber) {
      return;
    }

    loadLevel(level + 1);
  };

  const saveLevel = function (text, levelLimit) {
    if (!levelData.isValidLevel({ cells: text, limit: levelLimit })) {
      return false;
    }

    const nextLevelNumber = highestLevelNumber + 1;
    const updated = {
      ...savedLevels,
      [nextLevelNumber]: { cells: text, limit: levelLimit },
    };

    if (!levelsStorage.saveLevels(updated)) {
      return false;
    }

    savedLevels = updated;
    levels[nextLevelNumber] = savedLevels[nextLevelNumber];
    highestLevelNumber = nextLevelNumber;
    return true;
  };

  const undo = function () {
    if (history === null) {
      return;
    }

    cells = history.cells;
    moves = history.moves;
    history = history.previous;
  };

  const getCells = function () {
    return cells;
  };

  const getLimit = function () {
    return limit;
  };

  const setLimit = function (nextLimit) {
    if (!levelData.isValidLimit(nextLimit)) {
      return false;
    }

    limit = nextLimit;
    return true;
  };

  const movesText = function () {
    return "Moves " + moves + " / " + limit;
  };

  const getGameplayStatus = function () {
    if (isSolved() && level === highestLevelNumber) {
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

    handleBoardClick(paintRegionAt);
  };
  const getBoardBoundsWithBorder = (boardX, boardY, width, height) => {
    const border = 4;
    return {
      x: boardX - border,
      y: boardY - border,
      width: width + 2 * border,
      height: height + 2 * border,
    };
  };

  const drawCells = function () {
    const width = cols * cellSize;
    const height = rows * cellSize;

    r.DrawRectangleRec(
      getBoardBoundsWithBorder(boardX, boardY, width, height),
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
    const width = paletteWidth - paletteGap;

    for (let i = 0; i < paletteCount; i = i + 1) {
      const x = boardX + i * paletteWidth;

      if (i === selectedColor) {
        r.DrawRectangleRec(
          getBoardBoundsWithBorder(x, paletteY, width, paletteHeight),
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

  const drawGameplay = function () {
    const instruction =
      "Pick a color, then a region.  R: restart  U: undo  Esc: menu";

    r.DrawText("Level " + level, 16, 16, 24, screen.textColor);
    r.DrawText(movesText(), 290, 16, 24, screen.textColor);
    r.DrawText(getGameplayStatus(), 16, 56, 20, screen.textColor);
    r.DrawText(instruction, 16, 752, 14, screen.textColor);
    drawBoard();
  };

  return {
    screen,
    update,
    drawGameplay,
    drawBoard,
    loadLevel,
    startBlank,
    clearCells,
    loadCells,
    getCells,
    getLimit,
    setLimit,
    isSolved,
    hasMultipleColors,
    hasLost,
    movesText,
    undo,
    saveLevel,
    handleBoardClick,
    paintRegionAt,
    paintCellAt,
  };
};

module.exports = {
  createGame,
};
