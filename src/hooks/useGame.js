import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { chooseMove, getBestMoves } from "@/lib/ai";
import { getPosition } from "@/lib/game";
import { playSound } from "@/lib/sound";
import { getPlayers, getScore, getUndoLength } from "@/lib/state";
import { dispatch, getServerState, getState, subscribe } from "@/lib/store";

const COMPUTER_DELAY_MS = 450;

/** Play a square in the current game, with its sound effect. */
function playMove(index) {
  const before = getState();
  const after = dispatch({ type: "play", index });
  if (after === before || !after.settings.sound) return;

  const { winner, isDraw, nextMark } = getPosition(
    after.moves,
    after.settings.size,
  );
  if (winner) {
    const isLoss = getPlayers(after.settings)[winner].id === "computer";
    playSound(isLoss ? "lose" : "win");
  } else if (isDraw) {
    playSound("draw");
  } else {
    playSound(nextMark === "X" ? "O" : "X");
  }
}

export function useGame() {
  const state = useSyncExternalStore(subscribe, getState, getServerState);
  const { settings, moves } = state;
  const { mode, difficulty, size, humanMark } = settings;

  // Past position being looked at, or null for the current one.
  const [reviewStep, setReviewStep] = useState(null);
  // Tied to the exact `moves` it was worked out for, so it expires by itself.
  const [hint, setHint] = useState(null);

  const current = getPosition(moves, size);
  const isReviewing = reviewStep !== null;
  const isComputerTurn =
    mode === "cpu" && !current.isOver && current.nextMark !== humanMark;
  const canPlay = !current.isOver && !isComputerTurn && !isReviewing;

  useEffect(() => {
    if (!isComputerTurn) return;
    const timer = setTimeout(() => {
      const { squares, nextMark } = getPosition(moves, size);
      playMove(chooseMove({ squares, size, mark: nextMark, difficulty }));
    }, COMPUTER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isComputerTurn, moves, size, difficulty]);

  const play = useCallback(
    (index) => {
      if (canPlay) playMove(index);
    },
    [canPlay],
  );

  return {
    settings,
    moves,
    players: getPlayers(settings),
    score: getScore(state),
    position: isReviewing
      ? getPosition(moves.slice(0, reviewStep), size)
      : current,
    step: reviewStep ?? moves.length,
    hintIndex: canPlay && hint?.moves === moves ? hint.index : null,
    isReviewing,
    isComputerTurn,
    canPlay,
    canUndo: !isReviewing && getUndoLength(state) !== null,

    play,
    undo: () => dispatch({ type: "undo" }),
    restart: () => {
      setReviewStep(null);
      dispatch({ type: "restart" });
    },
    changeSettings: (changes) => {
      setReviewStep(null);
      dispatch({ type: "set", settings: changes });
    },
    resetScore: () => dispatch({ type: "resetScore" }),
    review: (step) => setReviewStep(step === moves.length ? null : step),
    showHint: () =>
      setHint({
        moves,
        index: getBestMoves(current.squares, size, current.nextMark)[0],
      }),
  };
}
