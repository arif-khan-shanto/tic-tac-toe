"use client";

import { useGame } from "@/hooks/useGame";
import Board from "./Board";
import MoveHistory from "./MoveHistory";
import Scoreboard from "./Scoreboard";
import Settings from "./Settings";
import Toolbar from "./Toolbar";

const SECONDARY_BUTTON =
  "rounded-md border border-slate-300 px-4 py-2 enabled:hover:bg-gray-200 disabled:opacity-40 dark:border-slate-600 dark:enabled:hover:bg-slate-700";

function getStatus({ position, players, moves, step, isReviewing, isComputerTurn }) {
  const { winner, isDraw, nextMark } = position;
  if (isReviewing) {
    return { text: `Viewing move ${step} of ${moves.length}` };
  }
  if (winner) {
    const { id, name } = players[winner];
    return {
      text: id === "human" ? "You win!" : `${name || winner} wins!`,
      color:
        winner === "X"
          ? "text-green-700 dark:text-green-400"
          : "text-red-700 dark:text-red-400",
    };
  }
  if (isDraw) return { text: "It’s a draw!" };
  if (isComputerTurn) return { text: "Computer is thinking…" };

  const { id, name } = players[nextMark];
  if (id === "human") return { text: `Your turn (${nextMark})` };
  return { text: `Next player: ${name ? `${name} (${nextMark})` : nextMark}` };
}

export default function Game() {
  const game = useGame();
  const { settings, position, isReviewing } = game;
  const status = getStatus(game);

  return (
    <main className="mx-auto grid max-w-4xl items-start gap-8 p-4 sm:p-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="flex flex-col items-center gap-4">
        <header className="flex w-full max-w-sm items-center justify-between">
          <h1 className="text-2xl font-bold">Tic-Tac-Toe</h1>
          <Toolbar
            sound={settings.sound}
            onSoundChange={(sound) => game.changeSettings({ sound })}
          />
        </header>

        <Scoreboard
          players={game.players}
          score={game.score}
          activeMark={position.isOver || isReviewing ? null : position.nextMark}
        />

        <Board
          size={settings.size}
          position={position}
          hintIndex={game.hintIndex}
          canPlay={game.canPlay}
          onPlay={game.play}
        />

        <p
          role="status"
          className={`text-center text-xl font-semibold ${status.color ?? ""}`}
        >
          {status.text}
        </p>

        <div className="flex flex-wrap justify-center gap-2">
          {isReviewing ? (
            <button
              type="button"
              onClick={() => game.review(game.moves.length)}
              className={SECONDARY_BUTTON}
            >
              Back to current move
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={game.undo}
                disabled={!game.canUndo}
                className={SECONDARY_BUTTON}
              >
                Undo
              </button>
              <button
                type="button"
                onClick={game.showHint}
                disabled={!game.canPlay}
                className={SECONDARY_BUTTON}
              >
                Hint
              </button>
            </>
          )}
          <button
            type="button"
            onClick={game.restart}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            {position.isOver ? "Play again" : "Restart game"}
          </button>
        </div>

        <button
          type="button"
          onClick={game.resetScore}
          className="text-sm text-slate-600 underline hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          Reset score
        </button>
      </div>

      <div className="mx-auto w-full max-w-sm space-y-4">
        <Settings settings={settings} onChange={game.changeSettings} />
        <MoveHistory
          moves={game.moves}
          size={settings.size}
          step={game.step}
          onReview={game.review}
        />
      </div>
    </main>
  );
}
