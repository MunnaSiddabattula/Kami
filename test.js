const assert = require("assert");
const Module = require("module");

// Fake raylib: input is set by the tests, drawing does nothing.
const input = { pressed: null, click: null };

const fakeRaylib = new Proxy(
  {
    IsKeyPressed: (key) => input.pressed === key,
    IsMouseButtonPressed: () => input.click !== null,
    GetMouseX: () => (input.click ? input.click.x : 0),
    GetMouseY: () => (input.click ? input.click.y : 0),
  },
  {
    get(target, key) {
      if (key in target) {
        return target[key];
      }

      if (/^(KEY_|MOUSE_|LOG_)/.test(key)) {
        return key;
      }

      return () => {};
    },
  },
);

const originalLoad = Module._load;

Module._load = function (request) {
  if (request === "raylib") {
    return fakeRaylib;
  }

  return originalLoad.apply(this, arguments);
};

const levelData = require("./levels");
const storage = require("./storage");
const { createGame } = require("./game");
const { createLevelEditor } = require("./levelEditor");

// Stop the tests from reading or writing the real saved-levels.json.
storage.loadLevels = function () {
  return {};
};
storage.saveLevels = function () {};

const cellCenter = function (col, row) {
  return { x: 16 + col * 56 + 28, y: 90 + row * 56 + 28 };
};

const clickCell = function (editor, col, row) {
  const point = cellCenter(col, row);

  input.click = point;
  editor.update();
  input.click = null;
};

const press = function (editor, key) {
  input.pressed = key;
  editor.update();
  input.pressed = null;
};

const testLevelData = function () {
  const levels = levelData.createLevels();
  const colors = levelData.createColors();
  const numbers = Object.keys(levels);

  assert.strictEqual(numbers.length, 16);

  for (const levelNumber of numbers) {
    const cells = levels[levelNumber].cells;

    assert.strictEqual(cells.length, 80, "level " + levelNumber);

    for (const cell of cells) {
      assert.ok(colors[cell] !== undefined, "level " + levelNumber);
    }
  }
};

const testCheckLevels = function () {
  const good = { cells: "0".repeat(80), limit: 3 };
  const badColor = { cells: "7" + "0".repeat(79), limit: 3 };
  const badLimit = { cells: "0".repeat(80), limit: 0 };
  const badLength = { cells: "0".repeat(79), limit: 3 };
  const kept = storage.checkLevels(
    { 17: good, 18: badColor, 19: good, 20: badLimit, 21: badLength },
    17,
  );

  assert.strictEqual(Object.keys(kept).length, 2);
  assert.deepStrictEqual(kept[17], good);
  assert.deepStrictEqual(kept[18], good);
  assert.strictEqual(kept[19], undefined);
};

const testCheckLevelsRenumbersGaps = function () {
  const first = { cells: "1".repeat(80), limit: 2 };
  const second = { cells: "2".repeat(80), limit: 5 };
  const kept = storage.checkLevels(
    { 17: first, 18: { cells: "x", limit: 2 }, 19: second },
    17,
  );

  assert.deepStrictEqual(kept[17], first);
  assert.deepStrictEqual(kept[18], second);
  assert.strictEqual(kept[19], undefined);
};

const testIgnoresBadKeys = function () {
  const kept = storage.checkLevels({ abc: { cells: "0", limit: 1 } }, 17);

  assert.deepStrictEqual(kept, {});
};

const testPaintFloodsRegion = function () {
  const game = createGame();
  const point = cellCenter(0, 0);

  game.loadCells("9" + "0".repeat(79), 4);
  game.paintRegionAt(point.x, point.y);

  assert.ok(game.isSolved());
  assert.strictEqual(game.movesText(), "Moves 1 / 4");
};

const testPaintSameColorDoesNothing = function () {
  const game = createGame();
  const point = cellCenter(0, 0);

  game.loadCells("0" + "1".repeat(79), 4);
  game.paintRegionAt(point.x, point.y);

  assert.strictEqual(game.movesText(), "Moves 0 / 4");
};

