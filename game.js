
const createScreen = function () {
  return {
    width: 480,
    height: 780,
    background: { r: 244, g: 235, b: 217, a: 255 },
    ink: { r: 60, g: 52, b: 46, a: 255 }
  };
}

const createColors = function () {
  return {
    0: { r: 232, g: 96, b: 76, a: 255 },
    1: { r: 242, g: 184, b: 75, a: 255 },
    2: { r: 42, g: 157, b: 143, a: 255 },
    3: { r: 38, g: 70, b: 83, a: 255 }
  };
}

const createBoard = function () {
  return {
    cols: 8,
    rows: 10,
    cell: 56,
    left: 16,
    top: 90,
    cells: "",
    previous: "",
    level: 0,
    lastLevel: 4,
    moves: 0,
    limit: 0
  };
}

const createPixels = function () {
  return {
    count: 4,
    top: 685,
    width: 112,
    height: 48,
    gap: 8,
    picked: 0
  };
}

const getCells = function (level) {
  if (level === 1) {
    return "0000000001111110012222100123321001233210" +
      "0123321001233210012222100111111000000000";
  }

  if (level === 2) {
    return "3333133333333133333331111333311111333111" +
      "1113311111122221002222220022222200222222";
  }

  if (level === 3) {
    return "2222231111111311333331113333333133333331" +
      "3333311100031111000011110000111100000111";
  }

    return "2222000022222111300001333300033331110333" +
      "3111203332222000222200002222000222202222";

}

const getLimit = function (level) {
  if (level === 1) {
    return 3;
  }

  return level === 4 ? 5 : 4;
}

const loadLevel = function (board, level) {
  board.level = level;
  board.cells = getCells(level);
  board.previous = "";
  board.moves = 0;
  board.limit = getLimit(level);
}

const isInside = function (board, col, row) {
  return col >= 0 && col < board.cols && row >= 0 && row < board.rows;
}

const isSolved = function (board) {
  for (let i = 1; i < board.cells.length; i = i + 1) {
    if (board.cells[i] !== board.cells[0]) {
      return false;
    }
  }

  return true;
}

const hasLost = function (board) {
  return !isSolved(board) && board.moves >= board.limit;
}


const fill = function (board, col, row, from, to) {
  const i = row * board.cols + col;

  if (!isInside(board, col, row) || board.cells[i] !== from) {
    return;
  }

  board.cells = board.cells.slice(0, i) + to + board.cells.slice(i + 1);
  fill(board, col + 1, row, from, to);
  fill(board, col - 1, row, from, to);
  fill(board, col, row + 1, from, to);
  fill(board, col, row - 1, from, to);
}


const paint = function (board, picked, mouseX, mouseY) {
  const col = Math.floor((mouseX - board.left) / board.cell);
  const row = Math.floor((mouseY - board.top) / board.cell);
  const from = board.cells[row * board.cols + col];
  const to = String(picked);

  if (isSolved(board) || hasLost(board) || !isInside(board, col, row)) {
    return;
  }

  if (from === to) {
    return;
  }

  board.previous = board.cells;
  board.moves = board.moves + 1;
  fill(board, col, row, from, to);
}


const pickPixel = function (pixels, left, mouseX) {
  const number = Math.floor((mouseX - left) / pixels.width);

  if (number >= 0 && number < pixels.count) {
    pixels.picked = number;
  }
}

const goToNextLevel = function (board) {
  if (!isSolved(board) || board.level === board.lastLevel) {
    return;
  }

  loadLevel(board, board.level + 1);
}


const undo = function (board) {
  if (board.previous === "") {
    return;
  }

  board.cells = board.previous;
  board.previous = "";
  board.moves = board.moves - 1;
}

const getStatus = function (board) {
  if (isSolved(board) && board.level === board.lastLevel) {
    return "All levels solved! R to replay.";
  }

  if (isSolved(board)) {
    return "Solved! Press N for next level.";
  }

  if (hasLost(board)) {
    return "Out of moves! U undo, R restart";
  }

  return "Make the whole board one color.";
}

module.exports = {
  createScreen,
  createColors,
  createBoard,
  createPixels,
  loadLevel,
  paint,
  pickPixel,
  goToNextLevel,
  undo,
  getStatus,
};
