# Kami

Kami is a color-based puzzle game built with JavaScript and [raylib](https://www.raylib.com/). The goal is to turn the entire board into one color within the allowed number of moves.

## Features

- Play built-in puzzle levels with three difficulty starting points.
- Enter a player name before starting a game.
- Choose a color palette for custom levels.
- Create custom levels using the level editor.
- Test a custom level before saving it.
- Set a move limit for custom levels.
- Undo moves while playing or testing.
- Save custom levels locally and load them in future sessions.
- Validate level data before loading or saving it.

## Requirements

- [Node.js](https://nodejs.org/)
- npm
- A platform supported by the `raylib` Node.js package

## Installation

Clone the repository:

```bash
git clone https://github.com/MunnaSiddabattula/Kami.git
cd Kami
```

Install the dependencies:

```bash
npm install
```

## Run the game

```bash
node main.js
```

## How to play

1. Choose **Play** from the main menu.
2. Enter your name and choose a difficulty.
3. Select a color from the palette.
4. Click a region on the board to fill the connected region with that color.
5. Continue until the entire board has one color.
6. Solve the board within the displayed move limit.

Difficulty starting levels:

| Difficulty | Starting level |
| ---------- | -------------- |
| Easy       | 1              |
| Medium     | 6              |
| Hard       | 12             |

## Controls

### Main menu

| Input       | Action                     |
| ----------- | -------------------------- |
| Up / Down   | Change the selected option |
| Enter       | Select the option          |
| Mouse click | Select Play or Create      |

### Player setup

| Input       | Action                         |
| ----------- | ------------------------------ |
| Type        | Enter your player name         |
| Backspace   | Remove the last character      |
| Up / Down   | Choose the difficulty          |
| Enter       | Start at the selected difficulty |
| Esc         | Return to the main menu        |

### Playing a level

| Input                 | Action                                             |
| --------------------- | -------------------------------------------------- |
| Click a palette color | Select a color                                     |
| Click a board region  | Fill the connected region with the selected color |
| R                     | Restart the current level                          |
| U                     | Undo the previous move                             |
| N                     | Go to the next level after solving                 |
| Esc                   | Return to the main menu                            |

### Choosing colors for a custom level

| Input                 | Action                                  |
| --------------------- | --------------------------------------- |
| Click a color tile    | Select or deselect that color           |
| Enter / Click Start   | Continue with the selected colors       |
| Esc                   | Return to the main menu                 |

At least two colors must be selected before starting the level editor.

### Creating a level

| Input              | Action                                 |
| ------------------ | -------------------------------------- |
| Click a board cell | Paint the cell with the selected color |
| Click a palette color | Change the selected paint color      |
| Left / Right       | Decrease / increase the move limit     |
| C                  | Clear the board                        |
| Enter              | Test the level                         |

### Testing a level

| Input                 | Action                          |
| --------------------- | ------------------------------- |
| Click a palette color | Select a color                  |
| Click a board region  | Make a move                     |
| R                     | Restore the level draft         |
| U                     | Undo the previous move          |
| N                     | Save the level after solving it |

## Project structure

| File                | Responsibility                                            |
| ------------------- | --------------------------------------------------------- |
| `main.js`           | Starts the application and runs the game loop             |
| `sketch.js`         | Initializes the window and coordinates the game scenes    |
| `game.js`           | Manages gameplay, board state, levels, and player actions |
| `gameRenderer.js`   | Draws the board, palette, and gameplay information        |
| `gameState.js`      | Manages game state, move history, undo, and status         |
| `board.js`          | Defines board dimensions and cell-position calculations   |
| `floodFill.js`      | Finds and recolors connected board regions                |
| `create.js`         | Handles the custom level editor and test mode             |
| `colorPicker.js`    | Handles custom-level color selection                      |
| `setupScreen.js`    | Handles player name and difficulty selection              |
| `menu.js`           | Implements the main menu                                  |
| `levels.js`         | Defines colors, built-in levels, and level validation     |
| `levelsStorage.js`  | Reads and writes saved custom levels                      |
| `saved-levels.json` | Stores custom levels locally                              |

## Custom level storage

Custom levels are stored in `saved-levels.json` in the project directory. Saved levels are added after the built-in levels when the game starts, and newly created levels are written to this file.

Keep a backup of `saved-levels.json` if you want to preserve your custom levels when moving or resetting the project.
