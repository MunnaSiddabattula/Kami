const r = require("raylib");
const levelData = require("./levels");
const levelsStorage = require("./levelsStorage");
const board = require("./board");
const floodFill = require("./floodFill");
const gameState = require("./gameState");
const renderer = require("./gameRenderer");

const defaultLimit = 2;

const createScreen = function () {
  return {
    width: 480,
    height: 780,
    background: { r: 244, g: 235, b: 217, a: 255 },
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

  let state = gameState.createState("", 0);
  let level = 0;
  let selectedColor = 0;
  let highestLevelNumber = builtInLevelCount + Object.keys(savedLevels).length;

  const selectPaletteColorAt = function (x) {
    const number = Math.floor((x - board.boardX) / renderer.paletteWidth);

    if (number >= 0 && number < renderer.paletteCount) {
      selectedColor = number;
    }
  };

  const handleBoardClick = function (action) {
    const click = getLeftMouseClick();

    if (!click) {
      return;
    }

    if (click.y >= renderer.paletteY) {
      selectPaletteColorAt(click.x);
      return;
    }

    action(click.x, click.y);
  };

  const paintRegionAt = function (x, y) {
    if (gameState.isSolved(state.cells) || gameState.hasLost(state)) {
      return;
    }

    const next = floodFill.paintRegionAt(
      state.cells,
      x,
      y,
      String(selectedColor),
    );

    if (next === null) {
      return;
    }

    state = {
      ...gameState.saveGameState(state),
      cells: next,
      moves: state.moves + 1,
    };
  };

  const paintCellAt = function (x, y) {
    let cellsCopy = null;
    const cells = board.paintCellAt(state.cells, x, y, String(selectedColor));
    if (cells === cellsCopy) {
      return;
    }
    cellsCopy = cells;
    state = { ...state, cells };
  };

  const loadCells = function (text, nextLimit) {
    if (!levelData.isValidCells(text)) {
      return false;
    }

    if (!levelData.isValidLimit(nextLimit)) {
      return false;
    }

    state = gameState.createState(text, nextLimit);
    return true;
  };

  const clearCells = function () {
    return loadCells(board.createBlankBoard(), state.limit);
  };

  const startBlank = function () {
    level = 0;
    return loadCells(board.createBlankBoard(), defaultLimit);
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
    if (!gameState.isSolved(state.cells) || level === highestLevelNumber) {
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
    state = gameState.undo(state);
  };

  const getCells = function () {
    return state.cells;
  };

  const getLimit = function () {
    return state.limit;
  };

  const setLimit = function (nextLimit) {
    if (!levelData.isValidLimit(nextLimit)) {
      return false;
    }

    state = { ...state, limit: nextLimit };
    return true;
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

  const drawBoard = function () {
    renderer.drawBoard(state.cells, colors, selectedColor);
  };

  const drawGameplay = function () {
    renderer.drawGameplay(
      state,
      level,
      highestLevelNumber,
      colors,
      selectedColor,
    );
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
    isSolved: function () {
      return gameState.isSolved(state.cells);
    },
    hasMultipleColors: function () {
      return gameState.hasMultipleColors(state.cells);
    },
    hasLost: function () {
      return gameState.hasLost(state);
    },
    movesText: function () {
      return gameState.movesText(state);
    },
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
