const r = require("raylib");
const board = require("./board");
const gameState = require("./gameState");

const textColor = { r: 60, g: 52, b: 46, a: 255 };
const paletteY = 685;
const paletteTotalWidth = board.cols * board.cellSize;
const paletteHeight = 48;
const paletteGap = 8;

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

const paletteSlotStart = function (index, count) {
  return board.boardX + Math.floor((index * paletteTotalWidth) / count);
};

const drawPalette = function (colors, selectedColor, palette) {
  const count = palette.length;

  for (let i = 0; i < count; i = i + 1) {
    const x = paletteSlotStart(i, count);
    const gap = i === count - 1 ? 0 : paletteGap;
    const width = paletteSlotStart(i + 1, count) - x - gap;

    if (i === selectedColor) {
      r.DrawRectangleRec(
        board.getBoardBoundsWithBorder(x, paletteY, width, paletteHeight),
        textColor,
      );
    }

    r.DrawRectangle(x, paletteY, width, paletteHeight, colors[palette[i]]);
  }
};

const drawBoard = function (cells, colors, selectedColor, palette) {
  drawCells(cells, colors);
  drawPalette(colors, selectedColor, palette);
};

const drawGameplay = function (
  state,
  level,
  highestLevelNumber,
  colors,
  selectedColor,
  playerName,
  palette,
) {
  const instruction =
    "Pick a color, then a region.  R: restart  U: undo  Esc: menu";

  r.DrawText("Level " + level, 16, 16, 24, textColor);
  r.DrawText(gameState.movesText(state), 290, 16, 24, textColor);
  r.DrawText(
    gameState.getGameplayStatus(state, level, highestLevelNumber, playerName),
    16,
    56,
    20,
    textColor,
  );
  r.DrawText(instruction, 16, 752, 14, textColor);
  drawBoard(state.cells, colors, selectedColor, palette);
};

module.exports = {
  paletteY,
  paletteTotalWidth,
  paletteSlotStart,
  drawCells,
  drawPalette,
  drawBoard,
  drawGameplay,
};
