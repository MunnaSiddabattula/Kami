const board = require("./board");

const floodFillRegion = function (cells, col, row, regionColor, pickedColor) {
  if (!board.isInsideBoard(col, row)) {
    return cells;
  }

  const cellIndex = row * board.cols + col;

  if (cells[cellIndex] !== regionColor) {
    return cells;
  }

  let filled =
    cells.slice(0, cellIndex) + pickedColor + cells.slice(cellIndex + 1);
  filled = floodFillRegion(filled, col + 1, row, regionColor, pickedColor);
  filled = floodFillRegion(filled, col - 1, row, regionColor, pickedColor);
  filled = floodFillRegion(filled, col, row + 1, regionColor, pickedColor);
  filled = floodFillRegion(filled, col, row - 1, regionColor, pickedColor);
  return filled;
};

const paintRegionAt = function (cells, x, y, pickedColor) {
  const col = board.getColumnAt(x);
  const row = board.getRowAt(y);

  if (!board.isInsideBoard(col, row)) {
    return null;
  }

  const regionColor = cells[row * board.cols + col];

  if (regionColor === pickedColor) {
    return null;
  }

  return floodFillRegion(cells, col, row, regionColor, pickedColor);
};

module.exports = {
  floodFillRegion,
  paintRegionAt,
};
