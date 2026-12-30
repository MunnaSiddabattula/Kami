const board = require("./board");

const floodFillRegion = function (cells, col, row, regionColor, pickedColor) {
  if (!board.isInside(col, row)) {
    return cells;
  }

  const i = row * board.cols + col;

  if (cells[i] !== regionColor) {
    return cells;
  }

  let filled = cells.slice(0, i) + pickedColor + cells.slice(i + 1);
  filled = floodFillRegion(filled, col + 1, row, regionColor, pickedColor);
  filled = floodFillRegion(filled, col - 1, row, regionColor, pickedColor);
  filled = floodFillRegion(filled, col, row + 1, regionColor, pickedColor);
  filled = floodFillRegion(filled, col, row - 1, regionColor, pickedColor);
  return filled;
};

const paintRegionAt = function (cells, x, y, pickedColor) {
  const col = board.columnAt(x);
  const row = board.rowAt(y);

  if (!board.isInside(col, row)) {
    return null;
  }

  const from = cells[row * board.cols + col];

  if (from === pickedColor) {
    return null;
  }

  return floodFillRegion(cells, col, row, from, pickedColor);
};

module.exports = {
  floodFillRegion,
  paintRegionAt,
};
