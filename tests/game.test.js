import assert from "node:assert/strict";
import { test } from "node:test";
import { getLines, getPosition } from "../src/lib/game.js";

test("each board size has the expected number of winning lines", () => {
  assert.equal(getLines(3).length, 8);
  assert.equal(getLines(4).length, 10);
  assert.equal(getLines(5).length, 28);
});

test("X starts and turns alternate", () => {
  assert.equal(getPosition([], 3).nextMark, "X");
  const { squares, nextMark } = getPosition([4, 0], 3);
  assert.equal(squares[4], "X");
  assert.equal(squares[0], "O");
  assert.equal(nextMark, "X");
});

test("detects a win and its squares", () => {
  const position = getPosition([0, 3, 1, 4, 2], 3);
  assert.equal(position.winner, "X");
  assert.deepEqual(position.winningSquares, [0, 1, 2]);
  assert.equal(position.isOver, true);
});

test("a win on the last square is not a draw", () => {
  const position = getPosition([0, 1, 2, 3, 4, 5, 7, 6, 8], 3);
  assert.equal(position.winner, "X");
  assert.equal(position.isDraw, false);
});

test("detects a draw", () => {
  const position = getPosition([0, 1, 2, 4, 3, 5, 7, 6, 8], 3);
  assert.equal(position.winner, null);
  assert.equal(position.isDraw, true);
});

test("lines do not wrap around the edge of the board", () => {
  // X holds 3, 4, 5 and 6 on a 5x5 board: consecutive indexes, two rows.
  assert.equal(getPosition([3, 20, 4, 22, 5, 24, 6], 5).winner, null);
});

test("highlights every line completed by one move", () => {
  // X fills row 1 and column 1 of a 5x5 board, meeting in the corner.
  const { winningSquares } = getPosition(
    [1, 24, 2, 23, 3, 21, 5, 19, 10, 18, 15, 16, 0],
    5,
  );
  assert.deepEqual(
    winningSquares.toSorted((a, b) => a - b),
    [0, 1, 2, 3, 5, 10, 15],
  );
});