const testUndoRestoresBoard = function () {
  const game = createGame();
  const point = cellCenter(0, 0);
  const start = "9" + "0".repeat(79);

  game.loadCells(start, 4);
  game.paintRegionAt(point.x, point.y);
  game.undo();

  assert.ok(!game.isSolved());
  assert.strictEqual(game.getCells(), start);
};

const testMoveLimitStopsPainting = function () {
  const game = createGame();
  const start = "9" + "1" + "0".repeat(78);

  game.loadCells(start, 1);
  game.paintRegionAt(cellCenter(0, 0).x, cellCenter(0, 0).y);

  assert.ok(game.hasLost());
  assert.ok(!game.isSolved());

  const afterLimit = game.getCells();

  game.paintRegionAt(cellCenter(1, 0).x, cellCenter(1, 0).y);

  assert.strictEqual(game.getCells(), afterLimit);
  assert.strictEqual(game.movesText(), "Moves 1 / 1");
};

const testEditorEscapeAndSubmit = function () {
  const game = createGame();
  let backCount = 0;
  const editor = createLevelEditor(game, function () {
    backCount = backCount + 1;
  });

  editor.start();

  // The blank board is already one color, so Enter must not start a test.
  press(editor, "KEY_ENTER");
  press(editor, "KEY_ESCAPE");
  assert.strictEqual(backCount, 1);
};

const testEditorLimitClamps = function () {
  const game = createGame();
  const editor = createLevelEditor(game, function () {});

  editor.start();

  for (let i = 0; i < 25; i = i + 1) {
    press(editor, "KEY_RIGHT");
  }

  assert.strictEqual(game.getLimit(), 20);

  for (let i = 0; i < 25; i = i + 1) {
    press(editor, "KEY_LEFT");
  }

  assert.strictEqual(game.getLimit(), 1);
};

const testEditorToTestAndBack = function () {
  const game = createGame();
  let backCount = 0;
  const editor = createLevelEditor(game, function () {
    backCount = backCount + 1;
  });

  editor.start();
  game.loadCells("9" + "0".repeat(79), 3);

  press(editor, "KEY_ENTER");
  press(editor, "KEY_ESCAPE");
  assert.strictEqual(backCount, 0);

  press(editor, "KEY_ESCAPE");
  assert.strictEqual(backCount, 1);
};

const testTestModeResetAndLimit = function () {
  const game = createGame();
  const editor = createLevelEditor(game, function () {});
  const start = "9" + "1" + "0".repeat(78);

  editor.start();
  game.loadCells(start, 1);
  press(editor, "KEY_ENTER");

  clickCell(editor, 0, 0);
  assert.ok(game.hasLost());

  const lostBoard = game.getCells();

  clickCell(editor, 1, 0);
  assert.strictEqual(game.getCells(), lostBoard);

  press(editor, "KEY_R");
  assert.strictEqual(game.getCells(), start);
  assert.strictEqual(game.movesText(), "Moves 0 / 1");
};

const testTestModeUndo = function () {
  const game = createGame();
  const editor = createLevelEditor(game, function () {});
  const start = "9" + "0".repeat(79);

  editor.start();
  game.loadCells(start, 3);
  press(editor, "KEY_ENTER");

  clickCell(editor, 0, 0);
  assert.ok(game.isSolved());

  press(editor, "KEY_U");
  assert.ok(!game.isSolved());
  assert.strictEqual(game.getCells(), start);
};

const runTests = function () {
  testLevelData();
  testCheckLevels();
  testCheckLevelsRenumbersGaps();
  testIgnoresBadKeys();
  testPaintFloodsRegion();
  testPaintSameColorDoesNothing();
  testUndoRestoresBoard();
  testMoveLimitStopsPainting();
  testEditorEscapeAndSubmit();
  testEditorLimitClamps();
  testEditorToTestAndBack();
  testTestModeResetAndLimit();
  testTestModeUndo();
};

runTests();
console.log("All tests passed.");
