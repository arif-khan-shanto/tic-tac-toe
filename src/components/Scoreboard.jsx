const ACCENT = {
  X: "border-green-500",
  O: "border-red-500",
  draws: "border-yellow-400",
};

function Tile({ label, value, accent, isActive }) {
  return (
    <div
      className={`min-w-0 rounded-md border-b-4 bg-white px-3 py-2 text-center shadow-sm transition-shadow dark:bg-slate-800 ${accent} ${
        isActive ? "ring-2 ring-blue-500" : ""
      }`}
    >
      <dt className="truncate text-sm text-slate-600 dark:text-slate-300">
        {label}
      </dt>
      <dd className="text-2xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

export default function Scoreboard({ players, score, activeMark }) {
  // Mark first, so it stays visible when a long name is cut off.
  const label = (mark) =>
    players[mark].name ? `${mark} · ${players[mark].name}` : mark;

  return (
    <dl
      aria-label="Score"
      className="grid w-full max-w-sm grid-cols-3 gap-2"
    >
      <Tile
        label={label("X")}
        value={score.X}
        accent={ACCENT.X}
        isActive={activeMark === "X"}
      />
      <Tile label="Draws" value={score.draws} accent={ACCENT.draws} />
      <Tile
        label={label("O")}
        value={score.O}
        accent={ACCENT.O}
        isActive={activeMark === "O"}
      />
    </dl>
  );
}
