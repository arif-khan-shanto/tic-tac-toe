import { getLines, isLineWon, otherMark } from "./game.js";

export const DIFFICULTIES = ["easy", "medium", "hard"];

// Plies to look ahead. 3x3 is searched to the end, so "hard" never loses there;
// bigger boards are cut off and scored with `evaluate` to stay responsive.
const SEARCH_DEPTH = { 3: 9, 4: 5, 5: 4 };

const WIN_SCORE = 1_000_000;

// Value of a line that only one player occupies, by how many squares they hold.
const LINE_VALUE = [0, 1, 10, 100];

const infoBySize = new Map();

/** Per-size lookups: squares from the centre outwards, and lines per square. */
function getBoardInfo(size) {
  if (!infoBySize.has(size)) {
    const lines = getLines(size);
    const indexes = Array.from({ length: size * size }, (_, i) => i);
    const middle = (size - 1) / 2;
    const distance = (i) =>
      Math.hypot(Math.floor(i / size) - middle, (i % size) - middle);

    infoBySize.set(size, {
      lines,
      centreFirst: [...indexes].sort((a, b) => distance(a) - distance(b)),
      linesThrough: indexes.map((i) => lines.filter((l) => l.includes(i))),
    });
  }
  return infoBySize.get(size);
}

function emptySquares(squares, size) {
  return getBoardInfo(size).centreFirst.filter((i) => !squares[i]);
}

function isWinningMove(squares, size, index, mark) {
  const before = squares[index];
  squares[index] = mark;
  const won = getBoardInfo(size).linesThrough[index].some((line) =>
    isLineWon(squares, line),
  );
  squares[index] = before;
  return won;
}

function evaluate(squares, size, mark) {
  let score = 0;
  for (const line of getBoardInfo(size).lines) {
    let mine = 0;
    let theirs = 0;
    for (const index of line) {
      if (squares[index] === mark) mine++;
      else if (squares[index]) theirs++;
    }
    if (!theirs) score += LINE_VALUE[mine];
    else if (!mine) score -= LINE_VALUE[theirs];
  }
  return score;
}

/** Score of playing `index`, from `mark`'s point of view. */
function scoreMove(squares, size, index, mark, depth, alpha, beta) {
  // Adding the remaining depth prefers quicker wins and slower losses.
  if (isWinningMove(squares, size, index, mark)) return WIN_SCORE + depth;
  squares[index] = mark;
  const score = -search(squares, size, otherMark(mark), depth - 1, -beta, -alpha);
  squares[index] = null;
  return score;
}

/** Negamax with alpha-beta pruning. */
function search(squares, size, mark, depth, alpha, beta) {
  const moves = emptySquares(squares, size);
  if (!moves.length) return 0;
  if (depth === 0) return evaluate(squares, size, mark);

  let best = -Infinity;
  for (const index of moves) {
    best = Math.max(
      best,
      scoreMove(squares, size, index, mark, depth, alpha, beta),
    );
    alpha = Math.max(alpha, best);
    if (alpha >= beta) break;
  }
  return best;
}

/** All equally good strongest moves, most central first. */
export function getBestMoves(squares, size, mark) {
  const board = [...squares];
  const depth = SEARCH_DEPTH[size];
  let best = -Infinity;
  let bestMoves = [];
  for (const index of emptySquares(board, size)) {
    // `best - 1` keeps ties inside the search window so their scores are exact.
    const score = scoreMove(board, size, index, mark, depth, best - 1, Infinity);
    if (score > best) {
      best = score;
      bestMoves = [index];
    } else if (score === best) {
      bestMoves.push(index);
    }
  }
  return bestMoves;
}

/** The square the computer plays. */
export function chooseMove(
  { squares, size, mark, difficulty },
  random = Math.random,
) {
  const pick = (moves) => moves[Math.floor(random() * moves.length)];
  const empty = emptySquares(squares, size);

  if (difficulty === "hard") return pick(getBestMoves(squares, size, mark));

  if (difficulty === "medium") {
    const board = [...squares];
    const completes = (who) =>
      empty.find((index) => isWinningMove(board, size, index, who));
    const urgent = completes(mark) ?? completes(otherMark(mark));
    if (urgent !== undefined) return urgent;
  }

  return pick(empty);
}
