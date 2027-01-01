import assert from "node:assert/strict";
import { test } from "node:test";
import {
  INITIAL_STATE,
  getScore,
  getUndoLength,
  reduce,
  restoreState,
} from "../src/lib/state.js";

const playAll = (state, moves) =>
  moves.reduce((current, index) => reduce(current, { type: "play", index }), state);

const withSettings = (settings) =>
  reduce(INITIAL_STATE, { type: "set", settings });

const X_WINS = [0, 3, 1, 4, 2];

test("ignores taken squares, squares off the board and moves after the end", () => {
  const state = playAll(INITIAL_STATE, [0]);
  assert.equal(playAll(state, [0]), state);
  assert.equal(playAll(state, [9]), state);

  const finished = playAll(INITIAL_STATE, X_WINS);
  assert.equal(playAll(finished, [8]), finished);
});

test("a finished game is scored once and cannot be undone", () => {
  const finished = playAll(INITIAL_STATE, X_WINS);
  assert.deepEqual(getScore(finished), { X: 1, O: 0, draws: 0 });
  assert.equal(getUndoLength(finished), null);
  assert.equal(reduce(finished, { type: "undo" }), finished);
});

test("the score survives a restart and can be reset", () => {
  const finished = playAll(INITIAL_STATE, X_WINS);
  const restarted = reduce(finished, { type: "restart" });
  assert.deepEqual(restarted.moves, []);
  assert.equal(getScore(restarted).X, 1);
  assert.equal(getScore(reduce(restarted, { type: "resetScore" })).X, 0);
});

test("computer scores follow the player, not the mark, and are kept per level", () => {
  const asX = playAll(withSettings({ mode: "cpu", humanMark: "X" }), X_WINS);
  assert.deepEqual(getScore(asX), { X: 1, O: 0, draws: 0 });

  const asO = reduce(asX, { type: "set", settings: { humanMark: "O" } });
  assert.deepEqual(getScore(asO), { X: 0, O: 1, draws: 0 });

  const hard = reduce(asO, { type: "set", settings: { difficulty: "hard" } });
  assert.deepEqual(getScore(hard), { X: 0, O: 0, draws: 0 });
});

test("undo takes back one move against a friend", () => {
  const state = playAll(INITIAL_STATE, [0, 1, 2]);
  assert.deepEqual(reduce(state, { type: "undo" }).moves, [0, 1]);
});

test("undo against the computer goes back to the player's own turn", () => {
  const asX = withSettings({ mode: "cpu", humanMark: "X" });
  assert.equal(getUndoLength(asX), null);
  assert.equal(getUndoLength(playAll(asX, [0])), 0); // Computer still thinking.
  assert.equal(getUndoLength(playAll(asX, [0, 1])), 0);

  const asO = withSettings({ mode: "cpu", humanMark: "O" });
  assert.equal(getUndoLength(playAll(asO, [0])), null); // Only the computer moved.
  assert.equal(getUndoLength(playAll(asO, [0, 1, 2])), 1);
});

test("only settings that affect the board start a new game", () => {
  const state = playAll(INITIAL_STATE, [0, 1]);
  const set = (settings) => reduce(state, { type: "set", settings }).moves.length;
  assert.equal(set({ sound: false }), 2);
  assert.equal(set({ names: { X: "Ada", O: "" } }), 2);
  assert.equal(set({ size: 3 }), 2);
  assert.equal(set({ size: 4 }), 0);
  assert.equal(set({ mode: "cpu" }), 0);
});

test("saved games are restored as they were", () => {
  const state = playAll(withSettings({ size: 4, names: { X: "Ada", O: "" } }), [5, 6]);
  assert.deepEqual(restoreState(JSON.parse(JSON.stringify(state))), state);

  const finished = playAll(INITIAL_STATE, X_WINS);
  assert.deepEqual(restoreState(JSON.parse(JSON.stringify(finished))), finished);
});

test("broken saved data falls back to something playable", () => {
  for (const saved of [null, 1, "x", [], {}, { settings: null, scores: null }]) {
    assert.deepEqual(restoreState(saved), INITIAL_STATE);
  }
  const restored = restoreState({
    settings: { size: 99, mode: "cpu", names: { X: 5 } },
    scores: { friend: { X: -1, O: "2", draws: 3 } },
    moves: [0, 0, 42, null, 1],
  });
  assert.equal(restored.settings.size, 3);
  assert.equal(restored.settings.mode, "cpu");
  assert.equal(restored.settings.names.X, "");
  assert.deepEqual(restored.scores, { friend: { draws: 3 } });
  assert.deepEqual(restored.moves, [0, 1]);
});
