import { describeSquare } from "@/lib/game";

const TEXT_SIZE = { 3: "text-6xl", 4: "text-5xl", 5: "text-4xl" };

// X wins in green, O wins in red, and a draw turns the whole board yellow.
function getColor({ isWinning, isDraw, value, canPlay }) {
  if (isDraw) return "bg-yellow-400 text-slate-900";
  if (isWinning) {
    return `text-slate-900 motion-safe:animate-win ${
      value === "X" ? "bg-green-500" : "bg-red-500"
    }`;
  }
  const hover =
    canPlay && !value ? "hover:bg-gray-300 dark:hover:bg-slate-600" : "";
  return `bg-gray-200 dark:bg-slate-700 ${hover}`;
}

export default function Square({
  index,
  size,
  value,
  isWinning,
  isDraw,
  isHint,
  canPlay,
  ...buttonProps
}) {
  const label = `${describeSquare(index, size)}: ${value ?? "empty"}${
    isHint ? ", suggested move" : ""
  }`;

  return (
    <button
      type="button"
      role="gridcell"
      aria-label={label}
      // Not `disabled`: arrow keys must still be able to reach played squares.
      aria-disabled={!canPlay || Boolean(value)}
      className={`flex min-h-0 min-w-0 items-center justify-center rounded-md border border-slate-300 font-bold shadow-md transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-slate-600 ${
        TEXT_SIZE[size]
      } ${getColor({ isWinning, isDraw, value, canPlay })} ${
        isHint ? "ring-4 ring-blue-500 ring-inset" : ""
      }`}
      {...buttonProps}
    >
      {value && <span className="motion-safe:animate-pop">{value}</span>}
    </button>
  );
}
