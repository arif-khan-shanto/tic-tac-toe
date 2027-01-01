import { DIFFICULTIES } from "./ai.js";
import { BOARD_SIZES, MARKS, getPosition, otherMark } from "./game.js";

export const MAX_NAME_LENGTH = 16;

export const INITIAL_STATE = {
  settings: {
    mode: "friend",
    difficulty: "medium",
    size: 3,
    humanMark: "X",
    names: { X: "", O: "" },
    sound: true,
  },
  scores: {},
  moves: [],
};

const ALLOWED = {
  mode: ["friend", "cpu"],
  difficulty: DIFFICULTIES,
  size: BOARD_SIZES,
  humanMark: MARKS,
  sound: [true, false],
};

// Changing any of these makes the current board meaningless.
const RESTARTS_GAME = ["mode", "difficulty", "size", "humanMark"];

/** Who plays each mark. `id` is what their wins are counted under. */
export function getPlayers({ mode, humanMark, names }) {
  if (mode === "cpu") {
    return {
      [humanMark]: { id: "human", name: "You" },
      [otherMark(humanMark)]: { id: "computer", name: "Computer" },
    };
  }
  return {
    X: { id: "X", name: names.X.trim() },
    O: { id: "O", name: names.O.trim() },
  };
}

/** Two-player games and each difficulty keep separate scores. */
function getScoreKey({ mode, difficulty }) {
  return mode === "cpu" ? `cpu-${difficulty}` : "friend";
}

export function getScore({ settings, scores }) {
  const score = scores[getScoreKey(settings)] ?? {};
  const players = getPlayers(settings);
  return {
    X: score[players.X.id] ?? 0,
    O: score[players.O.id] ?? 0,
    draws: score.draws ?? 0,
  };
}

/**
 * How many moves remain after an undo, or null when there is nothing to undo.
 * Against the computer this also takes back its reply. Finished games have
 * already been scored, so they can be reviewed but not undone.
 */
export function getUndoLength({ settings, moves }) {
  if (getPosition(moves, settings.size).isOver) return null;
  let length = moves.length - 1;
  if (settings.mode === "cpu" && length % 2 !== MARKS.indexOf(settings.humanMark)) {
    length--;
  }
  return length >= 0 ? length : null;
}

function play(state, index) {
  const { settings, scores } = state;
  const before = getPosition(state.moves, settings.size);
  if (before.isOver || before.squares[index] !== null) return state;

  const moves = [...state.moves, index];
  const after = getPosition(moves, settings.size);
  if (!after.isOver) return { ...state, moves };

  const key = getScoreKey(settings);
  const result = after.winner ? getPlayers(settings)[after.winner].id : "draws";
  return {
    ...state,
    moves,
    scores: {
      ...scores,
      [key]: { ...scores[key], [result]: (scores[key]?.[result] ?? 0) + 1 },
    },
  };
}

export function reduce(state, action) {
  switch (action.type) {
    case "play":
      return play(state, action.index);

    case "undo": {
      const length = getUndoLength(state);
      if (length === null) return state;
      return { ...state, moves: state.moves.slice(0, length) };
    }

    case "restart":
      return { ...state, moves: [] };

    case "set": {
      const settings = { ...state.settings, ...action.settings };
      const restarts = RESTARTS_GAME.some(
        (key) => settings[key] !== state.settings[key],
      );
      return { ...state, settings, moves: restarts ? [] : state.moves };
    }

    case "resetScore":
      return {
        ...state,
        scores: { ...state.scores, [getScoreKey(state.settings)]: {} },
      };

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

/** Rebuild state from saved JSON, dropping anything that isn't valid. */
export function restoreState(saved) {
  const settings = { ...INITIAL_STATE.settings };
  for (const [key, allowed] of Object.entries(ALLOWED)) {
    const value = saved?.settings?.[key];
    if (allowed.includes(value)) settings[key] = value;
  }
  settings.names = Object.fromEntries(
    MARKS.map((mark) => {
      const name = saved?.settings?.names?.[mark];
      return [mark, typeof name === "string" ? name.slice(0, MAX_NAME_LENGTH) : ""];
    }),
  );

  const scores = {};
  for (const [key, score] of Object.entries(saved?.scores ?? {})) {
    scores[key] = Object.fromEntries(
      Object.entries(score ?? {}).filter(
        ([, count]) => Number.isInteger(count) && count >= 0,
      ),
    );
  }

  // Replay the moves so an illegal one can't produce an impossible board.
  let replay = { settings, scores: {}, moves: [] };
  for (const index of Array.isArray(saved?.moves) ? saved.moves : []) {
    replay = play(replay, index);
  }

  return { settings, scores, moves: replay.moves };
}
