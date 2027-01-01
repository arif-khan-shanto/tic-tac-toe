# Tic-Tac-Toe

A tic-tac-toe game built with Next.js, React and Tailwind CSS.

## Features

- Two players on one device, with optional names
- Play against the computer as X or O, on easy, medium or hard (hard cannot be beaten on 3×3)
- 3×3, 4×4 and 5×5 boards: 3 in a row wins on 3×3, 4 in a row on the larger boards
- Scoreboard, kept separately for two-player games and for each difficulty
- Undo, hints, and a move list for looking back at earlier positions
- Light and dark themes, and sound effects that can be turned off
- Arrow-key control and screen reader labels
- The game, score and settings are saved in the browser and survive a refresh

## Getting started

Requires Node.js 22.13 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm run dev`   | Start the development server     |
| `npm run build` | Build for production             |
| `npm start`     | Serve the production build       |
| `npm run lint`  | Check the code with ESLint       |
| `npm test`      | Run the unit tests               |

## Project structure

```
src/app/         Page, layout and global styles
src/components/  Board, scoreboard, settings and other UI
src/hooks/       useGame, which connects the UI to the game
src/lib/         Rules, computer player, saved state and sound
tests/           Unit tests for the rules, computer player and state
```
