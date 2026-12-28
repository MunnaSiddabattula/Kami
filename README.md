# Kami

Kami is a color-based puzzle game built with JavaScript and [raylib](https://www.raylib.com/). The goal is to turn the entire board into one color within the allowed number of moves.

## Features

- Play built-in puzzle levels.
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
2. Select a color from the palette.
3. Click a region on the board to change its color.
4. Continue until the entire board has one color.
5. Solve the board within the displayed move limit.

## Controls

### Main menu

| Input       | Action                     |
| ----------- | -------------------------- |
| Up / Down   | Change the selected option |
| Enter       | Select the option          |
| Mouse click | Select Play or Create      |

### Playing a level

| Input                 | Action                                            |
| --------------------- | ------------------------------------------------- |
| Click a palette color | Select a color                                    |
| Click a board region  | Fill the connected region with the selected color |
| R                     | Restart the current level                         |
| U                     | Undo the previous move                            |
| N                     | Go to the next level after solving                |
| Esc                   | Return to the main menu                           |

### Creating a level

| Input              | Action                                 |
| ------------------ | -------------------------------------- |
| Click a board cell | Paint the cell with the selected color |
| Left / Right       | Decrease / increase the move limit     |
| C                  | Clear the board                        |
| Enter              | Test the level                         |
| Esc                | Return to the main menu                |

### Testing a level

| Input                 | Action                          |
| --------------------- | ------------------------------- |
| Click a palette color | Select a color                  |
| Click a board region  | Make a move                     |
| R                     | Restore the level draft         |
| U                     | Undo the previous move          |
| N                     | Save the level after solving it |
| Esc                   | Return to editing               |

## Project structure

| File                | Responsibility                                          |
| ------------------- | ------------------------------------------------------- |
| `main.js`           | Starts the application and runs the game loop           |
| `sketch.js`         | Initializes the window and coordinates the game scenes  |
| `game.js`           | Manages the board, gameplay, rendering, moves, and undo |
| `create.js`         | Handles the custom level editor and test mode           |
| `menu.js`           | Implements the main menu                                |
| `levels.js`         | Defines colors, built-in levels, and level validation   |
| `levelsStorage.js`  | Loads, validates, and saves custom levels               |
| `saved-levels.json` | Stores custom levels locally                            |

## Custom level storage

Custom levels are stored in `saved-levels.json` in the project directory. The game loads valid saved levels when it starts and appends newly saved levels after the built-in levels.

Keep a backup of `saved-levels.json` if you want to preserve your custom levels when moving or resetting the project.
