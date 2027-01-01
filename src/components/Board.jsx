import { useState } from "react";
import Square from "./Square";

/** The square an arrow key leads to, or null if the key isn't an arrow. */
function getArrowTarget(key, index, size) {
  const row = Math.floor(index / size);
  const col = index % size;
  switch (key) {
    case "ArrowUp":
      return row > 0 ? index - size : index;
    case "ArrowDown":
      return row < size - 1 ? index + size : index;
    case "ArrowLeft":
      return col > 0 ? index - 1 : index;
    case "ArrowRight":
      return col < size - 1 ? index + 1 : index;
    default:
      return null;
  }
}

export default function Board({ size, position, hintIndex, canPlay, onPlay }) {
  const { squares, winningSquares, isDraw } = position;

  // Only one square is in the tab order; arrow keys move between the rest.
  const [focusIndex, setFocusIndex] = useState(0);
  const tabIndex = focusIndex < squares.length ? focusIndex : 0;

  const handleKeyDown = (event) => {
    const target = getArrowTarget(event.key, tabIndex, size);
    if (target === null) return;
    event.preventDefault();
    event.currentTarget.querySelectorAll("[role=gridcell]")[target].focus();
  };

  return (
    <div
      role="grid"
      aria-label={`${size} by ${size} board`}
      onKeyDown={handleKeyDown}
      className="grid aspect-square w-full max-w-sm gap-2"
      style={{
        gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: size }, (_, row) => (
        <div role="row" key={row} className="contents">
          {Array.from({ length: size }, (_, col) => {
            const index = row * size + col;
            return (
              <Square
                key={index}
                index={index}
                size={size}
                value={squares[index]}
                isWinning={winningSquares.includes(index)}
                isDraw={isDraw}
                isHint={hintIndex === index}
                canPlay={canPlay}
                tabIndex={index === tabIndex ? 0 : -1}
                onFocus={() => setFocusIndex(index)}
                onClick={() => onPlay(index)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
