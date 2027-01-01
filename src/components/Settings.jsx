import { MARKS, WIN_LENGTH } from "@/lib/game";
import { MAX_NAME_LENGTH } from "@/lib/state";

const MODES = [
  { value: "friend", label: "2 players" },
  { value: "cpu", label: "Computer" },
];

const SIZES = [
  { value: 3, label: "3×3" },
  { value: 4, label: "4×4" },
  { value: 5, label: "5×5" },
];

const LEVELS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const SIDES = [
  { value: "X", label: "X (first)" },
  { value: "O", label: "O (second)" },
];

function OptionGroup({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <div className="flex gap-1 rounded-md bg-gray-200 p-1 dark:bg-slate-700">
        {options.map((option) => (
          <label key={option.value} className="flex-1 cursor-pointer">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className="block rounded px-2 py-1 text-center text-sm peer-checked:bg-white peer-checked:font-semibold peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-blue-500 dark:peer-checked:bg-slate-900">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Settings({ settings, onChange }) {
  const { mode, size, difficulty, humanMark, names } = settings;

  return (
    <section
      aria-labelledby="settings-heading"
      className="space-y-4 rounded-lg bg-white p-4 shadow-sm dark:bg-slate-800"
    >
      <h2 id="settings-heading" className="font-semibold">
        Settings
      </h2>

      <OptionGroup
        legend="Play against"
        name="mode"
        options={MODES}
        value={mode}
        onChange={(value) => onChange({ mode: value })}
      />

      {mode === "cpu" ? (
        <>
          <OptionGroup
            legend="Difficulty"
            name="difficulty"
            options={LEVELS}
            value={difficulty}
            onChange={(value) => onChange({ difficulty: value })}
          />
          <OptionGroup
            legend="You play as"
            name="side"
            options={SIDES}
            value={humanMark}
            onChange={(value) => onChange({ humanMark: value })}
          />
        </>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {MARKS.map((mark) => (
            <label key={mark} className="text-sm font-medium">
              Player {mark}
              <input
                type="text"
                value={names[mark]}
                maxLength={MAX_NAME_LENGTH}
                placeholder="Name"
                autoComplete="off"
                onChange={(event) =>
                  onChange({ names: { ...names, [mark]: event.target.value } })
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-transparent px-2 py-1 font-normal dark:border-slate-600"
              />
            </label>
          ))}
        </div>
      )}

      <OptionGroup
        legend="Board"
        name="size"
        options={SIZES}
        value={size}
        onChange={(value) => onChange({ size: value })}
      />

      <p className="text-sm text-slate-600 dark:text-slate-300">
        Get {WIN_LENGTH[size]} in a row to win. Changing the opponent,
        difficulty, side or board starts a new game.
      </p>
    </section>
  );
}
