import { describeSquare, markAtPly } from "@/lib/game";

export default function MoveHistory({ moves, size, step, onReview }) {
  return (
    <section
      aria-labelledby="history-heading"
      className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-800"
    >
      <h2 id="history-heading" className="font-semibold">
        Moves
      </h2>

      {moves.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          No moves yet. Select a move here to look back at the board.
        </p>
      ) : (
        <ol className="mt-2 max-h-56 space-y-1 overflow-y-auto p-0.5">
          {moves.map((index, ply) => (
            <li key={ply}>
              <button
                type="button"
                aria-current={step === ply + 1 ? "step" : undefined}
                onClick={() => onReview(ply + 1)}
                className="flex w-full gap-2 rounded px-2 py-1 text-left text-sm hover:bg-gray-200 aria-[current=step]:bg-blue-100 aria-[current=step]:font-semibold dark:hover:bg-slate-700 dark:aria-[current=step]:bg-blue-900"
              >
                <span className="w-5 text-right tabular-nums">{ply + 1}.</span>
                <span className="w-4 font-bold">{markAtPly(ply)}</span>
                <span>{describeSquare(index, size)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
