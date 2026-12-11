const r = require("raylib");
const g = require("./game");
const c = require("./create");

const playBox = { x: 160, y: 350, width: 180, height: 44 };
const createBox = { x: 160, y: 410, width: 180, height: 44 };

const running = function () {
  return !r.WindowShouldClose();
};

const setup = function () {
  const screen = g.createScreen();
  const colors = g.createColors();
  const board = g.createBoard();

  const pixels = g.createPixels();
  const menu = { current: "menu", selected: 0 };

  r.SetTraceLogLevel(r.LOG_NONE);
  r.InitWindow(screen.width, screen.height, "Kami");
  r.SetTargetFPS(60);

  return {
    screen,
    colors,
    board,
    pixels,
    menu,
    draft: c.createDraft(),
  };
};

const isInBox = function (box, mouseX, mouseY) {
  return (
    mouseX >= box.x &&
    mouseX < box.x + box.width &&
    mouseY >= box.y &&
    mouseY < box.y + box.height
  );
};

const chooseOption = function (world, option) {
  world.menu.selected = option;

  if (option === 0) {
    g.loadLevel(world.board, 1);
    world.menu.current = "play";
    return;
  }

  c.startCreate(world.board);
  world.menu.current = "create";
};

const updateMenu = function (world) {
  if (r.IsKeyPressed(r.KEY_UP) || r.IsKeyPressed(r.KEY_DOWN)) {
    world.menu.selected = 1 - world.menu.selected;
  }

  if (r.IsKeyPressed(r.KEY_ENTER)) {
    chooseOption(world, world.menu.selected);
    return;
  }

  if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
    return;
  }

  const mouseX = r.GetMouseX();
  const mouseY = r.GetMouseY();

  if (isInBox(playBox, mouseX, mouseY)) {
    chooseOption(world, 0);
    return;
  }

  if (isInBox(createBox, mouseX, mouseY)) {
    chooseOption(world, 1);
  }
};

const updateState = function (board) {
  if (r.IsKeyPressed(r.KEY_R)) {
    g.loadLevel(board, board.level);
  }

  if (r.IsKeyPressed(r.KEY_N)) {
    g.goToNextLevel(board);
  }

  if (r.IsKeyPressed(r.KEY_U)) {
    g.undo(board);
  }
};

const getCellColor = function (board, pixels) {
  if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
    return;
  }

  const mouseX = r.GetMouseX();
  const mouseY = r.GetMouseY();

  if (mouseY >= pixels.y) {
    g.pickPixel(pixels, board.x, mouseX);
    return;
  }

  g.paint(board, pixels.picked, mouseX, mouseY);
};

const update = function (world) {
  const scene = world.menu.current;

  if (scene === "menu") {
    updateMenu(world);
    return;
  }

  if (scene === "create") {
    c.updateCreate(world);
    return;
  }

  if (scene === "test") {
    c.updateTest(world, getCellColor);
    return;
  }

  updateState(world.board);
  getCellColor(world.board, world.pixels);
};

const drawOption = function (box, label, selected, screen) {
  const fill = selected ? screen.textColor : screen.background;
  const text = selected ? screen.background : screen.textColor;

  r.DrawRectangle(box.x, box.y, box.width, box.height, fill);
  r.DrawRectangleLines(box.x, box.y, box.width, box.height, screen.textColor);
  r.DrawText(label, box.x + 20, box.y + 8, 32, text);
};

const drawMenu = function (menu, screen) {
  r.DrawText("Kami", 110, 220, 48, screen.textColor);
  drawOption(playBox, "Play", menu.selected === 0, screen);
  drawOption(createBox, "Create", menu.selected === 1, screen);
  r.DrawText(
    "Up/Down or click, Enter to select",
    60,
    752,
    16,
    screen.textColor,
  );
};

const drawText = function (screen, board) {
  const moves = "Moves " + board.moves + " / " + board.limit;
  const hint = "Pick a color, then a region.  R: restart  U: undo";

  r.DrawText("Level " + board.level, 16, 16, 24, screen.textColor);
  r.DrawText(moves, 290, 16, 24, screen.textColor);
  r.DrawText(g.getStatus(board), 16, 56, 20, screen.textColor);
  r.DrawText(hint, 16, 752, 14, screen.textColor);
};

const drawHeader = function (world) {
  if (world.menu.current === "create") {
    c.drawCreateText(world.screen, world.board);
    return;
  }

  if (world.menu.current === "test") {
    c.drawTestText(world.screen, world.board);
    return;
  }

  drawText(world.screen, world.board);
};

const drawBoard = function (board, colors, screen) {
  const border = 4;
  const width = board.cols * board.cell;
  const height = board.rows * board.cell;

  r.DrawRectangle(
    board.x - border,
    board.y - border,
    width + 2 * border,
    height + 2 * border,
    screen.textColor,
  );

  for (let row = 0; row < board.rows; row = row + 1) {
    for (let col = 0; col < board.cols; col = col + 1) {
      const color = colors[board.cells[row * board.cols + col]];

      r.DrawRectangle(
        board.x + col * board.cell,
        board.y + row * board.cell,
        board.cell,
        board.cell,
        color,
      );
    }
  }
};

const drawPixels = function (pixels, colors, screen, boardX) {
  const border = 4;
  const width = pixels.width - pixels.gap;

  for (let i = 0; i < pixels.count; i = i + 1) {
    const x = boardX + i * pixels.width;

    if (i === pixels.picked) {
      r.DrawRectangle(
        x - border,
        pixels.y - border,
        width + 2 * border,
        pixels.height + 2 * border,
        screen.textColor,
      );
    }
    r.DrawRectangle(x, pixels.y, width, pixels.height, colors[i]);
  }
};

const draw = function (world) {
  r.BeginDrawing();
  r.ClearBackground(world.screen.background);

  if (world.menu.current === "menu") {
    drawMenu(world.menu, world.screen);
  } else {
    drawHeader(world);
    drawBoard(world.board, world.colors, world.screen);
    drawPixels(world.pixels, world.colors, world.screen, world.board.x);
  }

  r.EndDrawing();
};

const teardown = function () {
  r.CloseWindow();
};

module.exports = {
  running,
  setup,
  update,
  draw,
  teardown,
};
