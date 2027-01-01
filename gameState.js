const board = require("./board");

const createState = function (cells, limit) {
  return { cells, moves: 0, limit, history: null };
};

const isSolved = function (cells) {
  if (cells.length === 0 || cells[0] === board.blankCell) {
    return false;
  }

  return [...cells].every(function (cell) {
    return cell === cells[0];
  });
};

const hasMultipleColors = function (cells) {
  return [...cells].some(function (cell) {
    return cell !== cells[0];
  });
};

const hasLost = function (state) {
  return !isSolved(state.cells) && state.moves >= state.limit;
};

const saveGameState = function (state) {
  return {
    ...state,
    history: {
      cells: state.cells,
      moves: state.moves,
      previous: state.history,
    },
  };
};

const undo = function (state) {
  if (state.history === null) {
    return state;
  }

  return {
    ...state,
    cells: state.history.cells,
    moves: state.history.moves,
    history: state.history.previous,
  };
};

const movesText = function (state) {
  return "Moves " + state.moves + " / " + state.limit;
};

const rateDifficulty = function (state) {
  const usedRatio = state.moves / state.limit;

  if (usedRatio <= 0.5) {
    return "Easy";
  }

  if (usedRatio <= 0.8) {
    return "Medium";
  }

  return "Hard";
};

const getGameplayStatus = function (
  state,
  level,
  highestLevelNumber,
  playerName,
) {
  if (isSolved(state.cells) && level === highestLevelNumber) {
    return playerName + ", all levels solved! R to replay.";
  }

  if (isSolved(state.cells)) {
    return (
      playerName + ", solved (" + rateDifficulty(state) + ")! N for next level."
    );
  }

  if (hasLost(state)) {
    return playerName + ", out of moves! U undo, R restart";
  }

  return playerName + ", make the whole board one color.";
};

module.exports = {
  createState,
  isSolved,
  hasMultipleColors,
  hasLost,
  saveGameState,
  undo,
  movesText,
  getGameplayStatus,
};
