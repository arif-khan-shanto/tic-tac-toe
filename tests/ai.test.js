import assert from "node:assert/strict";
import { test } from "node:test";
import { DIFFICULTIES, chooseMove, getBestMoves } from "../src/lib/ai.js";
import { BOARD_SIZES, getPosition } from "../src/lib/game.js";

/** Play every possible human game against every move "hard" might choose. */
function findHardLoss(computerMark) {
  const seen = new Set();
  const visit = (moves) => {
    const { squares, winner, isOver, nextMark } = getPosition(moves, 3);
    const key = squares.map((mark) => mark ?? "-").join("");
    if (seen.has(key)) return null;
    seen.add(key);
    if (isOver) return winner && winner !== computerMark ? moves : null;

    const replies =
      nextMark === computerMark
        ? getBestMoves(squares, 3, nextMark)
        : squares.flatMap((mark, index) => (mark ? [] : [index]));
    for (const index of replies) {
      const loss = visit([...moves, index]);
      if (loss) return loss;
    }
    return null;
  };
  return visit([]);
}

test("hard never loses on 3x3 when playing first", () => {
  assert.equal(findHardLoss("X"), null);
});

test("hard never loses on 3x3 when playing second", () => {
  assert.equal(findHardLoss("O"), null);
});

for (const difficulty of ["medium", "hard"]) {
  test(`${difficulty} takes a win over a block, and blocks otherwise`, () => {
    const choose = (moves, size) => {
      const { squares, nextMark } = getPosition(moves, size);
      return chooseMove({ squares, size, mark: nextMark, difficulty });
    };
    assert.equal(choose([0, 3, 1, 4], 3), 2); // X can win at 2 or block at 5.
    assert.equal(choose([0, 4, 1], 3), 2); // O must block at 2.
    assert.equal(choose([0, 4, 1, 5, 2], 4), 3); // O must block at 3.
    assert.equal(choose([0, 24, 1, 23, 2], 5), 3); // O must block at 3.
  });
}

test("every difficulty finishes legal games on every board", () => {
  for (const size of BOARD_SIZES) {
    for (const difficulty of DIFFICULTIES) {
      const moves = [];
      let position = getPosition(moves, size);
      while (!position.isOver) {
        const index = chooseMove({
          squares: position.squares,
          size,
          mark: position.nextMark,
          difficulty,
        });
        assert.equal(position.squares[index], null);
        moves.push(index);
        position = getPosition(moves, size);
      }
    }
  }
});
