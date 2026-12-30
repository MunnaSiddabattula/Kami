const blankCell = "9";
const cols = 8;
const rows = 10;
const cellSize = 56;
const boardX = 16;
const boardY = 90;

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

const paintCellAt = function (cells, x, y, color) {
  const col = columnAt(x);
  const row = rowAt(y);

  if (!isInside(col, row)) {
    return cells;
  }

  const i = row * cols + col;
  return cells.slice(0, i) + color + cells.slice(i + 1);
};

const getBoardBoundsWithBorder = function (x, y, width, height) {
  const border = 4;
  return {
    x: x - border,
    y: y - border,
    width: width + 2 * border,
    height: height + 2 * border,
  };
};

module.exports = {
  blankCell,
  cols,
  rows,
  cellSize,
  boardX,
  boardY,
  createBlankBoard,
  isInside,
  columnAt,
  rowAt,
  paintCellAt,
  getBoardBoundsWithBorder,
};
