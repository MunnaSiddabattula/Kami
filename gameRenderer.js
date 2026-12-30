const r = require("raylib");
const board = require("./board");
const gameState = require("./gameState");

const textColor = { r: 60, g: 52, b: 46, a: 255 };
const paletteY = 685;
const paletteWidth = 74;
const paletteHeight = 48;
const paletteGap = 8;
const paletteCount = 6;

const drawCells = function (cells, colors) {
  const width = board.cols * board.cellSize;
  const height = board.rows * board.cellSize;

  r.DrawRectangleRec(
    board.getBoardBoundsWithBorder(board.boardX, board.boardY, width, height),
    textColor,
  );

  for (let i = 0; i < board.cols * board.rows; i = i + 1) {
    const col = i % board.cols;
    const row = Math.floor(i / board.cols);

    r.DrawRectangle(
      board.boardX + col * board.cellSize,
      board.boardY + row * board.cellSize,
      board.cellSize,
      board.cellSize,
      colors[cells[i]],
    );
  }
};

const drawPalette = function (colors, selectedColor) {
  const width = paletteWidth - paletteGap;

  for (let i = 0; i < paletteCount; i = i + 1) {
    const x = board.boardX + i * paletteWidth;

    if (i === selectedColor) {
      r.DrawRectangleRec(
        board.getBoardBoundsWithBorder(x, paletteY, width, paletteHeight),
        textColor,
      );
    }

    r.DrawRectangle(x, paletteY, width, paletteHeight, colors[i]);
  }
};

const drawBoard = function (cells, colors, selectedColor) {
  drawCells(cells, colors);
  drawPalette(colors, selectedColor);
};

const drawGameplay = function (
  state,
  level,
  highestLevelNumber,
  colors,
  selectedColor,
) {
  const instruction =
    "Pick a color, then a region.  R: restart  U: undo  Esc: menu";

  r.DrawText("Level " + level, 16, 16, 24, textColor);
  r.DrawText(gameState.movesText(state), 290, 16, 24, textColor);
  r.DrawText(
    gameState.getGameplayStatus(state, level, highestLevelNumber),
    16,
    56,
    20,
    textColor,
  );
  r.DrawText(instruction, 16, 752, 14, textColor);
  drawBoard(state.cells, colors, selectedColor);
};

module.exports = {
  paletteY,
  paletteWidth,
  paletteCount,
  drawCells,
  drawPalette,
  drawBoard,
  drawGameplay,
};
