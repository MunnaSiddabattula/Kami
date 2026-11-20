const r = require("raylib");
const g = require("./game");

const running = function () {
  return !r.WindowShouldClose();
}

const setup = function () {
  const screen = g.createScreen();
  const colors = g.createColors();
  const board = g.createBoard();
  const pixels = g.createPixels();
  r.SetTraceLogLevel(r.LOG_NONE);
  r.InitWindow(screen.width, screen.height, "Flood Fold");
  r.SetTargetFPS(60);
  g.loadLevel(board, 5);

  return {
    screen,
    colors,
    board,
    pixels,
  };
}

const updateKeys = function (board) {
  if (r.IsKeyPressed(r.KEY_R)) {
    g.loadLevel(board, board.level);
  }

  if (r.IsKeyPressed(r.KEY_N)) {
    g.goToNextLevel(board);
  }

  if (r.IsKeyPressed(r.KEY_U)) {
    g.undo(board);
  }
}

const updateMouse = function (board, pixels) {
  if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
    return;
  }

  const mouseX = r.GetMouseX();
  const mouseY = r.GetMouseY();

  if (mouseY >= pixels.top) {
    g.pickPixel(pixels, board.left, mouseX);
    return;
  }

  g.paint(board, pixels.picked, mouseX, mouseY);
}

const update = function (world) {
  updateKeys(world.board);
  updateMouse(world.board, world.pixels);
}

const drawText = function (screen, board) {
  const moves = "Moves " + board.moves + " / " + board.limit;
  const hint = "Pick a color, then a region.  R: restart  U: undo";

  r.DrawText("Level " + board.level, 16, 16, 24, screen.ink);
  r.DrawText(moves, 290, 16, 24, screen.ink);
  r.DrawText(g.getStatus(board), 16, 56, 20, screen.ink);
  r.DrawText(hint, 16, 752, 14, screen.ink);
}

const drawBoard = function (board, colors, screen) {
  const border = 4;
  const width = board.cols * board.cell;
  const height = board.rows * board.cell;

  r.DrawRectangle(
    board.left - border, board.top - border,
    width + 2 * border, height + 2 * border, screen.ink
  );

  for (let row = 0; row < board.rows; row = row + 1) {
    for (let col = 0; col < board.cols; col = col + 1) {
      const color = colors[board.cells[row * board.cols + col]];

      r.DrawRectangle(
        board.left + col * board.cell, board.top + row * board.cell,
        board.cell, board.cell, color
      );
    }
  }
}

const drawPixels = function (pixels, colors, screen, left) {
  const border = 4;
  const width = pixels.width - pixels.gap;

  for (let i = 0; i < pixels.count; i = i + 1) {
    const x = left + i * pixels.width;

    if (i === pixels.picked) {
      r.DrawRectangle(
        x - border, pixels.top - border,
        width + 2 * border, pixels.height + 2 * border, screen.ink
      );
    }

    r.DrawRectangle(x, pixels.top, width, pixels.height, colors[i]);
  }
}

const draw = function (world) {
  r.BeginDrawing();
  r.ClearBackground(world.screen.background);

  drawText(world.screen, world.board);
  drawBoard(world.board, world.colors, world.screen);
  drawPixels(world.pixels, world.colors, world.screen, world.board.left);

  r.EndDrawing();
}

const teardown = function () {
  r.CloseWindow();
}

module.exports = {
  running,
  setup,
  update,
  draw,
  teardown,
};