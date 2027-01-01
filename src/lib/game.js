// Pure game rules. A game is just the list of squares played, in order:
// X always plays the even plies (0, 2, 4...) and O the odd ones.

export const MARKS = ["X", "O"];
export const BOARD_SIZES = [3, 4, 5];

// How many in a row are needed to win on each board size.
export const WIN_LENGTH = { 3: 3, 4: 4, 5: 4 };

const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

const linesBySize = new Map();

/** Every winning line on a board of the given size, as arrays of indexes. */
export function getLines(size) {
  if (!linesBySize.has(size)) linesBySize.set(size, buildLines(size));
  return linesBySize.get(size);
}

function buildLines(size) {
  const length = WIN_LENGTH[size];
  const lines = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      for (const [rowStep, colStep] of DIRECTIONS) {
        const endRow = row + rowStep * (length - 1);
        const endCol = col + colStep * (length - 1);
        if (endRow >= size || endCol >= size || endCol < 0) continue;
        lines.push(
          Array.from(
            { length },
            (_, i) => (row + rowStep * i) * size + col + colStep * i,
          ),
        );
      }
    }
  }
  return lines;
}

export function otherMark(mark) {
  return mark === "X" ? "O" : "X";
}

export function markAtPly(ply) {
  return MARKS[ply % 2];
}

export function isLineWon(squares, line) {
  const mark = squares[line[0]];
  return Boolean(mark) && line.every((index) => squares[index] === mark);
}

/** Everything the UI needs to know about the board after `moves`. */
export function getPosition(moves, size) {
  const squares = Array(size * size).fill(null);
  moves.forEach((index, ply) => {
    squares[index] = markAtPly(ply);
  });

  // One move can complete several lines on bigger boards; highlight them all.
  const winningSquares = [
    ...new Set(
      getLines(size)
        .filter((line) => isLineWon(squares, line))
        .flat(),
    ),
  ];
  const winner = winningSquares.length ? squares[winningSquares[0]] : null;
  const isDraw = !winner && moves.length === squares.length;

  return {
    squares,
    winner,
    winningSquares,
    isDraw,
    isOver: Boolean(winner) || isDraw,
    nextMark: markAtPly(moves.length),
  };
}

export function describeSquare(index, size) {
  return `row ${Math.floor(index / size) + 1}, column ${(index % size) + 1}`;
}
